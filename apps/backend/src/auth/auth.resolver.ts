import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { AuthPayload, NoncePayload } from './entities/auth.payload';
import { LoginInput } from './dto/login.input';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Query(() => NoncePayload)
  async getNonce(@Args('walletAddress') walletAddress: string) {
    return this.authService.getNonce(walletAddress);
  }

  @Mutation(() => AuthPayload)
  async login(@Args('input') input: LoginInput) {
    return this.authService.login(input);
  }

  @Query(() => String)
  @UseGuards(JwtAuthGuard)
  async getMastraToken(@CurrentUser() user: User) {
    return this.authService.generateMastraToken(user.id);
  }
}
