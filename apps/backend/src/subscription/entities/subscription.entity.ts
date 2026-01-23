import { ObjectType, Field, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { Agent } from '../../agent/entities/agent.entity';
import { SubscriptionStatus as PrismaSubscriptionStatus } from '@prisma/client';

// Re-export Prisma enum for use in resolvers
export const SubscriptionStatus = PrismaSubscriptionStatus;
export type SubscriptionStatus = PrismaSubscriptionStatus;

registerEnumType(PrismaSubscriptionStatus, {
  name: 'SubscriptionStatus',
  description: 'Status of subscription',
});

@ObjectType()
export class Subscription {
  @Field()
  id: string;

  @Field()
  userId: string;

  @Field()
  agentId: string;

  @Field(() => User, { nullable: true })
  user?: User;

  @Field(() => Agent, { nullable: true })
  agent?: Agent;

  @Field(() => PrismaSubscriptionStatus)
  status: PrismaSubscriptionStatus;

  @Field()
  startDate: Date;

  @Field({ nullable: true })
  endDate: Date | null;

  @Field()
  apiKey: string;

  @Field()
  createdAt: Date;
}
