import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

// 参数对比项
@ObjectType()
export class SpecComparison {
  @Field({ description: '参数名称（如：电池容量、处理器、屏幕尺寸）' })
  specName: string;

  @Field(() => [SpecValue], { description: '各选项的参数值' })
  values: SpecValue[];

  @Field({ nullable: true, description: '该参数的重要性说明' })
  importance?: string;

  @Field({ nullable: true, description: '最优选项' })
  bestOption?: string;
}

@ObjectType()
export class SpecValue {
  @Field({ description: '商品名称' })
  productName: string;

  @Field({ description: '参数值' })
  value: string;

  @Field({ nullable: true, description: '评价（优/良/中/差）' })
  rating?: string;
}

// 性价比分析
@ObjectType()
export class ValueForMoneyItem {
  @Field({ description: '商品名称' })
  name: string;

  @Field(() => Float, { description: '价格' })
  price: number;

  @Field(() => Int, { description: '性价比排名（1为最高）' })
  rank: number;

  @Field(() => Float, { description: '性价比得分（满分100）' })
  score: number;

  @Field(() => [String], { description: '优点' })
  pros: string[];

  @Field(() => [String], { description: '缺点' })
  cons: string[];

  @Field({ description: '一句话评价' })
  summary: string;
}

// 推荐结果
@ObjectType()
export class Recommendation {
  @Field({ description: '推荐的商品名称' })
  name: string;

  @Field(() => Float, { description: '价格' })
  price: number;

  @Field({ description: '推荐理由' })
  reason: string;

  @Field({ description: '适合人群' })
  suitableFor: string;

  @Field({ nullable: true, description: '购买建议（如：等促销、现在入手）' })
  buyingAdvice?: string;

  @Field({ nullable: true, description: '购买链接' })
  link?: string;
}

// 决策总结
@ObjectType()
export class DecisionSummary {
  @Field({ description: '核心建议（一句话）' })
  coreAdvice: string;

  @Field({ description: '详细分析' })
  analysis: string;

  @Field(() => [String], { description: '关键决策因素' })
  keyFactors: string[];

  @Field({ nullable: true, description: '省钱小贴士' })
  moneyTip?: string;
}

// 完整响应
@ObjectType()
export class ConsumeDecisionResponse {
  @Field()
  success: boolean;

  @Field(() => [SpecComparison], { nullable: true, description: '参数差异对比' })
  specComparisons?: SpecComparison[];

  @Field(() => [ValueForMoneyItem], { nullable: true, description: '性价比排序' })
  valueForMoney?: ValueForMoneyItem[];

  @Field(() => [Recommendation], { nullable: true, description: '推荐商品（1-2个）' })
  recommendations?: Recommendation[];

  @Field(() => DecisionSummary, { nullable: true, description: '决策总结' })
  summary?: DecisionSummary;

  @Field({ nullable: true })
  error?: string;

  @Field({ nullable: true })
  message?: string;
}
