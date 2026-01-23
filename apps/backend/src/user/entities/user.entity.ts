import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class User {
  @Field()
  id: string;

  @Field()
  walletAddress: string;

  @Field({ nullable: true })
  email: string | null;

  @Field({ nullable: true })
  name: string | null;

  @Field({ nullable: true })
  avatar: string | null;

  @Field(() => Int)
  daoTokens: number;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
