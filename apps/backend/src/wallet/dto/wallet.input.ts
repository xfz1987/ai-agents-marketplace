import { InputType, Field, Float, Int } from '@nestjs/graphql';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
} from 'class-validator';
import { TransactionType, TransactionStatus } from '../entities/transaction.entity';

@InputType()
export class RecordTransactionInput {
  @Field(() => TransactionType)
  @IsEnum(TransactionType)
  type: TransactionType;

  @Field(() => Float)
  @IsNumber()
  @Min(0)
  amount: number;

  @Field({ defaultValue: 'ETH' })
  @IsString()
  currency: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  txHash: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  agentId?: string;
}

@InputType()
export class TransactionFilterInput {
  @Field(() => TransactionType, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType;

  @Field(() => TransactionStatus, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @Field({ nullable: true })
  @IsOptional()
  startDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  endDate?: Date;
}

@InputType()
export class TransactionPaginationInput {
  @Field(() => Int, { defaultValue: 0 })
  @IsNumber()
  @Min(0)
  skip: number;

  @Field(() => Int, { defaultValue: 20 })
  @IsNumber()
  @Min(1)
  take: number;
}
