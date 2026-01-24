import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';
import { Task } from '../../tasks/entities/task.entity';

export enum ApplicationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

registerEnumType(ApplicationStatus, { name: 'ApplicationStatus' });

@ObjectType()
export class Application {
  @Field(() => ID)
  id: string;

  @Field()
  taskId: string;

  @Field(() => Task)
  task: Task;

  @Field()
  userId: string;

  @Field(() => User)
  user: User;

  @Field(() => ApplicationStatus)
  status: ApplicationStatus;

  @Field({ nullable: true })
  price?: string;

  @Field({ nullable: true })
  coverLetter?: string;

  @Field()
  createdAt: Date;
}
