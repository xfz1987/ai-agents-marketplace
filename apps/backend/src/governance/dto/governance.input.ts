import { InputType, Field, Int } from '@nestjs/graphql';
import {
  IsNotEmpty,
  IsUUID,
  IsOptional,
  MinLength,
  IsBoolean,
  Min,
} from 'class-validator';

@InputType()
export class CreateProposalInput {
  @Field()
  @IsNotEmpty()
  @MinLength(10)
  title: string;

  @Field()
  @IsNotEmpty()
  @MinLength(50)
  description: string;

  @Field(() => Int, { defaultValue: 7 })
  @Min(1)
  durationDays: number; // 投票持续天数
}

@InputType()
export class VoteInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  proposalId: string;

  @Field()
  @IsBoolean()
  support: boolean; // true = 赞成, false = 反对

  @Field({ nullable: true })
  @IsOptional()
  weight?: string; // 投票权重（基于 Governance Token）
}

@InputType()
export class ProposalFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  status?: 'ACTIVE' | 'PASSED' | 'REJECTED' | 'EXECUTED';

  @Field({ nullable: true })
  @IsOptional()
  creatorId?: string;
}
