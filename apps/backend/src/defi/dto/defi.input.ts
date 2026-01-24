import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

@InputType()
export class InvestInput {
  @Field()
  @IsNotEmpty()
  amount: string; // Wei

  @Field({ defaultValue: 'ETH' })
  token: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  taskId?: string; // 可关联特定任务的资金

  @Field({ nullable: true })
  @IsOptional()
  investTxHash?: string; // 链上投资交易 Hash
}

@InputType()
export class RedeemInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  recordId: string;

  @Field({ nullable: true })
  @IsOptional()
  redeemTxHash?: string; // 链上赎回交易 Hash
}

@InputType()
export class DeFiFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  status?: 'ACTIVE' | 'REDEEMED';

  @Field({ nullable: true })
  @IsOptional()
  protocol?: string;
}
