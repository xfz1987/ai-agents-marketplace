import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateProposalInput,
  VoteInput,
  ProposalFilterInput,
} from './dto/governance.input';

// Type definitions for proposal with votes - exported for resolver
export interface VoteRecord {
  support: boolean;
  weight: string;
}

export interface ProposalWithVotes {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  status: string;
  endsAt: Date;
  createdAt: Date;
  creator?: unknown;
  votes?: VoteRecord[];
  [key: string]: unknown;
}

export interface ProposalWithStats extends ProposalWithVotes {
  forVotes: number;
  againstVotes: number;
  totalVotes: number;
}

@Injectable()
export class GovernanceService {
  constructor(private prisma: PrismaService) {}

  /**
   * 创建提案
   */
  async createProposal(userId: string, input: CreateProposalInput) {
    const endsAt = new Date();
    endsAt.setDate(endsAt.getDate() + input.durationDays);

    return this.prisma.governanceProposal.create({
      data: {
        creatorId: userId,
        title: input.title,
        description: input.description,
        status: 'ACTIVE',
        endsAt,
      },
      include: { creator: true },
    });
  }

  /**
   * 获取提案列表
   */
  async findAll(filter?: ProposalFilterInput): Promise<ProposalWithStats[]> {
    const where: Record<string, unknown> = {};

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.creatorId) {
      where.creatorId = filter.creatorId;
    }

    const proposals = await this.prisma.governanceProposal.findMany({
      where,
      include: {
        creator: true,
        votes: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // 添加聚合字段
    return proposals.map((proposal) =>
      this.addVoteStats(proposal as unknown as ProposalWithVotes)
    );
  }

  /**
   * 获取提案详情
   */
  async findById(id: string): Promise<ProposalWithStats> {
    const proposal = await this.prisma.governanceProposal.findUnique({
      where: { id },
      include: {
        creator: true,
        votes: {
          include: { voter: true },
        },
      },
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found');
    }

    return this.addVoteStats(proposal as unknown as ProposalWithVotes);
  }

  /**
   * 投票
   */
  async vote(userId: string, input: VoteInput) {
    const proposal = await this.prisma.governanceProposal.findUnique({
      where: { id: input.proposalId },
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found');
    }

    if (proposal.status !== 'ACTIVE') {
      throw new BadRequestException('Proposal is not active');
    }

    if (new Date() > proposal.endsAt) {
      throw new BadRequestException('Voting period has ended');
    }

    // 检查是否已投票
    const existingVote = await this.prisma.vote.findFirst({
      where: {
        proposalId: input.proposalId,
        voterId: userId,
      },
    });

    if (existingVote) {
      throw new ConflictException('You have already voted on this proposal');
    }

    // 计算投票权重（简化：默认为 1，真实环境应从链上获取 Token 余额）
    const weight = input.weight || '1000000000000000000'; // 1 token

    return this.prisma.vote.create({
      data: {
        proposalId: input.proposalId,
        voterId: userId,
        support: input.support,
        weight,
      },
      include: {
        proposal: { include: { creator: true } },
        voter: true,
      },
    });
  }

  /**
   * 结束投票并更新提案状态
   * 通常由定时任务调用
   */
  async finalizeProposal(proposalId: string) {
    const proposal = await this.prisma.governanceProposal.findUnique({
      where: { id: proposalId },
      include: { votes: true },
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found');
    }

    if (proposal.status !== 'ACTIVE') {
      throw new BadRequestException('Proposal is not active');
    }

    // 计算投票结果
    let forWeight = BigInt(0);
    let againstWeight = BigInt(0);

    for (const vote of proposal.votes) {
      if (vote.support) {
        forWeight += BigInt(vote.weight);
      } else {
        againstWeight += BigInt(vote.weight);
      }
    }

    // 确定结果（简单多数）
    const status = forWeight > againstWeight ? 'PASSED' : 'REJECTED';

    return this.prisma.governanceProposal.update({
      where: { id: proposalId },
      data: { status },
      include: { creator: true, votes: true },
    });
  }

  /**
   * 执行已通过的提案
   */
  async executeProposal(proposalId: string) {
    const proposal = await this.prisma.governanceProposal.findUnique({
      where: { id: proposalId },
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found');
    }

    if (proposal.status !== 'PASSED') {
      throw new BadRequestException('Only passed proposals can be executed');
    }

    // 执行提案逻辑（根据具体提案类型实现）
    // 这里简化处理，只更新状态

    return this.prisma.governanceProposal.update({
      where: { id: proposalId },
      data: { status: 'EXECUTED' },
      include: { creator: true },
    });
  }

  /**
   * 获取用户的投票记录
   */
  async getMyVotes(userId: string) {
    return this.prisma.vote.findMany({
      where: { voterId: userId },
      include: {
        proposal: { include: { creator: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 添加投票统计
   */
  private addVoteStats(proposal: ProposalWithVotes): ProposalWithStats {
    const votes = proposal.votes || [];
    let forVotes = 0;
    let againstVotes = 0;

    for (const vote of votes) {
      if (vote.support) {
        forVotes++;
      } else {
        againstVotes++;
      }
    }

    return {
      ...proposal,
      forVotes,
      againstVotes,
      totalVotes: forVotes + againstVotes,
    };
  }
}
