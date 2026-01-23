import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { Subscription } from './entities/subscription.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => Subscription)
export class SubscriptionResolver {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Query(() => [Subscription])
  @UseGuards(JwtAuthGuard)
  async mySubscriptions(@CurrentUser() user: User): Promise<Subscription[]> {
    return this.subscriptionService.getMySubscriptions(user.id);
  }

  @Query(() => Subscription)
  @UseGuards(JwtAuthGuard)
  async subscription(
    @CurrentUser() user: User,
    @Args('agentId') agentId: string,
  ): Promise<Subscription> {
    return this.subscriptionService.getSubscription(user.id, agentId);
  }

  @Mutation(() => Subscription)
  @UseGuards(JwtAuthGuard)
  async subscribeAgent(
    @CurrentUser() user: User,
    @Args('agentId') agentId: string,
  ): Promise<Subscription> {
    return this.subscriptionService.subscribe(user.id, agentId);
  }

  @Mutation(() => Subscription)
  @UseGuards(JwtAuthGuard)
  async unsubscribeAgent(
    @CurrentUser() user: User,
    @Args('agentId') agentId: string,
  ): Promise<Subscription> {
    return this.subscriptionService.unsubscribe(user.id, agentId);
  }

  @Mutation(() => Subscription)
  @UseGuards(JwtAuthGuard)
  async regenerateApiKey(
    @CurrentUser() user: User,
    @Args('subscriptionId') subscriptionId: string,
  ): Promise<Subscription> {
    return this.subscriptionService.regenerateApiKey(user.id, subscriptionId);
  }
}
