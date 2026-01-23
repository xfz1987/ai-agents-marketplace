import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SubscriptionService {
  constructor(private prisma: PrismaService) {}

  async subscribe(userId: string, agentId: string) {
    // Check if agent exists
    const agent = await this.prisma.agent.findUnique({
      where: { id: agentId },
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${agentId} not found`);
    }

    // Check if already subscribed
    const existing = await this.prisma.userAgent.findUnique({
      where: {
        userId_agentId: { userId, agentId },
      },
    });

    if (existing && existing.status === 'ACTIVE') {
      throw new ConflictException('Already subscribed to this agent');
    }

    // Calculate end date based on price model
    let endDate: Date | null = null;
    if (agent.priceModel === 'MONTHLY_RENT') {
      endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);
    }

    if (existing) {
      // Reactivate existing subscription
      return this.prisma.userAgent.update({
        where: { id: existing.id },
        data: {
          status: 'ACTIVE',
          startDate: new Date(),
          endDate,
          apiKey: uuidv4(),
        },
        include: {
          user: true,
          agent: true,
        },
      });
    }

    return this.prisma.userAgent.create({
      data: {
        userId,
        agentId,
        status: 'ACTIVE',
        endDate,
      },
      include: {
        user: true,
        agent: true,
      },
    });
  }

  async unsubscribe(userId: string, agentId: string) {
    const subscription = await this.prisma.userAgent.findUnique({
      where: {
        userId_agentId: { userId, agentId },
      },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.userAgent.update({
      where: { id: subscription.id },
      data: {
        status: 'CANCELLED',
        endDate: new Date(),
      },
      include: {
        user: true,
        agent: true,
      },
    });
  }

  async getMySubscriptions(userId: string) {
    return this.prisma.userAgent.findMany({
      where: { userId },
      include: {
        agent: {
          include: {
            owner: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getSubscription(userId: string, agentId: string) {
    const subscription = await this.prisma.userAgent.findUnique({
      where: {
        userId_agentId: { userId, agentId },
      },
      include: {
        user: true,
        agent: true,
      },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async regenerateApiKey(userId: string, subscriptionId: string) {
    const subscription = await this.prisma.userAgent.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    if (subscription.userId !== userId) {
      throw new NotFoundException('Subscription not found');
    }

    return this.prisma.userAgent.update({
      where: { id: subscriptionId },
      data: {
        apiKey: uuidv4(),
      },
    });
  }

  async getAgentSubscribers(agentId: string) {
    return this.prisma.userAgent.findMany({
      where: {
        agentId,
        status: 'ACTIVE',
      },
      include: {
        user: true,
      },
    });
  }

  async checkExpiredSubscriptions() {
    const now = new Date();

    return this.prisma.userAgent.updateMany({
      where: {
        status: 'ACTIVE',
        endDate: {
          lt: now,
        },
      },
      data: {
        status: 'EXPIRED',
      },
    });
  }
}
