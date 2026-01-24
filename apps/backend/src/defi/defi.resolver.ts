import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DeFiService } from './defi.service';
import { DeFiRecord } from './entities/defi-record.entity';
import { AaveProduct, DeFiStats } from './entities/defi-types.entity';
import { InvestInput, RedeemInput, DeFiFilterInput } from './dto/defi.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => DeFiRecord)
export class DeFiResolver {
  constructor(private readonly defiService: DeFiService) {}

  /**
   * 获取 Aave 理财产品列表
   */
  @Query(() => [AaveProduct], { name: 'aaveProducts' })
  getAaveProducts() {
    return this.defiService.getAaveProducts();
  }

  /**
   * 获取特定产品详情
   */
  @Query(() => AaveProduct, { name: 'aaveProduct' })
  getProductById(@Args('id') id: string) {
    return this.defiService.getProductById(id);
  }

  /**
   * 投资理财
   */
  @Mutation(() => DeFiRecord)
  @UseGuards(JwtAuthGuard)
  investInAave(@Args('input') input: InvestInput, @CurrentUser() user: User) {
    return this.defiService.invest(user.id, input);
  }

  /**
   * 赎回理财
   */
  @Mutation(() => DeFiRecord)
  @UseGuards(JwtAuthGuard)
  redeemFromAave(@Args('input') input: RedeemInput, @CurrentUser() user: User) {
    return this.defiService.redeem(user.id, input);
  }

  /**
   * 获取我的理财记录
   */
  @Query(() => [DeFiRecord], { name: 'myDeFiRecords' })
  @UseGuards(JwtAuthGuard)
  getMyRecords(
    @CurrentUser() user: User,
    @Args('filter', { nullable: true }) filter?: DeFiFilterInput
  ) {
    return this.defiService.findByUser(user.id, filter);
  }

  /**
   * 获取单个理财记录
   */
  @Query(() => DeFiRecord, { name: 'defiRecord' })
  getRecordById(@Args('id', { type: () => ID }) id: string) {
    return this.defiService.findById(id);
  }

  /**
   * 获取我的 DeFi 统计数据
   */
  @Query(() => DeFiStats, { name: 'myDeFiStats' })
  @UseGuards(JwtAuthGuard)
  getMyStats(@CurrentUser() user: User) {
    return this.defiService.getStats(user.id);
  }
}
