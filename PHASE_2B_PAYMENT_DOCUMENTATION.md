# Phase 2B: Payment Integration Backend - Complete Documentation

## 📋 Overview

**Phase 2B** implements complete payment processing, commission tracking, wallet management, and provider payouts for Suruhin marketplace.

**Timeline:** Tasks 6-9 (Payment Integration)

---

## 🏗️ Architecture

### Payment Flow

```
Customer Create Order
    ↓
Select Payment Method (COD/Card/Wallet/Bank)
    ↓
Payment Processing (Stripe/Doku)
    ↓
Payment Confirmation
    ↓
Provider Accepts
    ↓
Work Completed
    ↓
Commission Calculated
    ↓
Provider Receives Payout
```

### Database Schema

```
Order (1:N Payment, 1:N Commission)
├── OrderStatus: pending → accepted → in_progress → completed/cancelled
├── PaymentMethod: cod, card, bank_transfer, wallet, e_wallet
└── Commission: 0-50% per category

Payment (1:1 Order)
├── PaymentStatus: pending → processing → completed/failed/refunded
├── PaymentGateway: stripe, doku
└── GatewayResponse: Webhook data

Commission (1:1 Order + Provider)
├── CommissionStatus: pending → earned → paid/refunded
└── CommissionAmount: order_amount × commission_percentage

Wallet (1:1 User)
├── Balance: Current available
├── Reserved: Pending transactions
├── TotalEarned: Lifetime earnings
└── TotalSpent: Lifetime spending

WalletTransaction (1:N Wallet)
├── Type: credit, debit, refund
└── Status: pending, completed, failed

Payout (1:1 Provider)
├── PayoutStatus: pending → processing → completed/failed
├── PayoutMethod: bank_transfer, e_wallet
└── GatewayPayoutId: Track transaction
```

---

## 📂 Files Created

### Entities (6 files)
- ✅ `order.entity.ts` - Order with pricing & payment
- ✅ `payment.entity.ts` - Payment transactions
- ✅ `commission.entity.ts` - Commission tracking
- ✅ `wallet.entity.ts` - User wallet
- ✅ `wallet-transaction.entity.ts` - Transaction history
- ✅ `payout.entity.ts` - Provider payouts

### Services (3 files)
- ✅ `payment.service.ts` - Core payment logic (280+ lines)
- ✅ `payout.service.ts` - Payout management (220+ lines)
- ✅ `payment.module.ts` - Module configuration

### Controllers (1 file)
- ✅ `payment.controller.ts` - 4 controllers (220+ lines)
  - OrdersController
  - PaymentsController
  - WalletController
  - PayoutsController

### DTOs & Tests (2 files)
- ✅ `payment.dto.ts` - Request/response schemas
- ✅ `payment.service.spec.ts` - Comprehensive tests

---

## 🔌 API Endpoints

### Orders (`/api/v1/orders`)

#### Create Order
```http
POST /api/v1/orders
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "provider_id": "provider-1",
  "category_id": "category-1",
  "service_description": "Jasa AC service",
  "location": "Jakarta Pusat",
  "latitude": -6.2088,
  "longitude": 106.8456,
  "scheduled_date": "2024-01-20T10:00:00Z",
  "total_price": 150000,
  "payment_method": "card",
  "notes": "Prioritas pagi"
}

Response:
{
  "success": true,
  "data": {
    "id": "order-1",
    "status": "pending",
    "payment_status": "processing",
    "total_price": 150000,
    "commission_amount": 22500,
    "provider_earned": 127500,
    "created_at": "2024-01-19T10:00:00Z"
  }
}
```

#### Get Order Details
```http
GET /api/v1/orders/:orderId
Authorization: Bearer {jwt_token}

Response:
{
  "success": true,
  "data": { /* Order object */ }
}
```

#### Complete Order
```http
PATCH /api/v1/orders/:orderId/complete
Authorization: Bearer {jwt_token}

Response:
{
  "success": true,
  "data": {
    "id": "order-1",
    "status": "completed",
    "payment_status": "completed"
  }
}
```

#### Cancel Order (+ Refund)
```http
PATCH /api/v1/orders/:orderId/cancel
Authorization: Bearer {jwt_token}

Response:
{
  "success": true,
  "data": {
    "id": "order-1",
    "status": "cancelled"
  }
}
```

---

### Payments (`/api/v1/payments`)

#### Process Payment
```http
POST /api/v1/payments/process
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "orderId": "order-1",
  "amount": 150000,
  "paymentMethod": "card"
}

Response:
{
  "success": true,
  "data": {
    "id": "payment-1",
    "order_id": "order-1",
    "amount": 150000,
    "status": "processing",
    "gateway_transaction_id": "pi_xxx",
    "payment_gateway": "stripe"
  }
}
```

