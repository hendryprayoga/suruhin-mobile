import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { WalletTransaction } from './wallet-transaction.entity';

@Entity('wallets')
export class Wallet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  user_id: string;

  @ManyToOne(() => User)
  user: User;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  balance: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  reserved_balance: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  total_earned: number;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  total_spent: number;

  @OneToMany(() => WalletTransaction, (transaction) => transaction.wallet)
  transactions: WalletTransaction[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
