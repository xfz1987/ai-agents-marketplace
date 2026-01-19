import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UpdateUserInput {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @Field(() => Int)
  id!: number;

  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  name?: string;
}
