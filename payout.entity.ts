import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { Provider } from '../../providers/entities/provider.entity';

export enum PayoutStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('payouts')
export class Payout {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  provider_id: string;

  @ManyToOne(() => Provider)
  provider: Provider;

  @Column('decimal', { precision: 12, scale: 2 })
  amount: number;

  @Column()
  payout_method: string; // bank_transfer, e_wallet

  @Column({ nullable: true })
  bank_account_number: string;

  @Column()
  status: PayoutStatus;

  @Column({ nullable: true })
  gateway_payout_id: string;

  @Column('jsonb', { nullable: true })
  gateway_response: any;

  @Column({ type: 'timestamp', nullable: true })
  scheduled_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  paid_date: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
