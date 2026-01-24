import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { UserRole } from '@prisma/client';

registerEnumType(UserRole, { name: 'UserRole' });

@ObjectType()
export class User {
  @Field(() => ID)
  id: string;

  @Field()
  walletAddress: string;

  @Field({ nullable: true })
  nonce?: string | null;

  @Field(() => UserRole)
  role: UserRole;

  @Field({ nullable: true })
  username?: string | null;

  @Field({ nullable: true })
  avatar?: string | null;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
