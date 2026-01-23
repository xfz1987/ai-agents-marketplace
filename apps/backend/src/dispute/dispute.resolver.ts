import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DisputeService } from './dispute.service';
import {
  Dispute,
  DisputeConnection,
  Evidence,
  Vote,
  VoteSummary,
} from './entities/dispute.entity';
import {
  CreateDisputeInput,
  SubmitEvidenceInput,
  CastVoteInput,
  DisputeFilterInput,
  DisputePaginationInput,
} from './dto/dispute.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { User } from '../user/entities/user.entity';

@Resolver(() => Dispute)
export class DisputeResolver {
  constructor(private readonly disputeService: DisputeService) {}

  @Public()
  @Query(() => DisputeConnection)
  async disputes(
    @Args('filter', { nullable: true }) filter?: DisputeFilterInput,
    @Args('pagination', { nullable: true }) pagination?: DisputePaginationInput,
  ): Promise<DisputeConnection> {
    return this.disputeService.findAll(filter, pagination);
  }

  @Public()
  @Query(() => Dispute)
  async dispute(@Args('id') id: string): Promise<Dispute> {
    return this.disputeService.findById(id);
  }

  @Query(() => [Dispute])
  @UseGuards(JwtAuthGuard)
  async myDisputes(@CurrentUser() user: User): Promise<Dispute[]> {
    return this.disputeService.findMyDisputes(user.id);
  }

  @Public()
  @Query(() => VoteSummary)
  async voteSummary(@Args('disputeId') disputeId: string): Promise<VoteSummary> {
    return this.disputeService.getVoteSummary(disputeId);
  }

  @Mutation(() => Dispute)
  @UseGuards(JwtAuthGuard)
  async createDispute(
    @CurrentUser() user: User,
    @Args('input') input: CreateDisputeInput,
  ): Promise<Dispute> {
    return this.disputeService.create(user.id, input);
  }

  @Mutation(() => Evidence)
  @UseGuards(JwtAuthGuard)
  async submitEvidence(
    @CurrentUser() user: User,
    @Args('input') input: SubmitEvidenceInput,
  ): Promise<Evidence> {
    return this.disputeService.submitEvidence(user.id, input);
  }

  @Mutation(() => Vote)
  @UseGuards(JwtAuthGuard)
  async castVote(
    @CurrentUser() user: User,
    @Args('input') input: CastVoteInput,
  ): Promise<Vote> {
    return this.disputeService.castVote(user.id, input);
  }
}
