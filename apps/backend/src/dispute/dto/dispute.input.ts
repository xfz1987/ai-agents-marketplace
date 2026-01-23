import { InputType, Field, Float, Int } from '@nestjs/graphql';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  Min,
  MaxLength,
  IsUrl,
} from 'class-validator';
import { DisputePriority, DisputeStatus, VoteChoice } from '../entities/dispute.entity';

@InputType()
export class CreateDisputeInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  description: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  caseType: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  agentId: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  defendantId: string;

  @Field(() => Float)
  @IsNumber()
  @Min(0)
  escrowAmount: number;

  @Field({ defaultValue: 'USDC' })
  @IsString()
  escrowCurrency: string;

  @Field(() => DisputePriority, { defaultValue: DisputePriority.MEDIUM })
  @IsEnum(DisputePriority)
  priority: DisputePriority;
}

@InputType()
export class SubmitEvidenceInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  disputeId: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000)
  content: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUrl()
  fileUrl?: string;
}

@InputType()
export class CastVoteInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  disputeId: string;

  @Field(() => VoteChoice)
  @IsEnum(VoteChoice)
  choice: VoteChoice;
}

@InputType()
export class DisputeFilterInput {
  @Field(() => DisputeStatus, { nullable: true })
  @IsOptional()
  @IsEnum(DisputeStatus)
  status?: DisputeStatus;

  @Field(() => DisputePriority, { nullable: true })
  @IsOptional()
  @IsEnum(DisputePriority)
  priority?: DisputePriority;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  agentId?: string;
}

@InputType()
export class DisputePaginationInput {
  @Field(() => Int, { defaultValue: 0 })
  @IsNumber()
  @Min(0)
  skip: number;

  @Field(() => Int, { defaultValue: 20 })
  @IsNumber()
  @Min(1)
  take: number;
}
