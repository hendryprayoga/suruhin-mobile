import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Commission, CommissionStatus } from './entities/commission.entity';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction, TransactionType } from './entities/wallet-transaction.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Commission)
    private commissionRepository: Repository<Commission>,
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private walletTransactionRepository: Repository<WalletTransaction>,
  ) {
    // Initialize Stripe
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
  }

  // Create Order with Payment
  async createOrder(customerId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    try {
      // Create order
      const order = this.orderRepository.create({
        customer_id: customerId,
        provider_id: createOrderDto.provider_id,
        category_id: createOrderDto.category_id,
        service_description: createOrderDto.service_description,
        location: createOrderDto.location,
        latitude: createOrderDto.latitude,
        longitude: createOrderDto.longitude,
        scheduled_date: createOrderDto.scheduled_date,
        total_price: createOrderDto.total_price,
        payment_method: createOrderDto.payment_method,
        status: 'pending',
        payment_status: 'pending',
        notes: createOrderDto.notes,
      });

      // Calculate commission
      const category = await this.getCategoryCommission(createOrderDto.category_id);
      const commissionAmount = (createOrderDto.total_price * category.commission_percentage) / 100;
      const providerEarned = createOrderDto.total_price - commissionAmount;

      order.commission_amount = commissionAmount;
      order.provider_earned = providerEarned;

      // Save order
      const savedOrder = await this.orderRepository.save(order);

      // Handle payment based on method
      if (createOrderDto.payment_method !== 'cod') {
        await this.processPayment(savedOrder.id, customerId, createOrderDto.total_price, createOrderDto.payment_method);
      } else {
        // COD - no payment needed
        savedOrder.payment_status = 'pending';
      }

      return savedOrder;
    } catch (error) {
      throw new BadRequestException(`Failed to create order: ${error.message}`);
    }
  }

  // Process Payment via Stripe/Doku
  async processPayment(orderId: string, customerId: string, amount: number, paymentMethod: string): Promise<Payment> {
    try {
      let gatewayTransactionId: string;
      let gatewayResponse: any;

      if (paymentMethod === 'card') {
        // Stripe payment
        const paymentIntent = await this.stripe.paymentIntents.create({
          amount: Math.round(amount * 100), // Convert to cents
          currency: 'idr',
          customer: customerId,
          payment_method_types: ['card'],
          metadata: {
            orderId,
            customerId,
          },
        });

        gatewayTransactionId = paymentIntent.id;
        gatewayResponse = paymentIntent;
      } else if (paymentMethod === 'bank_transfer') {
        // Bank transfer via Doku (placeholder)
        gatewayTransactionId = `BANK_${Date.now()}`;
        gatewayResponse = {
          method: 'bank_transfer',
          status: 'pending_verification',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        };
      }

      // Create payment record
      const payment = this.paymentRepository.create({
        order_id: orderId,
        customer_id: customerId,
        amount,
        currency: 'IDR',
        payment_method: paymentMethod,
        payment_gateway: paymentMethod === 'card' ? 'stripe' : 'doku',
        gateway_transaction_id: gatewayTransactionId,
        status: PaymentStatus.PROCESSING,
        gateway_response: gatewayResponse,
      });

      return await this.paymentRepository.save(payment);
    } catch (error) {
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    }
  }

  // Handle Stripe Webhook
  async handleStripeWebhook(event: any): Promise<void> {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.onPaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await this.onPaymentFailed(event.data.object);
        break;
      case 'charge.refunded':
        await this.onRefundCreated(event.data.object);
        break;
    }
  }

  private async onPaymentSucceeded(paymentIntent: any): Promise<void> {
    const { orderId } = paymentIntent.metadata;

    // Update payment status
    await this.paymentRepository.update(
      { gateway_transaction_id: paymentIntent.id },
      { status: PaymentStatus.COMPLETED },
    );

    // Update order status
    await this.orderRepository.update(
      { id: orderId },
      { payment_status: 'completed' },
    );
  }

  private async onPaymentFailed(paymentIntent: any): Promise<void> {
    const { orderId } = paymentIntent.metadata;

    // Update payment status
    await this.paymentRepository.update(
      { gateway_transaction_id: paymentIntent.id },
      {
        status: PaymentStatus.FAILED,
        gateway_error_message: paymentIntent.last_payment_error?.message,
      },
    );

    // Cancel order
    await this.orderRepository.update(
      { id: orderId },
      { status: 'cancelled', payment_status: 'failed' },
    );
  }

  private async onRefundCreated(charge: any): Promise<void> {
    // Handle refund
    const payment = await this.paymentRepository.findOne({
      where: { gateway_transaction_id: charge.payment_intent },
    });

    if (payment) {
      await this.paymentRepository.update(
        { id: payment.id },
        { status: PaymentStatus.REFUNDED },
      );

      // Refund to wallet
      await this.refundToWallet(payment.customer_id, payment.amount, payment.order_id);
    }
  }

  // Calculate and Create Commission
  async createCommission(orderId: string, providerId: string, categoryId: string, orderAmount: number): Promise<Commission> {
    try {
      const category = await this.getCategoryCommission(categoryId);
      const commissionAmount = (orderAmount * category.commission_percentage) / 100;

      const commission = this.commissionRepository.create({
        order_id: orderId,
        provider_id: providerId,
        category_id: categoryId,
        order_amount: orderAmount,
        commission_percentage: category.commission_percentage,
        commission_amount: commissionAmount,
        status: CommissionStatus.PENDING,
      });

      return await this.commissionRepository.save(commission);
    } catch (error) {
      throw new BadRequestException(`Failed to create commission: ${error.message}`);
    }
  }

  // Get or Create Wallet
  async getOrCreateWallet(userId: string): Promise<Wallet> {
    let wallet = await this.walletRepository.findOne({ where: { user_id: userId } });

    if (!wallet) {
      wallet = this.walletRepository.create({
        user_id: userId,
        balance: 0,
        reserved_balance: 0,
        total_earned: 0,
        total_spent: 0,
      });
      wallet = await this.walletRepository.save(wallet);
    }

    return wallet;
  }

  // Add funds to wallet
  async addFundsToWallet(userId: string, amount: number, description: string, orderId?: string): Promise<WalletTransaction> {
    const wallet = await this.getOrCreateWallet(userId);

    const transaction = this.walletTransactionRepository.create({
      wallet_id: wallet.id,
      order_id: orderId,
      transaction_type: TransactionType.CREDIT,
      amount,
      balance_before: wallet.balance,
      balance_after: wallet.balance + amount,
      description,
      status: 'completed',
    });

    await this.walletTransactionRepository.save(transaction);

    // Update wallet balance
    wallet.balance += amount;
    wallet.total_earned += amount;
    await this.walletRepository.save(wallet);

    return transaction;
  }

  // Deduct funds from wallet
  async deductFromWallet(userId: string, amount: number, description: string, orderId?: string): Promise<WalletTransaction> {
    const wallet = await this.getOrCreateWallet(userId);

    if (wallet.balance < amount) {
      throw new BadRequestException('Insufficient wallet balance');
    }

    const transaction = this.walletTransactionRepository.create({
      wallet_id: wallet.id,
      order_id: orderId,
      transaction_type: TransactionType.DEBIT,
      amount,
      balance_before: wallet.balance,
      balance_after: wallet.balance - amount,
      description,
      status: 'completed',
    });

    await this.walletTransactionRepository.save(transaction);

    // Update wallet balance
    wallet.balance -= amount;
    wallet.total_spent += amount;
    await this.walletRepository.save(wallet);

    return transaction;
  }

  // Refund to wallet
  async refundToWallet(userId: string, amount: number, orderId: string): Promise<void> {
    await this.addFundsToWallet(userId, amount, `Refund for order ${orderId}`, orderId);
  }

  // Get wallet balance
  async getWalletBalance(userId: string): Promise<Wallet> {
    return await this.getOrCreateWallet(userId);
  }

  // Get wallet transactions
  async getWalletTransactions(userId: string, limit = 20, offset = 0): Promise<{ data: WalletTransaction[]; total: number }> {
    const wallet = await this.getOrCreateWallet(userId);

    const [data, total] = await this.walletTransactionRepository.findAndCount({
      where: { wallet_id: wallet.id },
      order: { created_at: 'DESC' },
      take: limit,
      skip: offset,
    });

    return { data, total };
  }

  // Helper: Get category commission
  private async getCategoryCommission(categoryId: string): Promise<any> {
    // TODO: Implement fetch from categories table
    return {
      commission_percentage: 15, // Default 15%
    };
  }

  // Get order status
  async getOrderStatus(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  // Complete order and create commission
  async completeOrder(orderId: string): Promise<Order> {
    const order = await this.getOrderStatus(orderId);

    if (order.status !== 'in_progress') {
      throw new BadRequestException('Order cannot be completed in current status');
    }

    // Update order status
    order.status = 'completed';
    await this.orderRepository.save(order);

    // Create commission if not exists
    const existingCommission = await this.commissionRepository.findOne({
      where: { order_id: orderId },
    });

    if (!existingCommission) {
      await this.createCommission(
        orderId,
        order.provider_id,
        order.category_id,
        order.total_price,
      );
    }

    return order;
  }

  // Cancel order and refund
  async cancelOrder(orderId: string): Promise<Order> {
    const order = await this.getOrderStatus(orderId);

    if (!['pending', 'accepted'].includes(order.status)) {
      throw new BadRequestException('Order cannot be cancelled in current status');
    }

    // Update order status
    order.status = 'cancelled';
    await this.orderRepository.save(order);

    // Refund payment if completed
    const payment = await this.paymentRepository.findOne({
      where: { order_id: orderId },
    });

    if (payment && payment.status === PaymentStatus.COMPLETED) {
      await this.refundToWallet(order.customer_id, payment.amount, orderId);
    }

    return order;
  }
}
