import { ObjectType, Field, Float, Int, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import {
  AgentCategory as PrismaAgentCategory,
  AgentStatus as PrismaAgentStatus,
  PriceModel as PrismaPriceModel,
} from '@prisma/client';

// Re-export Prisma enums for use in resolvers
export const AgentCategory = PrismaAgentCategory;
export type AgentCategory = PrismaAgentCategory;

export const AgentStatus = PrismaAgentStatus;
export type AgentStatus = PrismaAgentStatus;

export const PriceModel = PrismaPriceModel;
export type PriceModel = PrismaPriceModel;

registerEnumType(PrismaAgentCategory, {
  name: 'AgentCategory',
  description: 'Category of AI Agent',
});

registerEnumType(PrismaAgentStatus, {
  name: 'AgentStatus',
  description: 'Status of AI Agent',
});

registerEnumType(PrismaPriceModel, {
  name: 'PriceModel',
  description: 'Pricing model for AI Agent',
});

@ObjectType()
export class Agent {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  tagline: string;

  @Field()
  description: string;

  @Field({ nullable: true })
  avatar: string | null;

  @Field(() => PrismaAgentCategory)
  category: PrismaAgentCategory;

  @Field(() => [String])
  tags: string[];

  @Field()
  version: string;

  @Field(() => PrismaAgentStatus)
  status: PrismaAgentStatus;

  // Pricing
  @Field(() => PrismaPriceModel)
  priceModel: PrismaPriceModel;

  @Field(() => Float)
  priceAmount: number;

  @Field()
  priceCurrency: string;

  // Performance metrics
  @Field(() => Float)
  uptime: number;

  @Field(() => Float)
  successRate: number;

  @Field(() => Int)
  avgLatency: number;

  @Field(() => Int)
  totalCalls: number;

  @Field(() => Float)
  rating: number;

  @Field(() => Int)
  ratingCount: number;

  // Contract info
  @Field()
  network: string;

  @Field({ nullable: true })
  contractAddress: string | null;

  // Relations
  @Field()
  ownerId: string;

  @Field(() => User, { nullable: true })
  owner?: User;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}

@ObjectType()
export class AgentConnection {
  @Field(() => [Agent])
  items: Agent[];

  @Field(() => Int)
  total: number;

  @Field()
  hasMore: boolean;
}
