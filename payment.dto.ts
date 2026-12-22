import { IsString, IsNumber, IsOptional, Min, Max, IsEnum, IsDateString } from 'class-validator';

export enum PaymentMethodEnum {
  COD = 'cod',
  CARD = 'card',
  BANK_TRANSFER = 'bank_transfer',
  WALLET = 'wallet',
  E_WALLET = 'e_wallet',
}

export class CreateOrderDto {
  @IsString()
  provider_id: string;

  @IsString()
  category_id: string;

  @IsString()
  service_description: string;

  @IsString()
  location: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsDateString()
  scheduled_date: string;

  @IsNumber()
  @Min(0)
  total_price: number;

  @IsEnum(PaymentMethodEnum)
  payment_method: PaymentMethodEnum;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class ProcessPaymentDto {
  @IsString()
  orderId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(PaymentMethodEnum)
  paymentMethod: PaymentMethodEnum;
}

export class CompleteOrderDto {
  @IsString()
  orderId: string;
}

export class CancelOrderDto {
  @IsString()
  orderId: string;

  @IsString()
  @IsOptional()
  reason?: string;
}

export class TopupWalletDto {
  @IsNumber()
  @Min(10000) // Minimum 10K IDR
  amount: number;

  @IsEnum(PaymentMethodEnum)
  paymentMethod: PaymentMethodEnum;
}

export class CreatePayoutDto {
  @IsString({ each: true })
  providerIds: string[];

  @IsString()
  @IsOptional()
  method?: string; // bank_transfer, e_wallet
}
