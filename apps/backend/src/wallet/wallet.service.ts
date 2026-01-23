import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  RecordTransactionInput,
  TransactionFilterInput,
  TransactionPaginationInput,
} from './dto/wallet.input';
import { TransactionStatus } from './entities/transaction.entity';
import { Prisma } from '@prisma/client';

const COLORS = [
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#6366F1',
  '#EF4444',
  '#14B8A6',
];

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  async getOverview(userId: string) {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Get all confirmed transactions
    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        status: TransactionStatus.CONFIRMED,
      },
    });

    // Calculate balance (deposits - withdrawals)
    let totalBalance = 0;
    for (const tx of transactions) {
      if (tx.type === 'DEPOSIT') {
        totalBalance += tx.amount;
      } else if (tx.type === 'WITHDRAWAL') {
        totalBalance -= tx.amount;
      }
    }

    // Calculate 24h PnL (mock for now)
    const dailyPnL = totalBalance * 0.023; // Mock 2.3% gain
    const dailyPnLPercentage = 2.3;

    // Count active agents
    const activeAgents = await this.prisma.userAgent.count({
      where: {
        userId,
        status: 'ACTIVE',
      },
    });

    // Mock gas savings
    const gasSaved = transactions.length * 0.001; // Mock gas saved per transaction

    return {
      totalBalance,
      dailyPnL,
      dailyPnLPercentage,
      activeAgents,
      gasSaved,
    };
  }

  async getPortfolioChart(userId: string, period: string = '7d') {
    const now = new Date();
    let startDate: Date;
    let days: number;

    switch (period) {
      case '1M':
        days = 30;
        break;
      case '3M':
        days = 90;
        break;
      case '1Y':
        days = 365;
        break;
      default: // 7d
        days = 7;
    }

    startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        status: TransactionStatus.CONFIRMED,
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Build daily portfolio value
    const dailyData = new Map<string, number>();
    let runningBalance = 0;

    // Get initial balance before the period
    const priorTransactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        status: TransactionStatus.CONFIRMED,
        createdAt: { lt: startDate },
      },
    });

    for (const tx of priorTransactions) {
      if (tx.type === 'DEPOSIT') {
        runningBalance += tx.amount;
      } else if (tx.type === 'WITHDRAWAL') {
        runningBalance -= tx.amount;
      }
    }

    // Initialize all days
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const key = date.toISOString().split('T')[0];
      dailyData.set(key, runningBalance);
    }

    // Apply transactions
    for (const tx of transactions) {
      const key = tx.createdAt.toISOString().split('T')[0];
      if (tx.type === 'DEPOSIT') {
        runningBalance += tx.amount;
      } else if (tx.type === 'WITHDRAWAL') {
        runningBalance -= tx.amount;
      }
      dailyData.set(key, runningBalance);

      // Update subsequent days
      for (const [date, _] of dailyData) {
        if (date > key) {
          dailyData.set(date, runningBalance);
        }
      }
    }

    return Array.from(dailyData.entries())
      .map(([date, value]) => ({ date, value }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getAgentAllocation(userId: string) {
    const subscriptions = await this.prisma.userAgent.findMany({
      where: {
        userId,
        status: 'ACTIVE',
      },
      include: {
        agent: true,
      },
    });

    // Calculate allocation based on agent prices
    const totalValue = subscriptions.reduce(
      (sum, sub) => sum + sub.agent.priceAmount,
      0,
    );

    return subscriptions.map((sub, index) => ({
      agentId: sub.agentId,
      agentName: sub.agent.name,
      value: sub.agent.priceAmount,
      percentage: totalValue > 0 ? (sub.agent.priceAmount / totalValue) * 100 : 0,
      color: COLORS[index % COLORS.length],
    }));
  }

  async getTransactions(
    userId: string,
    filter?: TransactionFilterInput,
    pagination?: TransactionPaginationInput,
  ) {
    const where: Prisma.TransactionWhereInput = { userId };

    if (filter) {
      if (filter.type) {
        where.type = filter.type;
      }
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.startDate || filter.endDate) {
        where.createdAt = {};
        if (filter.startDate) {
          where.createdAt.gte = filter.startDate;
        }
        if (filter.endDate) {
          where.createdAt.lte = filter.endDate;
        }
      }
    }

    const skip = pagination?.skip ?? 0;
    const take = pagination?.take ?? 20;

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          user: true,
          agent: true,
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      items,
      total,
      hasMore: skip + items.length < total,
    };
  }

  async recordTransaction(userId: string, input: RecordTransactionInput) {
    // Check if transaction already recorded
    const existing = await this.prisma.transaction.findUnique({
      where: { txHash: input.txHash },
    });

    if (existing) {
      throw new ConflictException('Transaction already recorded');
    }

    return this.prisma.transaction.create({
      data: {
        userId,
        type: input.type,
        amount: input.amount,
        currency: input.currency,
        txHash: input.txHash,
        agentId: input.agentId,
        status: TransactionStatus.PENDING,
      },
      include: {
        user: true,
        agent: true,
      },
    });
  }

  async confirmTransaction(txHash: string) {
    return this.prisma.transaction.update({
      where: { txHash },
      data: { status: TransactionStatus.CONFIRMED },
    });
  }

  async failTransaction(txHash: string) {
    return this.prisma.transaction.update({
      where: { txHash },
      data: { status: TransactionStatus.FAILED },
    });
  }
}
