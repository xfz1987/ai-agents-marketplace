import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AgentService } from './agent.service';
import { Agent, AgentConnection } from './entities/agent.entity';
import { CreateAgentInput } from './dto/create-agent.input';
import { UpdateAgentInput } from './dto/update-agent.input';
import {
  AgentFilterInput,
  PaginationInput,
  AgentSortInput,
} from './dto/agent-filter.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => Agent)
export class AgentResolver {
  constructor(private readonly agentService: AgentService) {}

  @Public()
  @Query(() => AgentConnection)
  async agents(
    @Args('filter', { nullable: true }) filter?: AgentFilterInput,
    @Args('pagination', { nullable: true }) pagination?: PaginationInput,
    @Args('sort', { nullable: true }) sort?: AgentSortInput,
  ): Promise<AgentConnection> {
    return this.agentService.findAll(filter, pagination, sort);
  }

  @Public()
  @Query(() => Agent, { name: 'agent' })
  async getAgent(@Args('id') id: string): Promise<Agent> {
    return this.agentService.findById(id);
  }

  @Public()
  @Query(() => [Agent])
  async topAgents(
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ): Promise<Agent[]> {
    return this.agentService.findTopAgents(limit);
  }

  @Query(() => [Agent])
  @UseGuards(JwtAuthGuard)
  async myAgents(@CurrentUser() user: User): Promise<Agent[]> {
    return this.agentService.findMyAgents(user.id);
  }

  @Mutation(() => Agent)
  @UseGuards(JwtAuthGuard)
  async createAgent(
    @CurrentUser() user: User,
    @Args('input') input: CreateAgentInput,
  ): Promise<Agent> {
    return this.agentService.create(user.id, input);
  }

  @Mutation(() => Agent)
  @UseGuards(JwtAuthGuard)
  async updateAgent(
    @CurrentUser() user: User,
    @Args('id') id: string,
    @Args('input') input: UpdateAgentInput,
  ): Promise<Agent> {
    return this.agentService.update(id, user.id, input);
  }

  @Mutation(() => Agent)
  @UseGuards(JwtAuthGuard)
  async publishAgent(
    @CurrentUser() user: User,
    @Args('id') id: string,
  ): Promise<Agent> {
    return this.agentService.publish(id, user.id);
  }

  @Mutation(() => Agent)
  @UseGuards(JwtAuthGuard)
  async archiveAgent(
    @CurrentUser() user: User,
    @Args('id') id: string,
  ): Promise<Agent> {
    return this.agentService.archive(id, user.id);
  }
}
