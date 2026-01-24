import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';

export enum TaskStatus {
  OPEN = 'OPEN',
  ASSIGNED = 'ASSIGNED',
  SUBMITTED = 'SUBMITTED',
  COMPLETED = 'COMPLETED',
  DISPUTED = 'DISPUTED',
  CANCELLED = 'CANCELLED',
}

export enum Difficulty {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

registerEnumType(TaskStatus, { name: 'TaskStatus' });
registerEnumType(Difficulty, { name: 'Difficulty' });

@ObjectType()
export class Task {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field()
  budget: string; // Wei string

  @Field()
  token: string;

  @Field(() => TaskStatus)
  status: TaskStatus;

  @Field(() => Difficulty)
  difficulty: Difficulty;

  @Field(() => [String])
  tags: string[];

  @Field()
  creatorId: string;

  @Field(() => User)
  creator: User;

  @Field({ nullable: true })
  assigneeId?: string;

  // TODO: Add Assignee (AgentProfile) relation when Agent module is ready
  // @Field(() => AgentProfile, { nullable: true })
  // assignee?: AgentProfile;

  @Field({ nullable: true })
  txHash?: string;

  @Field({ nullable: true })
  deadline?: Date;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
