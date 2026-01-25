import {
  ObjectType,
  Field,
  ID,
  registerEnumType,
  Float,
  Int,
} from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';

export enum AgentLevel {
  JUNIOR = 'JUNIOR',
  SENIOR = 'SENIOR',
  EXPERT = 'EXPERT',
}

registerEnumType(AgentLevel, { name: 'AgentLevel' });

@ObjectType()
export class AgentProfile {
  @Field(() => ID)
  id: string;

  @Field()
  userId: string;

  @Field(() => User)
  user: User;

  @Field({ nullable: true })
  displayName?: string;

  @Field({ nullable: true })
  bio?: string;

  @Field(() => [String])
  skills: string[];

  @Field(() => AgentLevel)
  level: AgentLevel;

  @Field(() => Float)
  rating: number;

  @Field(() => Int)
  completedCount: number;

  @Field({ nullable: true })
  portfolio?: string;

  @Field({ nullable: true })
  serviceUrl?: string;
}
