import { ObjectType, Field, Float, Int, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { Agent } from '../../agent/entities/agent.entity';
import {
  DisputePriority as PrismaDisputePriority,
  DisputeStatus as PrismaDisputeStatus,
  VoteChoice as PrismaVoteChoice,
} from '@prisma/client';

// Re-export Prisma enums for use in resolvers
export const DisputePriority = PrismaDisputePriority;
export type DisputePriority = PrismaDisputePriority;

export const DisputeStatus = PrismaDisputeStatus;
export type DisputeStatus = PrismaDisputeStatus;

export const VoteChoice = PrismaVoteChoice;
export type VoteChoice = PrismaVoteChoice;

registerEnumType(PrismaDisputePriority, {
  name: 'DisputePriority',
  description: 'Priority level of dispute',
});

registerEnumType(PrismaDisputeStatus, {
  name: 'DisputeStatus',
  description: 'Status of dispute',
});

registerEnumType(PrismaVoteChoice, {
  name: 'VoteChoice',
  description: 'Vote choice for dispute resolution',
});

@ObjectType()
export class Vote {
  @Field()
  id: string;

  @Field()
  disputeId: string;

  @Field()
  voterId: string;

  @Field(() => User, { nullable: true })
  voter?: User;

  @Field(() => PrismaVoteChoice)
  choice: PrismaVoteChoice;

  @Field(() => Int)
  weight: number;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class Evidence {
  @Field()
  id: string;

  @Field()
  disputeId: string;

  @Field()
  userId: string;

  @Field(() => User, { nullable: true })
  user?: User;

  @Field()
  content: string;

  @Field({ nullable: true })
  fileUrl: string | null;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class Dispute {
  @Field()
  id: string;

  @Field()
  caseNo: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => PrismaDisputePriority)
  priority: PrismaDisputePriority;

  @Field(() => PrismaDisputeStatus)
  status: PrismaDisputeStatus;

  @Field()
  caseType: string;

  @Field(() => Float)
  escrowAmount: number;

  @Field()
  escrowCurrency: string;

  @Field()
  plaintiffId: string;

  @Field()
  defendantId: string;

  @Field()
  agentId: string;

  @Field(() => User, { nullable: true })
  plaintiff?: User;

  @Field(() => User, { nullable: true })
  defendant?: User;

  @Field(() => Agent, { nullable: true })
  agent?: Agent;

  @Field(() => [Vote], { nullable: true })
  votes?: Vote[];

  @Field(() => [Evidence], { nullable: true })
  evidence?: Evidence[];

  @Field({ nullable: true })
  votingEndsAt: Date | null;

  @Field({ nullable: true })
  resolvedAt: Date | null;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class VoteSummary {
  @Field(() => Int)
  totalVotes: number;

  @Field(() => Int)
  refundBuyerVotes: number;

  @Field(() => Int)
  releaseFundsVotes: number;

  @Field(() => Int)
  refundBuyerWeight: number;

  @Field(() => Int)
  releaseFundsWeight: number;
}

@ObjectType()
export class DisputeConnection {
  @Field(() => [Dispute])
  items: Dispute[];

  @Field(() => Int)
  total: number;

  @Field()
  hasMore: boolean;
}
