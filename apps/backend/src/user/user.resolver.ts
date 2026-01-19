import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { UpdateUserInput } from './dto/update-user.input';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Mutation(() => User)
  createUser(
    @Args('email') email: string,
    @Args('name', { nullable: true }) name?: string,
  ) {
    return this.userService.create(email, name);
  }

  @Query(() => [User])
  users() {
    return this.userService.findAll();
  }

  @Query(() => User, { name: 'user' })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.userService.findById(id);
  }

  @Mutation(() => User)
  updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
    return this.userService.update(updateUserInput.id, updateUserInput);
  }

  @Mutation(() => User)
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.userService.remove(id);
  }
}
