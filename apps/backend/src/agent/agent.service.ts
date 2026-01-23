import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAgentInput } from './dto/create-agent.input';
import { UpdateAgentInput, UpdateAgentMetricsInput } from './dto/update-agent.input';
import {
  AgentFilterInput,
  PaginationInput,
  AgentSortInput,
} from './dto/agent-filter.input';
import { AgentStatus } from './entities/agent.entity';
import { Prisma } from '@prisma/client';

@Injectable()
export class AgentService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, input: CreateAgentInput) {
    return this.prisma.agent.create({
      data: {
        ...input,
        ownerId: userId,
        status: AgentStatus.PENDING,
      },
      include: {
        owner: true,
      },
    });
  }

  async findAll(
    filter?: AgentFilterInput,
    pagination?: PaginationInput,
    sort?: AgentSortInput,
  ) {
    const where: Prisma.AgentWhereInput = {};

    if (filter) {
      if (filter.search) {
        where.OR = [
          { name: { contains: filter.search, mode: 'insensitive' } },
          { tagline: { contains: filter.search, mode: 'insensitive' } },
          { description: { contains: filter.search, mode: 'insensitive' } },
        ];
      }
      if (filter.category) {
        where.category = filter.category;
      }
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.priceModel) {
        where.priceModel = filter.priceModel;
      }
      if (filter.network) {
        where.network = filter.network;
      }
      if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
        where.priceAmount = {};
        if (filter.minPrice !== undefined) {
          where.priceAmount.gte = filter.minPrice;
        }
        if (filter.maxPrice !== undefined) {
          where.priceAmount.lte = filter.maxPrice;
        }
      }
      if (filter.minRating !== undefined) {
        where.rating = { gte: filter.minRating };
      }
      if (filter.ownerId) {
        where.ownerId = filter.ownerId;
      }
    }

    const orderBy: Prisma.AgentOrderByWithRelationInput = {};
    if (sort) {
      orderBy[sort.field] = sort.order;
    } else {
      orderBy.createdAt = 'desc';
    }

    const skip = pagination?.skip ?? 0;
    const take = pagination?.take ?? 20;

    const [items, total] = await Promise.all([
      this.prisma.agent.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          owner: true,
        },
      }),
      this.prisma.agent.count({ where }),
    ]);

    return {
      items,
      total,
      hasMore: skip + items.length < total,
    };
  }

  async findById(id: string) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
      include: {
        owner: true,
        subscriptions: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    return agent;
  }

  async findTopAgents(limit: number = 10) {
    return this.prisma.agent.findMany({
      where: {
        status: AgentStatus.ACTIVE,
      },
      orderBy: [{ rating: 'desc' }, { totalCalls: 'desc' }],
      take: limit,
      include: {
        owner: true,
      },
    });
  }

  async findMyAgents(userId: string) {
    return this.prisma.agent.findMany({
      where: {
        ownerId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        subscriptions: true,
      },
    });
  }

  async update(id: string, userId: string, input: UpdateAgentInput) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    if (agent.ownerId !== userId) {
      throw new ForbiddenException('You are not the owner of this agent');
    }

    return this.prisma.agent.update({
      where: { id },
      data: input,
      include: {
        owner: true,
      },
    });
  }

  async updateMetrics(id: string, input: UpdateAgentMetricsInput) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    return this.prisma.agent.update({
      where: { id },
      data: input,
    });
  }

  async publish(id: string, userId: string) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    if (agent.ownerId !== userId) {
      throw new ForbiddenException('You are not the owner of this agent');
    }

    if (agent.status !== AgentStatus.PENDING) {
      throw new ForbiddenException('Agent can only be published from pending status');
    }

    return this.prisma.agent.update({
      where: { id },
      data: {
        status: AgentStatus.ACTIVE,
      },
      include: {
        owner: true,
      },
    });
  }

  async archive(id: string, userId: string) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    if (agent.ownerId !== userId) {
      throw new ForbiddenException('You are not the owner of this agent');
    }

    return this.prisma.agent.update({
      where: { id },
      data: {
        status: AgentStatus.ARCHIVED,
      },
      include: {
        owner: true,
      },
    });
  }

  async rateAgent(id: string, rating: number) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    // Calculate new average rating
    const newRatingCount = agent.ratingCount + 1;
    const newRating =
      (agent.rating * agent.ratingCount + rating) / newRatingCount;

    return this.prisma.agent.update({
      where: { id },
      data: {
        rating: newRating,
        ratingCount: newRatingCount,
      },
    });
  }

  async incrementTotalCalls(id: string) {
    return this.prisma.agent.update({
      where: { id },
      data: {
        totalCalls: {
          increment: 1,
        },
      },
    });
  }

  async getAgentStats(id: string) {
    const agent = await this.prisma.agent.findUnique({
      where: { id },
      include: {
        subscriptions: {
          where: {
            status: 'ACTIVE',
          },
        },
        invoices: {
          where: {
            status: 'PAID',
          },
        },
      },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    const totalRevenue = agent.invoices.reduce(
      (sum, invoice) => sum + invoice.amountUsd,
      0,
    );

    return {
      subscriberCount: agent.subscriptions.length,
      totalRevenue,
      totalCalls: agent.totalCalls,
      rating: agent.rating,
      ratingCount: agent.ratingCount,
    };
  }
}
