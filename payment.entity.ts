import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Order } from './order.entity';

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  order_id: string;

  @ManyToOne(() => Order)
  order: Order;

  @Column()
  customer_id: string;

  @ManyToOne(() => User)
  customer: User;

  @Column('decimal', { precision: 12, scale: 2 })
  amount: number;

  @Column({ default: 'IDR' })
  currency: string;

  @Column()
  payment_method: string;

  @Column()
  payment_gateway: string; // stripe, doku, midtrans

  @Column({ nullable: true })
  gateway_transaction_id: string;

  @Column()
  status: PaymentStatus;

  @Column('jsonb', { nullable: true })
  gateway_response: any;

  @Column({ nullable: true })
  gateway_error_message: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
