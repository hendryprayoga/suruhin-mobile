import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Provider } from '../../providers/entities/provider.entity';
import { Category } from '../../categories/entities/category.entity';
import { Order } from './order.entity';

export enum CommissionStatus {
  PENDING = 'pending',
  EARNED = 'earned',
  PAID = 'paid',
  REFUNDED = 'refunded',
}

@Entity('commissions')
export class Commission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  order_id: string;

  @ManyToOne(() => Order)
  order: Order;

  @Column()
  provider_id: string;

  @ManyToOne(() => Provider)
  provider: Provider;

  @Column()
  category_id: string;

  @ManyToOne(() => Category)
  category: Category;

  @Column('decimal', { precision: 12, scale: 2 })
  order_amount: number;

  @Column('decimal', { precision: 5, scale: 2 })
  commission_percentage: number;

  @Column('decimal', { precision: 12, scale: 2 })
  commission_amount: number;

  @Column()
  status: CommissionStatus;

  @Column({ nullable: true })
  paid_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
