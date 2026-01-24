import {
  ObjectType,
  Field,
  ID,
  registerEnumType,
  Float,
} from '@nestjs/graphql';
import { Task } from '../../tasks/entities/task.entity';

export enum DeFiStatus {
  ACTIVE = 'ACTIVE',
  REDEEMED = 'REDEEMED',
}

registerEnumType(DeFiStatus, { name: 'DeFiStatus' });

@ObjectType()
export class DeFiRecord {
  @Field(() => ID)
  id: string;

  @Field(() => String, { nullable: true })
  taskId?: string;

  // 关联任务（可选）
  @Field(() => Task, { nullable: true })
  task?: Task;

  @Field()
  protocol: string;

  @Field()
  amount: string;

  @Field(() => Float)
  apy: number;

  @Field()
  startDate: Date;

  @Field({ nullable: true })
  endDate?: Date;

  @Field({ nullable: true })
  interestEarned?: string;

  @Field(() => DeFiStatus)
  status: DeFiStatus;

  @Field({ nullable: true })
  investTxHash?: string;

  @Field({ nullable: true })
  redeemTxHash?: string;
}
