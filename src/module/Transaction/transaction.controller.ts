import { Controller, Get, Param } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { serializeTransaction, TransactionService } from './transaction.service.js';
import { successResponse } from '../../shared/http/api-response.js';
import {
  TransactionListResponseDto,
  TransactionResponseDto,
} from '../../docs/swagger.models.js';

@ApiTags('Transactions')
@ApiBearerAuth('bearerAuth')
@Controller('api/v1/transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  @ApiOperation({ summary: 'List the authenticated user transactions' })
  @ApiOkResponse({ type: TransactionListResponseDto })
  async list(@CurrentUser('id') userId: string) {
    const transactions = await this.transactionService.listForUser(userId);
    return successResponse('Transactions fetched successfully', transactions);
  }

  @Get(':transactionId')
  @ApiOperation({ summary: 'Fetch one authenticated user transaction' })
  @ApiParam({ name: 'transactionId', format: 'uuid', example: 'a1b2c3d4-e5f6-4789-9012-345678901234' })
  @ApiOkResponse({ type: TransactionResponseDto })
  async get(
    @CurrentUser('id') userId: string,
    @Param('transactionId') transactionId: string,
  ) {
    const transaction = await this.transactionService.findForUser(
      userId,
      transactionId,
    );
    return successResponse(
      'Transaction fetched successfully',
      transaction ? serializeTransaction(transaction) : transaction,
    );
  }
}
