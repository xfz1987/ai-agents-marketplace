import { Resolver, Query, Mutation, Args, ID, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { AgentProfile, AgentLevel } from './entities/agent-profile.entity';
import { MatchedAgent } from './entities/matched-agent.entity';
import { CreateAgentInput, UpdateAgentInput } from './dto/create-agent.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { User } from '../user/entities/user.entity';

@Resolver(() => AgentProfile)
export class AgentsResolver {
  constructor(private readonly agentsService: AgentsService) {}

  /**
   * 发布为 Agent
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
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateAgentInput,
    @CurrentUser() user: User
  ) {
    return this.agentsService.update(id, user.id, input);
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
   * 获取当前用户的 Agent 档案列表
   */
  @Query(() => [AgentProfile], { name: 'myAgentProfile', nullable: true })
  @UseGuards(JwtAuthGuard)
  getMyProfile(@CurrentUser() user: User) {
    return this.agentsService.findByUserId(user.id);
  }

  /**
   * 根据任务技能智能匹配 Agent
   */
  @Query(() => [MatchedAgent], { name: 'matchingAgents' })
  matchBySkills(
    @Args('skills', { type: () => [String] }) skills: string[],
    @Args('difficulty', { nullable: true }) difficulty?: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 })
    limit?: number
  ) {
    return this.agentsService.matchBySkills(skills, difficulty, limit);
  }
}
