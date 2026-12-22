import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PayoutService } from './payout.service';
import { OrdersController } from './payment.controller';
import { PaymentsController } from './payment.controller';
import { WalletController } from './payment.controller';
import { PayoutsController } from './payment.controller';
import { Order } from './entities/order.entity';
import { Payment } from './entities/payment.entity';
import { Commission } from './entities/commission.entity';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction } from './entities/wallet-transaction.entity';
import { Payout } from './entities/payout.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { User } from '../../auth/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      Payment,
      Commission,
      Wallet,
      WalletTransaction,
      Payout,
      Provider,
      User,
    ]),
  ],
  controllers: [
    OrdersController,
    PaymentsController,
    WalletController,
    PayoutsController,
  ],
  providers: [PaymentService, PayoutService],
  exports: [PaymentService, PayoutService],
})
export class PaymentModule {}
