import { InputType, Field, Int } from '@nestjs/graphql';
import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { InvoiceStatus } from '../entities/invoice.entity';

@InputType()
export class InvoiceFilterInput {
  @Field(() => InvoiceStatus, { nullable: true })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  agentId?: string;

  @Field({ nullable: true })
  @IsOptional()
  startDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  endDate?: Date;
}

@InputType()
export class InvoicePaginationInput {
  @Field(() => Int, { defaultValue: 0 })
  @IsNumber()
  @Min(0)
  skip: number;

  @Field(() => Int, { defaultValue: 20 })
  @IsNumber()
  @Min(1)
  take: number;
}
