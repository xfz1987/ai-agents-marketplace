import { ObjectType, Field, ID, registerEnumType, Int } from '@nestjs/graphql';
import { User } from '../../user/entities/user.entity';

export enum ProposalStatus {
  ACTIVE = 'ACTIVE',
  PASSED = 'PASSED',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
}

registerEnumType(ProposalStatus, { name: 'ProposalStatus' });

@ObjectType()
export class GovernanceProposal {
  @Field(() => ID)
  id: string;

  @Field()
  creatorId: string;

  @Field(() => User)
  creator: User;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => ProposalStatus)
  status: ProposalStatus;

  @Field()
  createdAt: Date;

  @Field()
  endsAt: Date;

  @Field(() => [Vote], { nullable: true })
  votes?: Vote[];

  // 聚合字段
  @Field(() => Int)
  forVotes: number;

  @Field(() => Int)
  againstVotes: number;

  @Field(() => Int)
  totalVotes: number;
}

@ObjectType()
export class Vote {
  @Field(() => ID)
  id: string;

  @Field()
  proposalId: string;

  @Field()
  voterId: string;

  @Field(() => User)
  voter: User;

  @Field()
  support: boolean;

  @Field()
  weight: string;

  @Field()
  createdAt: Date;
}
