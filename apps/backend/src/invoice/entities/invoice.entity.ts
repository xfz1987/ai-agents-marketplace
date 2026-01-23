import { ObjectType, Field, Float, Int, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { Agent } from '../../agent/entities/agent.entity';
import { InvoiceStatus as PrismaInvoiceStatus } from '@prisma/client';

// Re-export Prisma enum for use in resolvers
export const InvoiceStatus = PrismaInvoiceStatus;
export type InvoiceStatus = PrismaInvoiceStatus;

registerEnumType(PrismaInvoiceStatus, {
  name: 'InvoiceStatus',
  description: 'Status of invoice',
});

@ObjectType()
export class Invoice {
  @Field()
  id: string;

  @Field()
  invoiceNo: string;

  @Field()
  userId: string;

  @Field()
  agentId: string;

  @Field(() => User, { nullable: true })
  user?: User;

  @Field(() => Agent, { nullable: true })
  agent?: Agent;

  @Field(() => Float)
  amount: number;

  @Field()
  currency: string;

  @Field(() => Float)
  amountUsd: number;

  @Field(() => PrismaInvoiceStatus)
  status: PrismaInvoiceStatus;

  @Field()
  dueDate: Date;

  @Field({ nullable: true })
  paidAt: Date | null;

  @Field({ nullable: true })
  txHash: string | null;

  @Field()
  createdAt: Date;
}

@ObjectType()
export class InvoiceSummary {
  @Field(() => Float)
  totalPending: number;

  @Field(() => Float)
  totalPaid: number;

  @Field(() => Float)
  yearlySpend: number;

  @Field({ nullable: true })
  nextDueDate: Date | null;

  @Field(() => Float, { nullable: true })
  nextDueAmount: number | null;

  @Field(() => Int)
  pendingCount: number;

  @Field(() => Int)
  overdueCount: number;
}

@ObjectType()
export class InvoiceConnection {
  @Field(() => [Invoice])
  items: Invoice[];

  @Field(() => Int)
  total: number;

  @Field()
  hasMore: boolean;
}
