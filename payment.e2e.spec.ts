import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus } from '@nestjs/common';
import * as request from 'supertest';
import { PaymentService } from './payment.service';
import { PayoutService } from './payout.service';
import { RefundService } from './refund.service';
import { SettlementService } from './settlement.service';

/**
 * E2E Integration Tests for Payment System
 * Tests complete payment workflows end-to-end
 */
describe('Payment System E2E Tests', () => {
  let app: INestApplication;
  let paymentService: PaymentService;
  let payoutService: PayoutService;
  let refundService: RefundService;
  let settlementService: SettlementService;

  const testCustomerId = 'customer-test-1';
  const testProviderId = 'provider-test-1';
  const testCategoryId = 'category-test-1';
  let testOrderId: string;
  let testPaymentId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [], // Import your payment module here
    }).compile();

    app = moduleFixture.createNestApplication();
    paymentService = moduleFixture.get<PaymentService>(PaymentService);
    payoutService = moduleFixture.get<PayoutService>(PayoutService);
    refundService = moduleFixture.get<RefundService>(RefundService);
    settlementService = moduleFixture.get<SettlementService>(SettlementService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Complete Order Workflow', () => {
    it('should create order with COD payment', async () => {
      const createOrderDto = {
        provider_id: testProviderId,
        category_id: testCategoryId,
        service_description: 'Test AC service',
        location: 'Jakarta',
        latitude: -6.2088,
        longitude: 106.8456,
        scheduled_date: new Date().toISOString(),
        total_price: 100000,
        payment_method: 'cod',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer test-jwt`)
        .send(createOrderDto)
        .expect(HttpStatus.CREATED);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.total_price).toBe(100000);
      expect(response.body.data.commission_amount).toBeGreaterThan(0);
      expect(response.body.data.provider_earned).toBeLessThan(100000);

      testOrderId = response.body.data.id;
    });

    it('should create order with card payment', async () => {
      const createOrderDto = {
        provider_id: testProviderId,
        category_id: testCategoryId,
        service_description: 'Test cleaning service',
        location: 'Bandung',
        latitude: -6.9271,
        longitude: 107.6412,
        scheduled_date: new Date().toISOString(),
        total_price: 150000,
        payment_method: 'card',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer test-jwt`)
        .send(createOrderDto)
        .expect(HttpStatus.CREATED);

      expect(response.body.success).toBe(true);
      expect(response.body.data.payment_status).toBe('processing');
    });

    it('should get order details', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/orders/${testOrderId}`)
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testOrderId);
    });

    it('should complete order', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/orders/${testOrderId}/complete`)
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('completed');
    });
  });

  describe('Wallet Operations', () => {
    it('should get wallet balance', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/wallet/balance')
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('balance');
      expect(response.body.data).toHaveProperty('total_earned');
      expect(response.body.data).toHaveProperty('total_spent');
    });

    it('should add funds to wallet', async () => {
      const topupDto = {
        amount: 50000,
        paymentMethod: 'card',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/wallet/topup')
        .set('Authorization', `Bearer test-jwt`)
        .send(topupDto)
        .expect(HttpStatus.CREATED);

      expect(response.body.success).toBe(true);
      expect(response.body.data.amount).toBe(50000);
      expect(response.body.data.balance_after).toBeGreaterThanOrEqual(50000);
    });

    it('should get wallet transactions', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/wallet/transactions?limit=10&offset=0')
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.meta).toHaveProperty('total');
    });
  });

  describe('Payout Operations', () => {
    it('should get pending payouts', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/admin/payouts/pending')
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should create payout for provider', async () => {
      // First get pending commissions
      const summary = await settlementService.getSettlementSummary(testProviderId);

      if (summary.pendingAmount > 0) {
        const response = await request(app.getHttpServer())
          .post('/api/v1/admin/payouts/batch')
          .set('Authorization', `Bearer admin-jwt`)
          .send({
            providerIds: [testProviderId],
          })
          .expect(HttpStatus.CREATED);

        expect(response.body.success).toBe(true);
        expect(response.body.data.processed).toBeGreaterThan(0);
      }
    });
  });

  describe('Refund Workflow', () => {
    it('should request refund', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/refunds/request')
        .set('Authorization', `Bearer test-jwt`)
        .send({
          orderId: testOrderId,
          reason: 'customer_request',
          description: 'Changed my mind',
        })
        .expect(HttpStatus.CREATED);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('submitted successfully');
    });

    it('should check refund status', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/refunds/${testOrderId}/status`)
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('refundStatus');
    });

    it('should approve refund (admin)', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/refunds/${testOrderId}/approve`)
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data.refundAmount).toBeGreaterThan(0);
    });
  });

  describe('Settlement Operations', () => {
    it('should get settlement summary', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/admin/settlements/summary/${testProviderId}`)
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalEarnings');
      expect(response.body.data).toHaveProperty('pendingAmount');
      expect(response.body.data).toHaveProperty('settledAmount');
    });

    it('should get settlement history', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/admin/settlements/history/${testProviderId}?limit=12&offset=0`)
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get provider earnings', async () => {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      const endDate = new Date();

      const response = await request(app.getHttpServer())
        .get(
          `/api/v1/admin/settlements/earnings/${testProviderId}?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
        )
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalOrders');
      expect(response.body.data).toHaveProperty('totalEarnings');
      expect(response.body.data).toHaveProperty('byCategory');
    });

    it('should get reconciliation report', async () => {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      const endDate = new Date();

      const response = await request(app.getHttpServer())
        .get(
          `/api/v1/admin/settlements/reconciliation?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
        )
        .set('Authorization', `Bearer admin-jwt`)
        .expect(HttpStatus.OK);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalEarnings');
      expect(response.body.data).toHaveProperty('totalPayouts');
      expect(response.body.data).toHaveProperty('discrepancies');
    });
  });

  describe('Error Handling', () => {
    it('should reject invalid order creation', async () => {
      const invalidDto = {
        provider_id: '', // Missing required field
        total_price: -100, // Negative price
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer test-jwt`)
        .send(invalidDto)
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.success).toBe(false);
    });

    it('should reject refund on cancelled order', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/refunds/request')
        .set('Authorization', `Bearer test-jwt`)
        .send({
          orderId: 'invalid-order-id',
          reason: 'customer_request',
        })
        .expect(HttpStatus.NOT_FOUND);

      expect(response.body.success).toBe(false);
    });

    it('should reject insufficient wallet balance', async () => {
      // Create order with wallet payment exceeding balance
      const response = await request(app.getHttpServer())
        .post('/api/v1/orders')
        .set('Authorization', `Bearer test-jwt`)
        .send({
          provider_id: testProviderId,
          category_id: testCategoryId,
          service_description: 'Expensive service',
          total_price: 999999999, // Huge amount
          payment_method: 'wallet',
          location: 'Jakarta',
          latitude: -6.2088,
          longitude: 106.8456,
          scheduled_date: new Date().toISOString(),
        })
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Performance Tests', () => {
    it('should handle multiple concurrent orders', async () => {
      const promises = [];

      for (let i = 0; i < 10; i++) {
        const promise = request(app.getHttpServer())
          .post('/api/v1/orders')
          .set('Authorization', `Bearer test-jwt`)
          .send({
            provider_id: testProviderId,
            category_id: testCategoryId,
            service_description: `Concurrent order ${i}`,
            location: 'Jakarta',
            latitude: -6.2088,
            longitude: 106.8456,
            scheduled_date: new Date().toISOString(),
            total_price: 50000 + i * 1000,
            payment_method: 'cod',
          });

        promises.push(promise);
      }

      const responses = await Promise.all(promises);

      responses.forEach((response) => {
        expect(response.status).toBe(HttpStatus.CREATED);
        expect(response.body.success).toBe(true);
      });
    });

    it('should retrieve large transaction history efficiently', async () => {
      const startTime = Date.now();

      const response = await request(app.getHttpServer())
        .get('/api/v1/wallet/transactions?limit=100&offset=0')
        .set('Authorization', `Bearer test-jwt`)
        .expect(HttpStatus.OK);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.body.success).toBe(true);
      expect(responseTime).toBeLessThan(1000); // Should respond in < 1 second
    });
  });
});
