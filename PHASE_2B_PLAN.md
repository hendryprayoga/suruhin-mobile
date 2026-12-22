# Phase 2B: Payment Integration Plan

## 🎯 Overview

Phase 2B mengintegrasikan payment gateway (Stripe/Doku) dengan order workflow. Backend akan handle:
- Order creation dengan pricing
- Payment processing
- Commission calculation & ledger
- Refund workflow
- Provider payouts

---

## 📊 Database Entities

### 1. Orders Table (Existing enhancement)
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY,
  customer_id UUID NOT NULL,
  provider_id UUID NOT NULL,
  category_id UUID NOT NULL,
  status VARCHAR (pending, accepted, in_progress, completed, cancelled),
  service_description TEXT,
  location VARCHAR,
  latitude DECIMAL,
  longitude DECIMAL,
  scheduled_date TIMESTAMP,
  total_price DECIMAL,
  commission_amount DECIMAL,
  provider_earned DECIMAL,
  payment_method VARCHAR (cod, wallet, card, bank_transfer),
  payment_status VARCHAR (pending, completed, failed),
  notes TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (provider_id) REFERENCES providers(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

### 2. Payments Table (NEW)
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL UNIQUE,
  customer_id UUID NOT NULL,
  amount DECIMAL,
  currency VARCHAR (IDR, USD),
  payment_method VARCHAR (card, bank_transfer, wallet, e_wallet),
  payment_gateway VARCHAR (stripe, doku, midtrans),
  gateway_transaction_id VARCHAR,
  status VARCHAR (pending, processing, completed, failed, refunded),
  gateway_response JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (customer_id) REFERENCES users(id)
);
```

### 3. Commissions Table (NEW)
```sql
CREATE TABLE commissions (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL,
  provider_id UUID NOT NULL,
  category_id UUID NOT NULL,
  order_amount DECIMAL,
  commission_percentage DECIMAL,
  commission_amount DECIMAL,
  status VARCHAR (pending, earned, paid, refunded),
  created_at TIMESTAMP,
  paid_at TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (provider_id) REFERENCES providers(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

### 4. Wallet Table (NEW)
```sql
CREATE TABLE wallets (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  balance DECIMAL DEFAULT 0,
  reserved_balance DECIMAL DEFAULT 0,
  total_earned DECIMAL DEFAULT 0,
  total_spent DECIMAL DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 5. Wallet Transactions Table (NEW)
```sql
CREATE TABLE wallet_transactions (
  id UUID PRIMARY KEY,
  wallet_id UUID NOT NULL,
  order_id UUID,
  transaction_type VARCHAR (credit, debit, refund),
  amount DECIMAL,
  balance_before DECIMAL,
  balance_after DECIMAL,
  description VARCHAR,
  status VARCHAR (pending, completed, failed),
  created_at TIMESTAMP,
  FOREIGN KEY (wallet_id) REFERENCES wallets(id),
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
```

### 6. Payouts Table (NEW)
```sql
CREATE TABLE payouts (
  id UUID PRIMARY KEY,
  provider_id UUID NOT NULL,
  amount DECIMAL,
  payout_method VARCHAR (bank_transfer, e_wallet),
  bank_account_number VARCHAR,
  status VARCHAR (pending, processing, completed, failed),
  gateway_payout_id VARCHAR,
  gateway_response JSONB,
  scheduled_date TIMESTAMP,
  paid_date TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (provider_id) REFERENCES providers(id)
);
```

---

## 🔄 Order Workflow

```
1. Customer creates order
   ↓
2. Order saved with status = 'pending'
   ↓
3. Payment required (if not COD)
   ├─ Card payment → Stripe/Doku
   ├─ Bank transfer → Manual/Auto verification
   ├─ Wallet → Direct debit
   └─ COD → Skip payment
   ↓
4. Payment processing
   ├─ Success → Payment status = 'completed', Order status = 'pending_acceptance'
   ├─ Failed → Payment status = 'failed', Order status = 'cancelled'
   └─ Pending → Hold order
   ↓
5. Provider accepts/rejects
   ├─ Accept → Order status = 'accepted'
   └─ Reject → Refund payment, Order status = 'cancelled'
   ↓
6. Work in progress
   ↓
7. Provider marks complete
   ↓
8. Customer confirms/disputes
   ├─ Confirm → Order status = 'completed', Payout created
   └─ Dispute → Handle refund
   ↓
9. Settlement
   ├─ Calculate commission
   ├─ Transfer provider earnings
   └─ Transfer platform commission
```

---

## 🛠 Entities to Create (NestJS)

### 1. Payment Entity
```typescript
// backend/src/payments/entities/payment.entity.ts
@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  order_id: string;

  @Column()
  customer_id: string;

  @Column('decimal')
  amount: number;

  @Column()
  currency: string;

  @Column()
  payment_method: string;

  @Column()
  payment_gateway: string;

  @Column({ nullable: true })
  gateway_transaction_id: string;

  @Column()
  status: PaymentStatus;

  @Column('jsonb', { nullable: true })
  gateway_response: any;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

### 2. Commission Entity
### 3. Wallet Entity
### 4. Payout Entity

---

## 📋 API Endpoints to Create

### Order Endpoints (Updated)
```
POST   /orders                    # Create order with payment
GET    /orders/:id                # Get order details
PATCH  /orders/:id/status         # Update order status
PATCH  /orders/:id/cancel         # Cancel order + refund
```

### Payment Endpoints (NEW)
```
POST   /payments/process          # Process payment
POST   /payments/webhook          # Payment gateway webhook
GET    /payments/:orderId         # Get payment details
POST   /payments/:orderId/refund  # Refund payment
```

### Wallet Endpoints (NEW)
```
GET    /wallet/balance            # Get wallet balance
GET    /wallet/transactions       # List transactions
POST   /wallet/topup              # Top up wallet
```

### Commission Endpoints (NEW)
```
GET    /admin/commissions         # List all commissions
GET    /admin/commissions/:providerId  # Provider commissions
POST   /admin/payouts             # Create payout batch
```

---

## 🔐 Webhook Handling

### Stripe/Doku Webhook Events
- `payment.success` → Update payment status, complete order
- `payment.failed` → Update payment status, cancel order
- `refund.created` → Update refund status
- `refund.completed` → Reverse commission, update wallet

---

## 💰 Commission Calculation

```
Order Amount: Rp 100,000
Commission Rate: 15% (from category)

Commission Amount = Rp 100,000 × 15% = Rp 15,000
Provider Earned = Rp 100,000 - Rp 15,000 = Rp 85,000
```

---

## 📊 Estimated Tokens

| Component | Tokens |
|-----------|--------|
| Entities & Migrations | 4K |
| Services & Controllers | 6K |
| Webhook Integration | 3K |
| Testing & Documentation | 2K |
| **Task 6 Total** | **~15K** |

**Total Phase 2B: ~40K tokens**  
**Budget After: ~100K tokens**

---

**Next:** Backend implementation
