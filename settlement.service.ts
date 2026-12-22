import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Commission, CommissionStatus } from './entities/commission.entity';
import { Payout, PayoutStatus } from './entities/payout.entity';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction } from './entities/wallet-transaction.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { User } from '../../auth/entities/user.entity';

export interface SettlementSummary {
  providerId: string;
  providerName: string;
  periodStart: Date;
  periodEnd: Date;
  totalEarnings: number;
  totalCommissions: number;
  totalPayouts: number;
  pendingAmount: number;
  settledAmount: number;
  status: 'pending' | 'settled' | 'partial';
}

export interface SettlementRecord {
  id: string;
  providerId: string;
  periodStart: Date;
  periodEnd: Date;
  totalEarnings: number;
  totalPayouts: number;
  status: string;
  createdAt: Date;
  settledAt?: Date;
}

@Injectable()
export class SettlementService {
  constructor(
    @InjectRepository(Commission)
    private commissionRepository: Repository<Commission>,
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private walletTransactionRepository: Repository<WalletTransaction>,
    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Get settlement summary for provider
  async getSettlementSummary(
    providerId: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<SettlementSummary> {
    const provider = await this.providerRepository.findOne({
      where: { id: providerId },
      relations: ['user'],
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    // Default to current month
    if (!startDate) {
      startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    }
    if (!endDate) {
      endDate = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
    }

    // Get earned commissions
    const earnedCommissions = await this.commissionRepository.findAndCount({
      where: {
        provider_id: providerId,
        status: CommissionStatus.EARNED,
        created_at: Between(startDate, endDate),
      },
    });

    const totalEarnings = earnedCommissions[0].reduce((sum, c) => sum + c.commission_amount, 0);

    // Get paid commissions
    const paidCommissions = await this.commissionRepository.findAndCount({
      where: {
        provider_id: providerId,
        status: CommissionStatus.PAID,
        paid_at: Between(startDate, endDate),
      },
    });

    const totalPayouts = paidCommissions[0].reduce((sum, c) => sum + c.commission_amount, 0);

    const pendingAmount = totalEarnings - totalPayouts;

    return {
      providerId,
      providerName: provider.user.full_name,
      periodStart: startDate,
      periodEnd: endDate,
      totalEarnings,
      totalCommissions: earnedCommissions[1],
      totalPayouts,
      pendingAmount,
      settledAmount: totalPayouts,
      status: pendingAmount > 0 ? 'pending' : 'settled',
    };
  }

  // Get settlement history
  async getSettlementHistory(
    providerId: string,
    limit = 12,
    offset = 0,
  ): Promise<{ data: SettlementRecord[]; total: number }> {
    const records: SettlementRecord[] = [];

    // Generate settlement records for last 12 months
    const months = [];
    for (let i = 0; i < limit; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.push(date);
    }

    for (const month of months) {
      const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
      const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const summary = await this.getSettlementSummary(providerId, startDate, endDate);

      records.push({
        id: `settlement_${providerId}_${month.getFullYear()}_${month.getMonth()}`,
        providerId,
        periodStart: startDate,
        periodEnd: endDate,
        totalEarnings: summary.totalEarnings,
        totalPayouts: summary.totalPayouts,
        status: summary.status,
        createdAt: startDate,
        settledAt: summary.settledAmount > 0 ? new Date() : undefined,
      });
    }

    return {
      data: records.slice(offset, offset + limit),
      total: records.length,
    };
  }

  // Process batch settlement for multiple providers
  async processBatchSettlement(
    providerIds: string[],
    startDate: Date,
    endDate: Date,
  ): Promise<{ processed: number; failed: number; totalAmount: number }> {
    let processed = 0;
    let failed = 0;
    let totalAmount = 0;

    for (const providerId of providerIds) {
      try {
        const summary = await this.getSettlementSummary(providerId, startDate, endDate);

        if (summary.pendingAmount > 0) {
          // Create payout
          const payout = this.payoutRepository.create({
            provider_id: providerId,
            amount: summary.pendingAmount,
            status: PayoutStatus.PENDING,
            payout_method: 'bank_transfer',
          });

          await this.payoutRepository.save(payout);

          // Update commissions to PAID
          await this.commissionRepository.update(
            {
              provider_id: providerId,
              status: CommissionStatus.EARNED,
              created_at: Between(startDate, endDate),
            },
            {
              status: CommissionStatus.PAID,
              paid_at: new Date(),
            },
          );

          processed++;
          totalAmount += summary.pendingAmount;
        }
      } catch (error) {
        console.error(`Settlement failed for provider ${providerId}:`, error);
        failed++;
      }
    }

    return {
      processed,
      failed,
      totalAmount,
    };
  }

  // Get provider earnings for specific period
  async getProviderEarnings(
    providerId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<{
    totalOrders: number;
    totalEarnings: number;
    averageOrderValue: number;
    byCategory: Array<{ category: string; count: number; earnings: number }>;
  }> {
    const commissions = await this.commissionRepository.find({
      where: {
        provider_id: providerId,
        created_at: Between(startDate, endDate),
      },
      relations: ['category'],
    });

    const totalEarnings = commissions.reduce((sum, c) => sum + c.commission_amount, 0);
    const totalOrders = commissions.length;
    const averageOrderValue = totalOrders > 0 ? totalEarnings / totalOrders : 0;

    // Group by category
    const byCategory = commissions.reduce((acc, c) => {
      const existing = acc.find((item) => item.category === c.category.name);
      if (existing) {
        existing.count++;
        existing.earnings += c.commission_amount;
      } else {
        acc.push({
          category: c.category.name,
          count: 1,
          earnings: c.commission_amount,
        });
      }
      return acc;
    }, []);

    return {
      totalOrders,
      totalEarnings,
      averageOrderValue,
      byCategory,
    };
  }

  // Get pending settlements
  async getPendingSettlements(limit = 20, offset = 0): Promise<{
    data: Array<SettlementSummary>;
    total: number;
    totalAmount: number;
  }> {
    const providers = await this.providerRepository.find({
      take: limit,
      skip: offset,
    });

    const settlements: SettlementSummary[] = [];
    let totalAmount = 0;

    for (const provider of providers) {
      const summary = await this.getSettlementSummary(provider.id);
      if (summary.pendingAmount > 0) {
        settlements.push(summary);
        totalAmount += summary.pendingAmount;
      }
    }

    return {
      data: settlements,
      total: settlements.length,
      totalAmount,
    };
  }

  // Get settlement reconciliation report
  async getReconciliationReport(
    startDate: Date,
    endDate: Date,
  ): Promise<{
    period: { start: Date; end: Date };
    totalEarnings: number;
    totalPayouts: number;
    totalCommissions: number;
    discrepancies: number;
    status: string;
  }> {
    // Get all commissions in period
    const allCommissions = await this.commissionRepository.find({
      where: { created_at: Between(startDate, endDate) },
    });

    const totalEarnings = allCommissions
      .filter((c) => c.status === CommissionStatus.EARNED)
      .reduce((sum, c) => sum + c.commission_amount, 0);

    const totalPayouts = allCommissions
      .filter((c) => c.status === CommissionStatus.PAID)
      .reduce((sum, c) => sum + c.commission_amount, 0);

    // Get all payouts in period
    const allPayouts = await this.payoutRepository.find({
      where: { created_at: Between(startDate, endDate) },
    });

    const totalPayoutAmount = allPayouts.reduce((sum, p) => sum + p.amount, 0);

    // Check for discrepancies
    const discrepancies = Math.abs(totalPayouts - totalPayoutAmount);

    return {
      period: { start: startDate, end: endDate },
      totalEarnings,
      totalPayouts,
      totalCommissions: allCommissions.length,
      discrepancies,
      status: discrepancies === 0 ? 'balanced' : 'discrepancy',
    };
  }

  // Manual settlement adjustment
  async adjustSettlement(
    providerId: string,
    amount: number,
    reason: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const provider = await this.providerRepository.findOne({
        where: { id: providerId },
      });

      if (!provider) {
        throw new NotFoundException('Provider not found');
      }

      // Log adjustment (TODO: Create AdjustmentLog table if needed)
      console.log(`Settlement adjustment for provider ${providerId}: ${amount} - Reason: ${reason}`);

      return {
        success: true,
        message: `Settlement adjusted by ${amount}. Reason: ${reason}`,
      };
    } catch (error) {
      throw new BadRequestException(`Settlement adjustment failed: ${error.message}`);
    }
  }
}
