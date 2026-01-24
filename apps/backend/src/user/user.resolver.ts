import { Resolver, Query, Args, ID } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => User, { name: 'user', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string) {
    return this.userService.findById(id);
  }

  // @Query(() => [User])
  // users() {
  //   return this.userService.findAll();
  // }
}
