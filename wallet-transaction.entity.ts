import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Wallet } from './wallet.entity';
import { Order } from './order.entity';

export enum TransactionType {
  CREDIT = 'credit',
  DEBIT = 'debit',
  REFUND = 'refund',
}

@Entity('wallet_transactions')
export class WalletTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  wallet_id: string;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactions)
  wallet: Wallet;

  @Column({ nullable: true })
  order_id: string;

  @ManyToOne(() => Order, { nullable: true })
  order: Order;

  @Column()
  transaction_type: TransactionType;

  @Column('decimal', { precision: 12, scale: 2 })
  amount: number;

  @Column('decimal', { precision: 12, scale: 2 })
  balance_before: number;

  @Column('decimal', { precision: 12, scale: 2 })
  balance_after: number;

  @Column('text')
  description: string;

  @Column({ default: 'completed' })
  status: string;

  @CreateDateColumn()
  created_at: Date;
}
