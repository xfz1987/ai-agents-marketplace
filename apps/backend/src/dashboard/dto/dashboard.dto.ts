import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class DashboardStats {
  @Field(() => Float)
  totalRevenue: number;

  @Field(() => Float)
  revenueChange: number;

  @Field(() => Int)
  activeSessions: number;

  @Field(() => Float)
  sessionsChange: number;

  @Field(() => Int)
  totalCompute: number;

  @Field(() => Float)
  computeChange: number;

  @Field(() => Int)
  avgResponseTime: number;

  @Field(() => Float)
  responseTimeChange: number;
}

@ObjectType()
export class RevenueDataPoint {
  @Field()
  date: string;

  @Field(() => Float)
  revenue: number;
}

@ObjectType()
export class TopAgent {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field()
  category: string;

  @Field(() => Float)
  revenue: number;

  @Field(() => Int)
  calls: number;

  @Field(() => Float)
  rating: number;

  @Field()
  trend: string;
}

@ObjectType()
export class SystemHealth {
  @Field()
  name: string;

  @Field()
  status: string;

  @Field(() => Float)
  uptime: number;

  @Field(() => Int, { nullable: true })
  latency?: number;
}

@ObjectType()
export class LiveActivity {
  @Field()
  id: string;

  @Field()
  type: string;

  @Field()
  message: string;

  @Field()
  timestamp: Date;

  @Field({ nullable: true })
  agentName?: string;

  @Field({ nullable: true })
  amount?: string;
}
