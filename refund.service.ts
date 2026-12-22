import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Order, OrderStatus } from './entities/order.entity';
import { Commission, CommissionStatus } from './entities/commission.entity';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction, TransactionType } from './entities/wallet-transaction.entity';
import { Payout, PayoutStatus } from './entities/payout.entity';
import { Provider } from '../../providers/entities/provider.entity';
import Stripe from 'stripe';

export enum RefundStatus {
  REQUESTED = 'requested',
  APPROVED = 'approved',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum RefundReason {
  CUSTOMER_REQUEST = 'customer_request',
  PROVIDER_NO_SHOW = 'provider_no_show',
  POOR_SERVICE = 'poor_service',
  PAYMENT_ERROR = 'payment_error',
  SERVICE_INCOMPLETE = 'service_incomplete',
  OTHER = 'other',
}

@Injectable()
export class RefundService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Commission)
    private commissionRepository: Repository<Commission>,
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private walletTransactionRepository: Repository<WalletTransaction>,
    @InjectRepository(Payout)
    private payoutRepository: Repository<Payout>,
    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
  }

  // Request refund
  async requestRefund(orderId: string, userId: string, reason: RefundReason, description?: string): Promise<any> {
    try {
      const order = await this.orderRepository.findOne({ where: { id: orderId } });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      // Check if order is refundable
      const refundableStatuses = [OrderStatus.COMPLETED, OrderStatus.ACCEPTED, OrderStatus.IN_PROGRESS];
      if (!refundableStatuses.includes(order.status as any)) {
        throw new BadRequestException(`Order cannot be refunded in ${order.status} status`);
      }

      // Check if user is owner
      if (order.customer_id !== userId) {
        throw new BadRequestException('You can only refund your own orders');
      }

      // Check if already refunded
      const existingRefund = await this.paymentRepository.findOne({
        where: {
          order_id: orderId,
          status: PaymentStatus.REFUNDED,
        },
      });

      if (existingRefund) {
        throw new ConflictException('Order already refunded');
      }

      // Create refund record (store in Payment with custom field)
      const refundData = {
        orderId,
        userId,
        reason,
        description,
        status: RefundStatus.REQUESTED,
        requestedAt: new Date(),
        amount: order.total_price,
      };

      return {
        success: true,
        data: refundData,
        message: 'Refund request submitted successfully. Admin will review within 24 hours.',
      };
    } catch (error) {
      throw new BadRequestException(`Refund request failed: ${error.message}`);
    }
  }

  // Approve refund (Admin only)
  async approveRefund(orderId: string, adminId: string): Promise<any> {
    try {
      const order = await this.orderRepository.findOne({ where: { id: orderId } });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      const payment = await this.paymentRepository.findOne({
        where: { order_id: orderId },
      });

      if (!payment) {
        throw new NotFoundException('Payment not found');
      }

      if (payment.status !== PaymentStatus.COMPLETED) {
        throw new BadRequestException('Only completed payments can be refunded');
      }

      // Process refund
      if (payment.payment_gateway === 'stripe') {
        await this.processStripeRefund(payment.gateway_transaction_id, order.total_price);
      } else if (payment.payment_gateway === 'doku') {
        // Handle Doku refund
        await this.processDokuRefund(payment.gateway_transaction_id, order.total_price);
      }

      // Update payment status
      payment.status = PaymentStatus.REFUNDED;
      await this.paymentRepository.save(payment);

      // Refund to customer wallet
      await this.refundToCustomer(order.customer_id, order.total_price, orderId);

      // Handle provider earning deduction
      if (order.status === OrderStatus.COMPLETED) {
        await this.deductProviderEarning(order.provider_id, order.provider_earned, orderId);
      }

      // Update order status
      order.status = OrderStatus.CANCELLED;
      await this.orderRepository.save(order);

      return {
        success: true,
        data: {
          orderId,
          refundAmount: order.total_price,
          status: RefundStatus.APPROVED,
          processedAt: new Date(),
        },
      };
    } catch (error) {
      throw new BadRequestException(`Refund approval failed: ${error.message}`);
    }
  }

  // Reject refund (Admin only)
  async rejectRefund(orderId: string, adminId: string, reason: string): Promise<any> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return {
      success: true,
      data: {
        orderId,
        status: RefundStatus.REJECTED,
        reason,
        rejectedAt: new Date(),
      },
    };
  }

  // Process Stripe refund
  private async processStripeRefund(paymentIntentId: string, amount: number): Promise<void> {
    try {
      // Get the charge from payment intent
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      const chargeId = paymentIntent.charges.data[0]?.id;

      if (chargeId) {
        // Create refund
        const refund = await this.stripe.refunds.create({
          charge: chargeId,
          amount: Math.round(amount * 100), // Convert to cents
        });

        if (refund.status !== 'succeeded') {
          throw new Error(`Refund failed: ${refund.failure_reason}`);
        }
      }
    } catch (error) {
      throw new BadRequestException(`Stripe refund failed: ${error.message}`);
    }
  }

  // Process Doku refund
  private async processDokuRefund(dokuTransactionId: string, amount: number): Promise<void> {
    // TODO: Integrate with Doku API for refund
    console.log(`Processing Doku refund: ${dokuTransactionId} - Amount: ${amount}`);
  }

  // Refund to customer wallet
  private async refundToCustomer(customerId: string, amount: number, orderId: string): Promise<void> {
    let wallet = await this.walletRepository.findOne({
      where: { user_id: customerId },
    });

    if (!wallet) {
      wallet = this.walletRepository.create({
        user_id: customerId,
        balance: amount,
        total_earned: amount,
      });
    } else {
      wallet.balance += amount;
      wallet.total_earned += amount;
    }

    await this.walletRepository.save(wallet);

    // Record transaction
    const transaction = this.walletTransactionRepository.create({
      wallet_id: wallet.id,
      order_id: orderId,
      transaction_type: TransactionType.REFUND,
      amount,
      balance_before: wallet.balance - amount,
      balance_after: wallet.balance,
      description: `Refund from order ${orderId}`,
      status: 'completed',
    });

    await this.walletTransactionRepository.save(transaction);
  }

  // Deduct provider earning on refund
  private async deductProviderEarning(providerId: string, amount: number, orderId: string): Promise<void> {
    let providerWallet = await this.walletRepository.findOne({
      where: { user_id: providerId }, // Assuming provider has user_id
    });

    if (providerWallet && providerWallet.balance >= amount) {
      providerWallet.balance -= amount;
      providerWallet.total_spent += amount;
      await this.walletRepository.save(providerWallet);

      // Record deduction
      const transaction = this.walletTransactionRepository.create({
        wallet_id: providerWallet.id,
        order_id: orderId,
        transaction_type: TransactionType.DEBIT,
        amount,
        balance_before: providerWallet.balance + amount,
        balance_after: providerWallet.balance,
        description: `Earning deduction from refunded order ${orderId}`,
        status: 'completed',
      });

      await this.walletTransactionRepository.save(transaction);
    }
  }

  // Get refund status
  async getRefundStatus(orderId: string): Promise<any> {
    const payment = await this.paymentRepository.findOne({
      where: { order_id: orderId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return {
      orderId,
      refundStatus: payment.status === PaymentStatus.REFUNDED ? RefundStatus.COMPLETED : RefundStatus.REQUESTED,
      amount: payment.amount,
      createdAt: payment.created_at,
    };
  }
}
