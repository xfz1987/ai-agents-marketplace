import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDisputeInput,
  SubmitEvidenceInput,
  CastVoteInput,
  DisputeFilterInput,
  DisputePaginationInput,
} from './dto/dispute.input';
import { DisputeStatus, VoteChoice } from './entities/dispute.entity';
import { Prisma } from '@prisma/client';

@Injectable()
export class DisputeService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, input: CreateDisputeInput) {
    const caseNo = `CASE-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const votingEndsAt = new Date();
    votingEndsAt.setDate(votingEndsAt.getDate() + 7); // 7 days for voting

    return this.prisma.dispute.create({
      data: {
        caseNo,
        title: input.title,
        description: input.description,
        caseType: input.caseType,
        priority: input.priority,
        escrowAmount: input.escrowAmount,
        escrowCurrency: input.escrowCurrency,
        plaintiffId: userId,
        defendantId: input.defendantId,
        agentId: input.agentId,
        status: DisputeStatus.OPEN,
        votingEndsAt,
      },
      include: {
        plaintiff: true,
        defendant: true,
        agent: true,
      },
    });
  }

  async findAll(
    filter?: DisputeFilterInput,
    pagination?: DisputePaginationInput,
  ) {
    const where: Prisma.DisputeWhereInput = {};

    if (filter) {
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.priority) {
        where.priority = filter.priority;
      }
      if (filter.agentId) {
        where.agentId = filter.agentId;
      }
    }

    const skip = pagination?.skip ?? 0;
    const take = pagination?.take ?? 20;

    const [items, total] = await Promise.all([
      this.prisma.dispute.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          plaintiff: true,
          defendant: true,
          agent: true,
          votes: true,
          evidence: true,
        },
      }),
      this.prisma.dispute.count({ where }),
    ]);

    return {
      items,
      total,
      hasMore: skip + items.length < total,
    };
  }

  async findById(id: string) {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id },
      include: {
        plaintiff: true,
        defendant: true,
        agent: true,
        votes: {
          include: {
            voter: true,
          },
        },
        evidence: {
          include: {
            user: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!dispute) {
      throw new NotFoundException(`Dispute with ID ${id} not found`);
    }

    return dispute;
  }

  async findMyDisputes(userId: string) {
    return this.prisma.dispute.findMany({
      where: {
        OR: [{ plaintiffId: userId }, { defendantId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        plaintiff: true,
        defendant: true,
        agent: true,
      },
    });
  }

  async submitEvidence(userId: string, input: SubmitEvidenceInput) {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: input.disputeId },
    });

    if (!dispute) {
      throw new NotFoundException(`Dispute with ID ${input.disputeId} not found`);
    }

    if (
      dispute.status === DisputeStatus.RESOLVED ||
      dispute.status === DisputeStatus.CLOSED
    ) {
      throw new BadRequestException('Cannot submit evidence to a closed dispute');
    }

    if (dispute.plaintiffId !== userId && dispute.defendantId !== userId) {
      throw new ForbiddenException('Only parties involved can submit evidence');
    }

    return this.prisma.evidence.create({
      data: {
        disputeId: input.disputeId,
        userId,
        content: input.content,
        fileUrl: input.fileUrl,
      },
      include: {
        user: true,
        dispute: true,
      },
    });
  }

  async castVote(userId: string, input: CastVoteInput) {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: input.disputeId },
    });

    if (!dispute) {
      throw new NotFoundException(`Dispute with ID ${input.disputeId} not found`);
    }

    if (dispute.status !== DisputeStatus.VOTING && dispute.status !== DisputeStatus.OPEN) {
      throw new BadRequestException('Voting is not open for this dispute');
    }

    if (dispute.votingEndsAt && new Date() > dispute.votingEndsAt) {
      throw new BadRequestException('Voting period has ended');
    }

    // Check if user has DAO tokens
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.daoTokens <= 0) {
      throw new ForbiddenException('You need DAO tokens to vote');
    }

    // Check if already voted
    const existingVote = await this.prisma.vote.findUnique({
      where: {
        disputeId_voterId: {
          disputeId: input.disputeId,
          voterId: userId,
        },
      },
    });

    if (existingVote) {
      throw new BadRequestException('You have already voted on this dispute');
    }

    // Update dispute status to VOTING if it's OPEN
    if (dispute.status === DisputeStatus.OPEN) {
      await this.prisma.dispute.update({
        where: { id: input.disputeId },
        data: { status: DisputeStatus.VOTING },
      });
    }

    return this.prisma.vote.create({
      data: {
        disputeId: input.disputeId,
        voterId: userId,
        choice: input.choice,
        weight: user.daoTokens,
      },
      include: {
        voter: true,
        dispute: true,
      },
    });
  }

  async getVoteSummary(disputeId: string) {
    const votes = await this.prisma.vote.findMany({
      where: { disputeId },
    });

    const refundBuyerVotes = votes.filter(
      (v) => v.choice === VoteChoice.REFUND_BUYER,
    );
    const releaseFundsVotes = votes.filter(
      (v) => v.choice === VoteChoice.RELEASE_FUNDS,
    );

    return {
      totalVotes: votes.length,
      refundBuyerVotes: refundBuyerVotes.length,
      releaseFundsVotes: releaseFundsVotes.length,
      refundBuyerWeight: refundBuyerVotes.reduce((sum, v) => sum + v.weight, 0),
      releaseFundsWeight: releaseFundsVotes.reduce(
        (sum, v) => sum + v.weight,
        0,
      ),
    };
  }

  async resolveDispute(disputeId: string) {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: disputeId },
      include: { votes: true },
    });

    if (!dispute) {
      throw new NotFoundException(`Dispute with ID ${disputeId} not found`);
    }

    if (dispute.status === DisputeStatus.RESOLVED) {
      throw new BadRequestException('Dispute is already resolved');
    }

    const summary = await this.getVoteSummary(disputeId);

    // Determine winner based on weighted votes
    const winner =
      summary.refundBuyerWeight > summary.releaseFundsWeight
        ? VoteChoice.REFUND_BUYER
        : VoteChoice.RELEASE_FUNDS;

    return this.prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status: DisputeStatus.RESOLVED,
        resolvedAt: new Date(),
      },
      include: {
        plaintiff: true,
        defendant: true,
        agent: true,
        votes: true,
      },
    });
  }

  async checkAndResolveExpiredDisputes() {
    const now = new Date();

    const expiredDisputes = await this.prisma.dispute.findMany({
      where: {
        status: DisputeStatus.VOTING,
        votingEndsAt: { lt: now },
      },
    });

    for (const dispute of expiredDisputes) {
      await this.resolveDispute(dispute.id);
    }

    return expiredDisputes.length;
  }
}
