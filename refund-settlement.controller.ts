import { Controller, Post, Get, Patch, Body, Param, UseGuards, Query, HttpCode } from '@nestjs/common';
import { RefundService, RefundReason, RefundStatus } from './refund.service';
import { SettlementService } from './settlement.service';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../auth/entities/user.entity';

@Controller('refunds')
export class RefundsController {
  constructor(private refundService: RefundService) {}

  // Request refund (Customer)
  @Post('request')
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async requestRefund(
    @CurrentUser() user: User,
    @Body() body: { orderId: string; reason: RefundReason; description?: string },
  ) {
    const result = await this.refundService.requestRefund(body.orderId, user.id, body.reason, body.description);
    return result;
  }

  // Get refund status (Customer)
  @Get(':orderId/status')
  @UseGuards(JwtAuthGuard)
  async getRefundStatus(@Param('orderId') orderId: string) {
    const refundStatus = await this.refundService.getRefundStatus(orderId);
    return {
      success: true,
      data: refundStatus,
    };
  }

  // Approve refund (Admin)
  @Patch(':orderId/approve')
  @UseGuards(JwtAuthGuard)
  async approveRefund(
    @CurrentUser() user: User,
    @Param('orderId') orderId: string,
  ) {
    // TODO: Check if user is admin
    const result = await this.refundService.approveRefund(orderId, user.id);
    return result;
  }

  // Reject refund (Admin)
  @Patch(':orderId/reject')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async rejectRefund(
    @CurrentUser() user: User,
    @Param('orderId') orderId: string,
    @Body() body: { reason: string },
  ) {
    // TODO: Check if user is admin
    const result = await this.refundService.rejectRefund(orderId, user.id, body.reason);
    return result;
  }
}

@Controller('admin/settlements')
export class SettlementsController {
  constructor(private settlementService: SettlementService) {}

  // Get settlement summary for provider (Admin/Provider)
  @Get('summary/:providerId')
  @UseGuards(JwtAuthGuard)
  async getSettlementSummary(
    @Param('providerId') providerId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    const summary = await this.settlementService.getSettlementSummary(providerId, start, end);

    return {
      success: true,
      data: summary,
    };
  }

  // Get settlement history for provider (Admin/Provider)
  @Get('history/:providerId')
  @UseGuards(JwtAuthGuard)
  async getSettlementHistory(
    @Param('providerId') providerId: string,
    @Query('limit') limit = 12,
    @Query('offset') offset = 0,
  ) {
    const result = await this.settlementService.getSettlementHistory(providerId, limit, offset);

    return {
      success: true,
      data: result.data,
      meta: {
        total: result.total,
        limit,
        offset,
      },
    };
  }

  // Get provider earnings (Admin/Provider)
  @Get('earnings/:providerId')
  @UseGuards(JwtAuthGuard)
  async getProviderEarnings(
    @Param('providerId') providerId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!startDate || !endDate) {
      return {
        success: false,
        error: 'startDate and endDate are required',
      };
    }

    const earnings = await this.settlementService.getProviderEarnings(
      providerId,
      new Date(startDate),
      new Date(endDate),
    );

    return {
      success: true,
      data: earnings,
    };
  }

  // Get pending settlements (Admin only)
  @Get('pending')
  @UseGuards(JwtAuthGuard)
  async getPendingSettlements(
    @Query('limit') limit = 20,
    @Query('offset') offset = 0,
  ) {
    const result = await this.settlementService.getPendingSettlements(limit, offset);

    return {
      success: true,
      data: result.data,
      meta: {
        total: result.total,
        totalAmount: result.totalAmount,
        limit,
        offset,
      },
    };
  }

  // Process batch settlement (Admin only)
  @Post('batch-process')
  @UseGuards(JwtAuthGuard)
  @HttpCode(201)
  async processBatchSettlement(
    @Body() body: { providerIds: string[]; startDate: string; endDate: string },
  ) {
    const result = await this.settlementService.processBatchSettlement(
      body.providerIds,
      new Date(body.startDate),
      new Date(body.endDate),
    );

    return {
      success: true,
      data: result,
      message: `Settlement processed: ${result.processed} providers, ${result.failed} failed, Total: Rp ${result.totalAmount.toLocaleString('id-ID')}`,
    };
  }

  // Get reconciliation report (Admin only)
  @Get('reconciliation')
  @UseGuards(JwtAuthGuard)
  async getReconciliationReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    if (!startDate || !endDate) {
      return {
        success: false,
        error: 'startDate and endDate are required',
      };
    }

    const report = await this.settlementService.getReconciliationReport(
      new Date(startDate),
      new Date(endDate),
    );

    return {
      success: true,
      data: report,
    };
  }

  // Manual settlement adjustment (Admin only)
  @Patch(':providerId/adjust')
  @UseGuards(JwtAuthGuard)
  async adjustSettlement(
    @Param('providerId') providerId: string,
    @Body() body: { amount: number; reason: string },
  ) {
    const result = await this.settlementService.adjustSettlement(
      providerId,
      body.amount,
      body.reason,
    );

    return {
      success: result.success,
      data: result,
    };
  }
}
