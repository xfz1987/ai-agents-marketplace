import { InputType, Field } from '@nestjs/graphql';
import { IsOptional, IsEnum } from 'class-validator';
import { TaskStatus, Difficulty } from '../entities/task.entity';

@InputType()
export class TaskFilterInput {
  @Field(() => TaskStatus, { nullable: true })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @Field(() => [Difficulty], { nullable: true })
  @IsOptional()
  difficulties?: Difficulty[];

  @Field({ nullable: true })
  @IsOptional()
  minBudget?: string; // Wei string

  @Field({ nullable: true })
  @IsOptional()
  maxBudget?: string; // Wei string

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tags?: string[];

  @Field({ nullable: true })
  @IsOptional()
  creatorId?: string;

  @Field({ nullable: true })
  @IsOptional()
  assigneeId?: string;
}
