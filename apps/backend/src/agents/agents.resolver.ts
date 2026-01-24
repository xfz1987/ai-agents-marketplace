import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { AgentProfile, AgentLevel } from './entities/agent-profile.entity';
import { CreateAgentInput, UpdateAgentInput } from './dto/create-agent.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { User } from '../user/entities/user.entity';

@Resolver(() => AgentProfile)
export class AgentsResolver {
  constructor(private readonly agentsService: AgentsService) {}

  /**
   * 注册为 Agent
   */
  @Mutation(() => AgentProfile)
  @UseGuards(JwtAuthGuard)
  registerAsAgent(
    @Args('input') input: CreateAgentInput,
    @CurrentUser() user: User
  ) {
    return this.agentsService.register(user.id, input);
  }

  /**
   * 更新 Agent 档案
   */
  @Mutation(() => AgentProfile)
  @UseGuards(JwtAuthGuard)
  updateAgentProfile(
    @Args('input') input: UpdateAgentInput,
    @CurrentUser() user: User
  ) {
    return this.agentsService.update(user.id, input);
  }

  /**
   * 获取所有 Agent 列表
   */
  @Query(() => [AgentProfile], { name: 'agents' })
  findAll(
    @Args('level', { type: () => AgentLevel, nullable: true })
    level?: AgentLevel,
    @Args('skills', { type: () => [String], nullable: true }) skills?: string[]
  ) {
    return this.agentsService.findAll({ level, skills });
  }

  /**
   * 根据 ID 获取 Agent 详情
   */
  @Query(() => AgentProfile, { name: 'agent', nullable: true })
  findOne(@Args('id', { type: () => ID }) id: string) {
    return this.agentsService.findById(id);
  }

  /**
   * 获取当前用户的 Agent 档案
   */
  @Query(() => AgentProfile, { name: 'myAgentProfile', nullable: true })
  @UseGuards(JwtAuthGuard)
  getMyProfile(@CurrentUser() user: User) {
    return this.agentsService.findByUserId(user.id);
  }
}
