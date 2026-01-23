import { InputType, Field, Float, PartialType } from '@nestjs/graphql';
import { CreateAgentInput } from './create-agent.input';
import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';

@InputType()
export class UpdateAgentInput extends PartialType(CreateAgentInput) {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  version?: string;
}

@InputType()
export class UpdateAgentMetricsInput {
  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  uptime?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  successRate?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  avgLatency?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalCalls?: number;
}
