import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { WalletService } from './wallet.service';
import {
  Transaction,
  TransactionConnection,
  WalletOverview,
  PortfolioDataPoint,
  AgentAllocation,
} from './entities/transaction.entity';
import {
  RecordTransactionInput,
  TransactionFilterInput,
  TransactionPaginationInput,
} from './dto/wallet.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => Transaction)
export class WalletResolver {
  constructor(private readonly walletService: WalletService) {}

  @Query(() => WalletOverview)
  @UseGuards(JwtAuthGuard)
  async walletOverview(@CurrentUser() user: User): Promise<WalletOverview> {
    return this.walletService.getOverview(user.id);
  }

  @Query(() => [PortfolioDataPoint])
  @UseGuards(JwtAuthGuard)
  async portfolioChart(
    @CurrentUser() user: User,
    @Args('period', { defaultValue: '7d' }) period: string,
  ): Promise<PortfolioDataPoint[]> {
    return this.walletService.getPortfolioChart(user.id, period);
  }

  @Query(() => [AgentAllocation])
  @UseGuards(JwtAuthGuard)
  async agentAllocation(@CurrentUser() user: User): Promise<AgentAllocation[]> {
    return this.walletService.getAgentAllocation(user.id);
  }

  @Query(() => TransactionConnection)
  @UseGuards(JwtAuthGuard)
  async transactions(
    @CurrentUser() user: User,
    @Args('filter', { nullable: true }) filter?: TransactionFilterInput,
    @Args('pagination', { nullable: true }) pagination?: TransactionPaginationInput,
  ): Promise<TransactionConnection> {
    return this.walletService.getTransactions(user.id, filter, pagination);
  }

  @Mutation(() => Transaction)
  @UseGuards(JwtAuthGuard)
  async recordTransaction(
    @CurrentUser() user: User,
    @Args('input') input: RecordTransactionInput,
  ): Promise<Transaction> {
    return this.walletService.recordTransaction(user.id, input);
  }
}
