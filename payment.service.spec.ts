import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PayoutService } from './payout.service';
import { Order } from './entities/order.entity';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Commission, CommissionStatus } from './entities/commission.entity';
import { Wallet } from './entities/wallet.entity';
import { WalletTransaction, TransactionType } from './entities/wallet-transaction.entity';
import { Payout, PayoutStatus } from './entities/payout.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PaymentService', () => {
  let service: PaymentService;
  let payoutService: PayoutService;

  const mockOrderRepository = {
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findOne: jest.fn(),
  };

  const mockPaymentRepository = {
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findOne: jest.fn(),
  };

  const mockCommissionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockWalletRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  const mockWalletTransactionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockPayoutRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockProviderRepository = {
    findOne: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        PayoutService,
        {
          provide: getRepositoryToken(Order),
          useValue: mockOrderRepository,
        },
        {
          provide: getRepositoryToken(Payment),
          useValue: mockPaymentRepository,
        },
        {
          provide: getRepositoryToken(Commission),
          useValue: mockCommissionRepository,
        },
        {
          provide: getRepositoryToken(Wallet),
          useValue: mockWalletRepository,
        },
        {
          provide: getRepositoryToken(WalletTransaction),
          useValue: mockWalletTransactionRepository,
        },
        {
          provide: getRepositoryToken(Payout),
          useValue: mockPayoutRepository,
        },
        {
          provide: getRepositoryToken('Provider'),
          useValue: mockProviderRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    payoutService = module.get<PayoutService>(PayoutService);
  });

  describe('createOrder', () => {
    it('should create order with commission calculation', async () => {
      const customerId = 'customer-1';
      const createOrderDto = {
        provider_id: 'provider-1',
        category_id: 'category-1',
        service_description: 'Test service',
        location: 'Jakarta',
        latitude: -6.2088,
        longitude: 106.8456,
        scheduled_date: new Date().toISOString(),
        total_price: 100000,
        payment_method: 'cod',
      };

      const mockOrder = {
        id: 'order-1',
        ...createOrderDto,
        commission_amount: 15000,
        provider_earned: 85000,
        status: 'pending',
        payment_status: 'pending',
      };

      mockOrderRepository.create.mockReturnValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue(mockOrder);

      const result = await service.createOrder(customerId, createOrderDto);

      expect(result).toEqual(mockOrder);
      expect(mockOrderRepository.create).toHaveBeenCalled();
      expect(mockOrderRepository.save).toHaveBeenCalled();
    });

    it('should throw error on invalid input', async () => {
      const customerId = 'customer-1';
      const createOrderDto = {
        provider_id: 'provider-1',
        category_id: 'category-1',
        service_description: 'Test service',
        location: 'Jakarta',
        latitude: -6.2088,
        longitude: 106.8456,
        scheduled_date: new Date().toISOString(),
        total_price: -100, // Invalid negative price
        payment_method: 'cod',
      };

      mockOrderRepository.create.mockRejectedValue(new Error('Invalid input'));

      await expect(service.createOrder(customerId, createOrderDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('processPayment', () => {
    it('should process card payment via Stripe', async () => {
      const orderId = 'order-1';
      const customerId = 'customer-1';
      const amount = 100000;

      const mockPayment = {
        id: 'payment-1',
        order_id: orderId,
        customer_id: customerId,
        amount,
        currency: 'IDR',
        payment_method: 'card',
        payment_gateway: 'stripe',
        status: PaymentStatus.PROCESSING,
      };

      mockPaymentRepository.create.mockReturnValue(mockPayment);
      mockPaymentRepository.save.mockResolvedValue(mockPayment);

      const result = await service.processPayment(orderId, customerId, amount, 'card');

      expect(result).toEqual(mockPayment);
      expect(mockPaymentRepository.create).toHaveBeenCalled();
    });
  });

  describe('walletOperations', () => {
    it('should create wallet for user', async () => {
      const userId = 'user-1';
      const mockWallet = {
        id: 'wallet-1',
        user_id: userId,
        balance: 0,
        reserved_balance: 0,
        total_earned: 0,
        total_spent: 0,
      };

      mockWalletRepository.findOne.mockResolvedValue(null);
      mockWalletRepository.create.mockReturnValue(mockWallet);
      mockWalletRepository.save.mockResolvedValue(mockWallet);

      const result = await service.getOrCreateWallet(userId);

      expect(result).toEqual(mockWallet);
      expect(mockWalletRepository.create).toHaveBeenCalled();
    });

    it('should add funds to wallet', async () => {
      const userId = 'user-1';
      const amount = 50000;
      const mockWallet = {
        id: 'wallet-1',
        user_id: userId,
        balance: 0,
        total_earned: 0,
      };

      const mockTransaction = {
        id: 'txn-1',
        wallet_id: 'wallet-1',
        transaction_type: TransactionType.CREDIT,
        amount,
        balance_before: 0,
        balance_after: 50000,
        status: 'completed',
      };

      mockWalletRepository.findOne.mockResolvedValue(mockWallet);
      mockWalletTransactionRepository.create.mockReturnValue(mockTransaction);
      mockWalletTransactionRepository.save.mockResolvedValue(mockTransaction);

      const result = await service.addFundsToWallet(userId, amount, 'Test credit');

      expect(result).toEqual(mockTransaction);
    });

    it('should deduct funds from wallet', async () => {
      const userId = 'user-1';
      const amount = 30000;
      const mockWallet = {
        id: 'wallet-1',
        user_id: userId,
        balance: 50000,
        total_spent: 0,
      };

      mockWalletRepository.findOne.mockResolvedValue(mockWallet);
      mockWalletTransactionRepository.create.mockReturnValue({});
      mockWalletTransactionRepository.save.mockResolvedValue({});

      await service.deductFromWallet(userId, amount, 'Test debit');

      expect(mockWalletRepository.findOne).toHaveBeenCalledWith({ where: { user_id: userId } });
    });

    it('should throw error on insufficient balance', async () => {
      const userId = 'user-1';
      const amount = 100000;
      const mockWallet = {
        id: 'wallet-1',
        user_id: userId,
        balance: 50000,
      };

      mockWalletRepository.findOne.mockResolvedValue(mockWallet);

      await expect(service.deductFromWallet(userId, amount, 'Test debit')).rejects.toThrow(BadRequestException);
    });
  });

  describe('commissionOperations', () => {
    it('should create commission for completed order', async () => {
      const orderId = 'order-1';
      const providerId = 'provider-1';
      const categoryId = 'category-1';
      const amount = 100000;

      const mockCommission = {
        id: 'commission-1',
        order_id: orderId,
        provider_id: providerId,
        category_id: categoryId,
        order_amount: amount,
        commission_percentage: 15,
        commission_amount: 15000,
        status: CommissionStatus.PENDING,
      };

      mockCommissionRepository.create.mockReturnValue(mockCommission);
      mockCommissionRepository.save.mockResolvedValue(mockCommission);

      const result = await service.createCommission(orderId, providerId, categoryId, amount);

      expect(result).toEqual(mockCommission);
      expect(mockCommissionRepository.create).toHaveBeenCalled();
    });
  });

  describe('orderManagement', () => {
    it('should complete order successfully', async () => {
      const orderId = 'order-1';
      const mockOrder = {
        id: orderId,
        status: 'in_progress',
        provider_id: 'provider-1',
        category_id: 'category-1',
        total_price: 100000,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({ ...mockOrder, status: 'completed' });
      mockCommissionRepository.findOne.mockResolvedValue(null);
      mockCommissionRepository.create.mockReturnValue({});
      mockCommissionRepository.save.mockResolvedValue({});

      const result = await service.completeOrder(orderId);

      expect(result.status).toBe('completed');
    });

    it('should cancel order and refund', async () => {
      const orderId = 'order-1';
      const mockOrder = {
        id: orderId,
        status: 'pending',
        customer_id: 'customer-1',
      };

      const mockPayment = {
        id: 'payment-1',
        order_id: orderId,
        customer_id: 'customer-1',
        amount: 100000,
        status: PaymentStatus.COMPLETED,
      };

      mockOrderRepository.findOne.mockResolvedValue(mockOrder);
      mockOrderRepository.save.mockResolvedValue({ ...mockOrder, status: 'cancelled' });
      mockPaymentRepository.findOne.mockResolvedValue(mockPayment);

      const result = await service.cancelOrder(orderId);

      expect(result.status).toBe('cancelled');
    });
  });
});

describe('PayoutService', () => {
  let service: PayoutService;

  const mockCommissionRepository = {
    findAndCount: jest.fn(),
    update: jest.fn(),
  };

  const mockPayoutRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockProviderRepository = {
    findOne: jest.fn(),
  };

  const mockWalletRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayoutService,
        {
          provide: getRepositoryToken(Commission),
          useValue: mockCommissionRepository,
        },
        {
          provide: getRepositoryToken(Payout),
          useValue: mockPayoutRepository,
        },
        {
          provide: getRepositoryToken(Provider),
          useValue: mockProviderRepository,
        },
        {
          provide: getRepositoryToken(Wallet),
          useValue: mockWalletRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<PayoutService>(PayoutService);
  });

  describe('createProviderPayout', () => {
    it('should create payout from pending commissions', async () => {
      const providerId = 'provider-1';
      const mockCommissions = [
        { id: 'comm-1', commission_amount: 50000 },
        { id: 'comm-2', commission_amount: 30000 },
      ];

      const mockProvider = {
        id: providerId,
        user_id: 'user-1',
      };

      const mockPayout = {
        id: 'payout-1',
        provider_id: providerId,
        amount: 80000,
        status: PayoutStatus.PENDING,
      };

      mockCommissionRepository.findAndCount.mockResolvedValue([mockCommissions, 2]);
      mockProviderRepository.findOne.mockResolvedValue(mockProvider);
      mockPayoutRepository.create.mockReturnValue(mockPayout);
      mockPayoutRepository.save.mockResolvedValue(mockPayout);
      mockWalletRepository.findOne.mockResolvedValue({
        balance: 0,
        total_earned: 0,
      });

      const result = await service.createProviderPayout(providerId);

      expect(result.amount).toBe(80000);
      expect(mockCommissionRepository.update).toHaveBeenCalled();
    });
  });

  describe('getPayoutHistory', () => {
    it('should retrieve payout history', async () => {
      const providerId = 'provider-1';
      const mockPayouts = [
        { id: 'payout-1', amount: 80000, status: PayoutStatus.COMPLETED },
      ];

      mockPayoutRepository.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockPayouts, 1]),
      });

      const result = await service.getPayoutHistory(providerId);

      expect(result.data).toEqual(mockPayouts);
      expect(result.total).toBe(1);
    });
  });
});
