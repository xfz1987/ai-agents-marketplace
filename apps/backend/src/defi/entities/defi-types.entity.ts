import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

/**
 * Aave 产品信息
 */
@ObjectType()
export class AaveProduct {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  token: string;

  @Field(() => Float)
  supplyApy: number; // 存款年化收益率

  @Field(() => Float)
  borrowApy: number; // 借款年化利率

  @Field()
  totalLiquidity: string; // 总流动性

  @Field()
  availableLiquidity: string; // 可用流动性

  @Field(() => Float)
  utilizationRate: number; // 利用率
}

/**
 * DeFi 统计信息
 */
@ObjectType()
export class DeFiStats {
  @Field()
  totalInvested: string; // 总投资金额

  @Field()
  totalEarned: string; // 总收益

  @Field(() => Int)
  activePositions: number; // 活跃仓位数

  @Field(() => Float)
  averageApy: number; // 平均年化收益率
}

/**
 * 用户 DeFi 仓位
 */
@ObjectType()
export class UserPosition {
  @Field()
  protocol: string;

  @Field()
  token: string;

  @Field()
  amount: string;

  @Field(() => Float)
  apy: number;

  @Field()
  earned: string;

  @Field()
  startDate: Date;
}
