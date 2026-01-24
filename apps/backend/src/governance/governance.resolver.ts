import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GovernanceService } from './governance.service';
import { GovernanceProposal, Vote } from './entities/governance.entity';
import {
  CreateProposalInput,
  VoteInput,
  ProposalFilterInput,
} from './dto/governance.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => GovernanceProposal)
export class GovernanceResolver {
  constructor(private readonly governanceService: GovernanceService) {}

  /**
   * 创建提案
   */
  @Mutation(() => GovernanceProposal)
  @UseGuards(JwtAuthGuard)
  createProposal(
    @Args('input') input: CreateProposalInput,
    @CurrentUser() user: User
  ) {
    return this.governanceService.createProposal(user.id, input);
  }

  /**
   * 投票
   */
  @Mutation(() => Vote)
  @UseGuards(JwtAuthGuard)
  voteOnProposal(@Args('input') input: VoteInput, @CurrentUser() user: User) {
    return this.governanceService.vote(user.id, input);
  }

  /**
   * 执行已通过的提案（管理员操作）
   */
  @Mutation(() => GovernanceProposal)
  @UseGuards(JwtAuthGuard)
  executeProposal(@Args('proposalId', { type: () => ID }) proposalId: string) {
    return this.governanceService.executeProposal(proposalId);
  }

  /**
   * 获取提案列表
   */
  @Query(() => [GovernanceProposal], { name: 'proposals' })
  findAll(@Args('filter', { nullable: true }) filter?: ProposalFilterInput) {
    return this.governanceService.findAll(filter);
  }

  /**
   * 获取提案详情
   */
  @Query(() => GovernanceProposal, { name: 'proposal' })
  findOne(@Args('id', { type: () => ID }) id: string) {
    return this.governanceService.findById(id);
  }

  /**
   * 获取我的投票记录
   */
  @Query(() => [Vote], { name: 'myVotes' })
  @UseGuards(JwtAuthGuard)
  getMyVotes(@CurrentUser() user: User) {
    return this.governanceService.getMyVotes(user.id);
  }
}
