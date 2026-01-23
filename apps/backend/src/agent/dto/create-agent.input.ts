import { InputType, Field, Float } from '@nestjs/graphql';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsArray,
  IsNumber,
  Min,
  Max,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { AgentCategory, PriceModel } from '../entities/agent.entity';

@InputType()
export class CreateAgentInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  tagline: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  description: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  avatar?: string;

  @Field(() => AgentCategory)
  @IsEnum(AgentCategory)
  category: AgentCategory;

  @Field(() => [String])
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @Field(() => PriceModel)
  @IsEnum(PriceModel)
  priceModel: PriceModel;

  @Field(() => Float)
  @IsNumber()
  @Min(0)
  priceAmount: number;

  @Field({ defaultValue: 'ETH' })
  @IsString()
  priceCurrency: string;

  @Field({ defaultValue: 'ethereum' })
  @IsString()
  network: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  contractAddress?: string;
}
