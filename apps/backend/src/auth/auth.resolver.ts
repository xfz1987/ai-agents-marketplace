import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { GetNonceInput, VerifySignatureInput } from './dto/auth.input';
import { NonceResponse, AuthResponse } from './dto/auth.response';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { User } from '../user/entities/user.entity';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Mutation(() => NonceResponse)
  async getNonce(@Args('input') input: GetNonceInput): Promise<NonceResponse> {
    return this.authService.getNonce(input.walletAddress);
  }

  @Public()
  @Mutation(() => AuthResponse)
  async verifySignature(
    @Args('input') input: VerifySignatureInput,
  ): Promise<AuthResponse> {
    return this.authService.verifySignature(
      input.walletAddress,
      input.signature,
    );
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: User): Promise<User> {
    return this.authService.getCurrentUser(user.id);
  }
}
