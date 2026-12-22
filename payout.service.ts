import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Commission, CommissionStatus } from './entities/commission.entity';
import { Payout, PayoutStatus } from './entities/payout.entity';
import { Wallet } from './entities/wallet.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { User } from '../../auth/entities/user.entity';

@Injectable()
export class PayoutService {
  constructor(
    @InjectRepository(Commission)
    private commissionRepository: Repository<Commission>,
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Get pending commissions for provider
  async getPendingCommissions(providerId: string): Promise<{ data: Commission[]; total: number; totalAmount: number }> {
    const [data, total] = await this.commissionRepository.findAndCount({
      where: {
        provider_id: providerId,
        status: CommissionStatus.EARNED,
      },
    });

    const totalAmount = data.reduce((sum, c) => sum + c.commission_amount, 0);

    return { data, total, totalAmount };
  }

  // Create payout for single provider
  async createProviderPayout(providerId: string, payoutMethod?: string): Promise<Payout> {
    try {
      const { data: commissions, totalAmount } = await this.getPendingCommissions(providerId);

      if (commissions.length === 0) {
        throw new BadRequestException('No pending commissions for payout');
      }

      // Get provider details
      const provider = await this.providerRepository.findOne({
        where: { id: providerId },
        relations: ['user'],
      });

      if (!provider) {
        throw new NotFoundException('Provider not found');
      }

      // Create payout record
      const payout = this.payoutRepository.create({
        provider_id: providerId,
        amount: totalAmount,
        payout_method: payoutMethod || 'bank_transfer',
        status: PayoutStatus.PENDING,
      });

      const savedPayout = await this.payoutRepository.save(payout);

      // Update commission status to PAID
      await this.commissionRepository.update(
        { id: In(commissions.map((c) => c.id)) },
        {
          status: CommissionStatus.PAID,
          paid_at: new Date(),
        },
      );

      // Add to provider's wallet
      const wallet = await this.walletRepository.findOne({
        where: { user_id: provider.user_id },
      });

      if (wallet) {
        wallet.balance += totalAmount;
        wallet.total_earned += totalAmount;
        await this.walletRepository.save(wallet);
      }

      return savedPayout;
    } catch (error) {
      throw new BadRequestException(`Failed to create payout: ${error.message}`);
    }
  }

  // Create batch payouts for multiple providers
  async createBatchPayouts(providerIds: string[], payoutMethod?: string): Promise<Payout[]> {
    const payouts: Payout[] = [];

    for (const providerId of providerIds) {
      try {
        const payout = await this.createProviderPayout(providerId, payoutMethod);
        payouts.push(payout);
      } catch (error) {
        // Log error but continue with next provider
        console.error(`Failed to create payout for provider ${providerId}:`, error.message);
      }
    }

    return payouts;
  }

  // Get payout history
  async getPayoutHistory(providerId?: string, limit = 20, offset = 0): Promise<{ data: Payout[]; total: number }> {
    const query = this.payoutRepository.createQueryBuilder('payout');

    if (providerId) {
      query.where('payout.provider_id = :providerId', { providerId });
    }

    query.orderBy('payout.created_at', 'DESC').take(limit).skip(offset);

    const [data, total] = await query.getManyAndCount();

    return { data, total };
  }

  // Get payout details
  async getPayoutDetails(payoutId: string): Promise<Payout> {
    const payout = await this.payoutRepository.findOne({
      where: { id: payoutId },
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    return payout;
  }

  // Get pending payouts
  async getPendingPayouts(limit = 20, offset = 0): Promise<{ data: Payout[]; total: number }> {
    const [data, total] = await this.payoutRepository.findAndCount({
      where: { status: PayoutStatus.PENDING },
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });

    return { data, total };
  }

  // Process payout (send to bank/e-wallet)
  async processPayout(payoutId: string): Promise<Payout> {
    const payout = await this.getPayoutDetails(payoutId);

    if (payout.status !== PayoutStatus.PENDING) {
      throw new BadRequestException('Payout cannot be processed in current status');
    }

    try {
      // TODO: Integrate with payment gateway (bank transfer, e-wallet API)
      // For now, just mark as processing
      payout.status = PayoutStatus.PROCESSING;
      await this.payoutRepository.save(payout);

      // Simulate completion after some time
      // setTimeout(() => {
      //   payout.status = PayoutStatus.COMPLETED;
      //   this.payoutRepository.save(payout);
      // }, 5000);

      return payout;
    } catch (error) {
      payout.status = PayoutStatus.FAILED;
      await this.payoutRepository.save(payout);
      throw new BadRequestException(`Failed to process payout: ${error.message}`);
    }
  }

  // Handle payout webhook (from bank/payment gateway)
  async handlePayoutWebhook(event: any): Promise<void> {
    const { payoutId, status, transactionId } = event;

    const payout = await this.payoutRepository.findOne({
      where: { id: payoutId },
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    if (status === 'completed') {
      payout.status = PayoutStatus.COMPLETED;
      payout.paid_date = new Date();
      payout.gateway_payout_id = transactionId;
    } else if (status === 'failed') {
      payout.status = PayoutStatus.FAILED;
      payout.gateway_response = event.error;
    }

    await this.payoutRepository.save(payout);
  }

  // Get provider payout statistics
  async getProviderPayoutStats(providerId: string): Promise<any> {
    const provider = await this.providerRepository.findOne({
      where: { id: providerId },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    const payouts = await this.payoutRepository.find({
      where: { provider_id: providerId },
    });

    const totalPaid = payouts
      .filter((p) => p.status === PayoutStatus.COMPLETED)
      .reduce((sum, p) => sum + p.amount, 0);

    const pendingPayout = payouts.find((p) => p.status === PayoutStatus.PENDING);
    const { totalAmount: pendingAmount } = await this.getPendingCommissions(providerId).catch(() => ({
      totalAmount: 0,
    }));

    return {
      provider_id: providerId,
      total_paid: totalPaid,
      pending_amount: pendingAmount,
      next_payout_date: pendingPayout?.scheduled_date || null,
      payout_count: payouts.length,
      last_payout: payouts[payouts.length - 1] || null,
    };
  }
}