#### Stripe Webhook
```http
POST /api/v1/payments/webhook/stripe
X-Stripe-Signature: {signature}

Events handled:
- payment_intent.succeeded
- payment_intent.payment_failed
- charge.refunded
```

---

### Wallet (`/api/v1/wallet`)

#### Get Wallet Balance
```http
GET /api/v1/wallet/balance
Authorization: Bearer {jwt_token}

Response:
{
  "success": true,
  "data": {
    "balance": 500000,
    "reserved_balance": 50000,
    "total_earned": 2000000,
    "total_spent": 1500000
  }
}
```

#### Get Wallet Transactions
```http
GET /api/v1/wallet/transactions?limit=20&offset=0
Authorization: Bearer {jwt_token}

Response:
{
  "success": true,
  "data": [
    {
      "id": "txn-1",
      "type": "credit",
      "amount": 100000,
      "description": "Commission from order",
      "status": "completed",
      "created_at": "2024-01-19T10:00:00Z"
    }
  ],
  "meta": {
    "total": 150,
    "limit": 20,
    "offset": 0
  }
}
```

#### Top-up Wallet
```http
POST /api/v1/wallet/topup
Authorization: Bearer {jwt_token}
Content-Type: application/json

{
  "amount": 100000,
  "paymentMethod": "card"
}

Response:
{
  "success": true,
  "data": {
    "id": "txn-2",
    "type": "credit",
    "amount": 100000,
    "balance_after": 600000
  }
}
```

---

### Payouts (`/api/v1/admin/payouts`)

#### Get Pending Payouts
```http
GET /api/v1/admin/payouts/pending
Authorization: Bearer {admin_jwt}

Response:
{
  "success": true,
  "data": [
    {
      "id": "payout-1",
      "provider_id": "provider-1",
      "amount": 500000,
      "status": "pending",
      "created_at": "2024-01-19T10:00:00Z"
    }
  ]
}
```

#### Create Batch Payouts
```http
POST /api/v1/admin/payouts/batch
Authorization: Bearer {admin_jwt}
Content-Type: application/json

{
  "providerIds": ["provider-1", "provider-2", "provider-3"],
  "method": "bank_transfer"
}

Response:
{
  "success": true,
  "data": {
    "batchId": "batch-1",
    "status": "processing",
    "providers": 3,
    "totalAmount": 1500000
  }
}
```

#### Get Payout History
```http
GET /api/v1/admin/payouts/history
Authorization: Bearer {admin_jwt}

Response:
{
  "success": true,
  "data": [
    {
      "id": "payout-1",
      "provider_id": "provider-1",
      "amount": 500000,
      "status": "completed",
      "paid_date": "2024-01-19T12:00:00Z"
    }
  ]
}
```

---

## 💰 Commission System

### Commission Calculation

```
Order Amount: Rp 150,000
Category Commission: 15%

Commission Amount = 150,000 × 15% = 22,500
Provider Earned = 150,000 - 22,500 = 127,500
Suruhin Earns = 22,500
```

### Commission Per Category (Configurable)

| Category | Commission % | Example (100K order) |
|----------|--------------|---------------------|
| AC Service | 15% | 15,000 |
| Plumbing | 20% | 20,000 |
| Cleaning | 25% | 25,000 |
| Electrical | 10% | 10,000 |
| General Labor | 30% | 30,000 |

**Range:** 0-50% per category (enforced in validation)

---

## 🛡️ Security Features

### Payment Processing
- ✅ JWT authentication on all endpoints
- ✅ Stripe webhook signature verification
- ✅ Secure Stripe API keys (env variables)
- ✅ No payment details stored (Stripe handles)
- ✅ Rate limiting on payment endpoints

### Wallet Operations
- ✅ Balance validation before deduction
- ✅ Transaction immutability (create-only)
- ✅ Audit trail for all movements
- ✅ Reserved balance for pending orders

### Admin Endpoints
- ✅ Admin-only access verification
- ✅ Batch operation logging
- ✅ Payout tracking & reconciliation

---

## 🧪 Testing

### Test Coverage

**PaymentService Tests:**
- ✅ Create order with commission
- ✅ Process payment (Stripe, bank transfer)
- ✅ Create wallet
- ✅ Add funds to wallet
- ✅ Deduct funds (with validation)
- ✅ Create commission
- ✅ Complete order
- ✅ Cancel order & refund

**PayoutService Tests:**
- ✅ Create provider payout
- ✅ Get payout history
- ✅ Process payout
- ✅ Handle webhook

### Run Tests

```bash
# Run all payment tests
npm test -- payment.service.spec.ts

# Run with coverage
npm test -- --coverage payment

# Watch mode
npm test -- --watch payment
```

---

## 🔧 Configuration

### Environment Variables

