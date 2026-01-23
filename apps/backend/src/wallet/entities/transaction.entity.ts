import { ObjectType, Field, Float, Int, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { Agent } from '../../agent/entities/agent.entity';
import {
  TransactionType as PrismaTransactionType,
  TransactionStatus as PrismaTransactionStatus,
} from '@prisma/client';

// Re-export Prisma enums for use in resolvers
export const TransactionType = PrismaTransactionType;
export type TransactionType = PrismaTransactionType;

export const TransactionStatus = PrismaTransactionStatus;
export type TransactionStatus = PrismaTransactionStatus;

registerEnumType(PrismaTransactionType, {
  name: 'TransactionType',
  description: 'Type of transaction',
});

registerEnumType(PrismaTransactionStatus, {
  name: 'TransactionStatus',
  description: 'Status of transaction',
});

@ObjectType()
export class Transaction {
  @Field()
  id: string;

  @Field()
  userId: string;

  @Field({ nullable: true })
  agentId: string | null;

  @Field(() => User, { nullable: true })
  user?: User;

  @Field(() => Agent, { nullable: true })
  agent: Agent | null;

  @Field(() => PrismaTransactionType)
  type: PrismaTransactionType;

  @Field(() => Float)
  amount: number;

  @Field()
  currency: string;

  @Field()
  txHash: string;

  @Field(() => PrismaTransactionStatus)
  status: PrismaTransactionStatus;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class WalletOverview {
  @Field(() => Float)
  totalBalance: number;

  @Field(() => Float)
  dailyPnL: number;

  @Field(() => Float)
  dailyPnLPercentage: number;

  @Field(() => Int)
  activeAgents: number;

  @Field(() => Float)
  gasSaved: number;
}

@ObjectType()
export class PortfolioDataPoint {
  @Field()
  date: string;

  @Field(() => Float)
  value: number;
}

@ObjectType()
export class AgentAllocation {
  @Field()
  agentId: string;

  @Field()
  agentName: string;

  @Field(() => Float)
  value: number;

  @Field(() => Float)
  percentage: number;

  @Field()
  color: string;
}

@ObjectType()
export class TransactionConnection {
  @Field(() => [Transaction])
  items: Transaction[];

  @Field(() => Int)
  total: number;

  @Field()
  hasMore: boolean;
}
