import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Provider } from '../../providers/entities/provider.entity';
import { Category } from '../../categories/entities/category.entity';

export enum OrderStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  COD = 'cod',
  CARD = 'card',
  BANK_TRANSFER = 'bank_transfer',
  WALLET = 'wallet',
  E_WALLET = 'e_wallet',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  customer_id: string;

  @ManyToOne(() => User)
  customer: User;

  @Column()
  provider_id: string;

  @ManyToOne(() => Provider)
  provider: Provider;

  @Column()
  category_id: string;

  @ManyToOne(() => Category)
  category: Category;

  @Column()
  status: OrderStatus;

  @Column('text')
  service_description: string;

  @Column()
  location: string;

  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Column({ type: 'timestamp' })
  scheduled_date: Date;

  @Column('decimal', { precision: 12, scale: 2 })
  total_price: number;

  @Column('decimal', { precision: 12, scale: 2 })
  commission_amount: number;

  @Column('decimal', { precision: 12, scale: 2 })
  provider_earned: number;

  @Column()
  payment_method: PaymentMethod;

  @Column({ default: 'pending' })
  payment_status: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
