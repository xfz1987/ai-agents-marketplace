import { InputType, Field, Float, Int } from '@nestjs/graphql';
import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { AgentCategory, AgentStatus, PriceModel } from '../entities/agent.entity';

@InputType()
export class AgentFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  search?: string;

  @Field(() => AgentCategory, { nullable: true })
  @IsOptional()
  @IsEnum(AgentCategory)
  category?: AgentCategory;

  @Field(() => AgentStatus, { nullable: true })
  @IsOptional()
  @IsEnum(AgentStatus)
  status?: AgentStatus;

  @Field(() => PriceModel, { nullable: true })
  @IsOptional()
  @IsEnum(PriceModel)
  priceModel?: PriceModel;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  network?: string;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minRating?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  ownerId?: string;
}

@InputType()
export class PaginationInput {
  @Field(() => Int, { defaultValue: 0 })
  @IsNumber()
  @Min(0)
  skip: number;

  @Field(() => Int, { defaultValue: 20 })
  @IsNumber()
  @Min(1)
  take: number;
}

export enum AgentSortField {
  CREATED_AT = 'createdAt',
  RATING = 'rating',
  TOTAL_CALLS = 'totalCalls',
  PRICE_AMOUNT = 'priceAmount',
  NAME = 'name',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

@InputType()
export class AgentSortInput {
  @Field({ defaultValue: 'createdAt' })
  @IsString()
  field: string;

  @Field({ defaultValue: 'desc' })
  @IsString()
  order: string;
}
