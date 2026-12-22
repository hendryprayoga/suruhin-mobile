import { Controller, Post, Get, Patch, Body, Param, UseGuards, HttpCode, Query, Headers } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../auth/entities/user.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private paymentService: PaymentService) {}

  // Create Order with Payment
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async createOrder(
    @CurrentUser() user: User,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    const order = await this.paymentService.createOrder(user.id, createOrderDto);
    return {
      success: true,
      data: order,
      meta: { timestamp: new Date().toISOString() },
    };
  }

  // Get Order Details
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getOrder(@Param('id') orderId: string) {
    const order = await this.paymentService.getOrderStatus(orderId);
    return {
      success: true,
      data: order,
    };
  }

  // Complete Order
  @Patch(':id/complete')
  @UseGuards(JwtAuthGuard)
  async completeOrder(@Param('id') orderId: string) {
    const order = await this.paymentService.completeOrder(orderId);
    return {
      success: true,
      data: order,
      meta: { timestamp: new Date().toISOString() },
    };
  }

  // Cancel Order
  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelOrder(@Param('id') orderId: string) {
    const order = await this.paymentService.cancelOrder(orderId);
    return {
      success: true,
      data: order,
      meta: { timestamp: new Date().toISOString() },
    };
  }
}

@Controller('payments')
export class PaymentsController {
  constructor(private paymentService: PaymentService) {}

  // Process Payment
  @Post('process')
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async processPayment(
    @CurrentUser() user: User,
    @Body() body: { orderId: string; amount: number; paymentMethod: string },
  ) {
    const payment = await this.paymentService.processPayment(
      body.orderId,
      user.id,
      body.amount,
      body.paymentMethod,
    );
    return {
      success: true,
      data: payment,
      meta: { timestamp: new Date().toISOString() },
    };
  }

  // Webhook for Stripe
  @Post('webhook/stripe')
  @HttpCode(200)
  async handleStripeWebhook(
    @Body() event: any,
    @Headers('stripe-signature') signature: string,
  ) {
    // TODO: Verify signature
    // const event = stripe.webhooks.constructEvent(
    //   rawBody,
    //   signature,
    //   process.env.STRIPE_WEBHOOK_SECRET,
    // );

    await this.paymentService.handleStripeWebhook(event);

    return { success: true };
  }

  // Get Payment Details
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getPayment(@Param('id') paymentId: string) {
    // TODO: Implement
    return {
      success: true,
      data: {},
    };
  }
}

@Controller('wallet')
export class WalletController {
  constructor(private paymentService: PaymentService) {}

  // Get Wallet Balance
  @Get('balance')
  @UseGuards(JwtAuthGuard)
  async getBalance(@CurrentUser() user: User) {
    const wallet = await this.paymentService.getWalletBalance(user.id);
    return {
      success: true,
      data: {
        balance: wallet.balance,
        reserved_balance: wallet.reserved_balance,
        total_earned: wallet.total_earned,
        total_spent: wallet.total_spent,
      },
    };
  }

  // Get Wallet Transactions
  @Get('transactions')
  @UseGuards(JwtAuthGuard)
  async getTransactions(
    @CurrentUser() user: User,
    @Query('limit') limit = 20,
    @Query('offset') offset = 0,
  ) {
    const result = await this.paymentService.getWalletTransactions(user.id, limit, offset);
    return {
      success: true,
      data: result.data,
      meta: {
        total: result.total,
        limit,
        offset,
      },
    };
  }

  // Add Funds (Top-up)
  @Post('topup')
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async topupWallet(
    @CurrentUser() user: User,
    @Body() body: { amount: number; paymentMethod: string },
  ) {
    // TODO: Process payment first, then add to wallet
    const transaction = await this.paymentService.addFundsToWallet(
      user.id,
      body.amount,
      'Wallet top-up',
    );
    return {
      success: true,
      data: transaction,
      meta: { timestamp: new Date().toISOString() },
    };
  }
}

@Controller('admin/payouts')
export class PayoutsController {
  constructor(private paymentService: PaymentService) {}

  // Get Pending Payouts
  @Get('pending')
  async getPendingPayouts() {
    // TODO: Implement
    return {
      success: true,
      data: [],
    };
  }

  // Create Payout Batch
  @Post('batch')
  @HttpCode(201)
  async createPayoutBatch(@Body() body: { providerIds: string[] }) {
    // TODO: Implement
    return {
      success: true,
      data: {
        batchId: 'batch_123',
        status: 'processing',
        providers: body.providerIds.length,
      },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  // Get Payout History
  @Get('history')
  async getPayoutHistory() {
    // TODO: Implement
    return {
      success: true,
      data: [],
    };
  }
}