```env
# Stripe
STRIPE_SECRET_KEY=sk_live_xxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxx

# Doku (Bank Transfer)
DOKU_API_KEY=xxxx
DOKU_API_URL=https://api.doku.io

# PayPal (Optional)
PAYPAL_CLIENT_ID=xxxx
PAYPAL_CLIENT_SECRET=xxxx

# Features
ENABLE_WALLET=true
ENABLE_PAYOUTS=true
AUTO_PAYOUT_ENABLED=true
AUTO_PAYOUT_SCHEDULE=0 0 * * * # Daily at midnight
```

---

## 📊 Webhooks

### Stripe Webhook Events

```javascript
// payment_intent.succeeded
{
  type: 'payment_intent.succeeded',
  data: {
    object: {
      id: 'pi_xxx',
      status: 'succeeded',
      amount: 15000000, // 150,000 IDR in cents
      metadata: {
        orderId: 'order-1',
        customerId: 'customer-1'
      }
    }
  }
}
// Action: Mark payment as completed, update order

// payment_intent.payment_failed
{
  type: 'payment_intent.payment_failed',
  data: {
    object: {
      id: 'pi_xxx',
      status: 'requires_payment_method',
      last_payment_error: {
        message: 'Your card was declined'
      }
    }
  }
}
// Action: Mark payment as failed, cancel order

// charge.refunded
{
  type: 'charge.refunded',
  data: {
    object: {
      id: 'ch_xxx',
      amount_refunded: 15000000,
      payment_intent: 'pi_xxx'
    }
  }
}
// Action: Mark payment as refunded, refund to wallet
```

---

## 🚀 Integration Steps

### Step 1: Add Module to App

```typescript
// app.module.ts
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    // ... other modules
    PaymentModule,
  ],
})
export class AppModule {}
```

### Step 2: Register Entities

```typescript
// database.module.ts
TypeOrmModule.forRoot({
  entities: [
    // ... existing entities
    Order,
    Payment,
    Commission,
    Wallet,
    WalletTransaction,
    Payout,
  ],
})
```

### Step 3: Setup Stripe

```typescript
// payment.service.ts
this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});
```

### Step 4: Setup Webhooks

```bash
# Local testing (Stripe CLI)
stripe listen --forward-to localhost:3000/api/v1/payments/webhook/stripe

# Production
# Configure webhook in Stripe Dashboard:
# Endpoint URL: https://api.suruhin.app/api/v1/payments/webhook/stripe
# Events: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded
```

---

## 📈 Performance Considerations

### Indexing

```sql
-- For common queries
CREATE INDEX idx_order_customer ON orders(customer_id);
CREATE INDEX idx_order_provider ON orders(provider_id);
CREATE INDEX idx_order_status ON orders(status);
CREATE INDEX idx_payment_order ON payments(order_id);
CREATE INDEX idx_commission_provider ON commissions(provider_id);
CREATE INDEX idx_commission_status ON commissions(status);
CREATE INDEX idx_wallet_user ON wallets(user_id);
CREATE INDEX idx_payout_provider ON payouts(provider_id);
CREATE INDEX idx_payout_status ON payouts(status);
```

### Caching Strategy

```typescript
// Cache commission percentages (rarely change)
@Cacheable('category:commissions', 3600)
async getCategoryCommission(categoryId: string)

// Cache wallet balance (validate before update)
@Cacheable('wallet:balance', 300)
async getWalletBalance(userId: string)
```

---

## 🐛 Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Insufficient Balance | Wallet balance too low | Add funds via top-up |
| Order Not Found | Invalid orderId | Verify orderId from listing |
| Payment Failed | Card declined | Retry with different card |
| Commission Mismatch | Invalid category | Verify category exists |
| Payout Pending | No commissions to pay | Wait for order completion |

---

## ✅ Checklist - Phase 2B Task 6

- ✅ Order Entity
- ✅ Payment Entity
- ✅ Commission Entity
- ✅ Wallet Entity
- ✅ WalletTransaction Entity
- ✅ Payout Entity
- ✅ PaymentService (full implementation)
- ✅ PayoutService (full implementation)
- ✅ OrdersController
- ✅ PaymentsController
- ✅ WalletController
- ✅ PayoutsController
- ✅ DTOs (CreateOrder, ProcessPayment, etc.)
- ✅ PaymentModule
- ✅ Comprehensive Tests
- ✅ Full Documentation

**Status: COMPLETE** ✅

---

## 📝 Next Steps (Task 7-9)

### Task 7: Order Workflow Integration
- Integrate with existing orders module
- Payment status transitions
- Notification system

### Task 8: Refund & Settlement
- Refund processing logic
- Settlement schedules
- Dispute handling

### Task 9: Testing & Deployment
- E2E testing
- Load testing
- Production deployment

---

**Created:** 2024-01-19  
**Version:** 1.0  
**Status:** Ready for Integration
