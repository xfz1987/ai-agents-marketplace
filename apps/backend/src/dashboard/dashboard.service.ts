import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(userId: string) {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, now.getDate());

    // Get user's agents
    const agents = await this.prisma.agent.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });
    const agentIds = agents.map((a) => a.id);

    // Calculate revenue
    const [currentRevenue, previousRevenue] = await Promise.all([
      this.prisma.invoice.aggregate({
        where: {
          agentId: { in: agentIds },
          status: 'PAID',
          paidAt: { gte: lastMonth },
        },
        _sum: { amountUsd: true },
      }),
      this.prisma.invoice.aggregate({
        where: {
          agentId: { in: agentIds },
          status: 'PAID',
          paidAt: { gte: twoMonthsAgo, lt: lastMonth },
        },
        _sum: { amountUsd: true },
      }),
    ]);

    const totalRevenue = currentRevenue._sum.amountUsd ?? 0;
    const prevRevenue = previousRevenue._sum.amountUsd ?? 0;
    const revenueChange =
      prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;

    // Active subscriptions
    const activeSessions = await this.prisma.userAgent.count({
      where: {
        agentId: { in: agentIds },
        status: 'ACTIVE',
      },
    });

    // Total calls from agents
    const agentStats = await this.prisma.agent.aggregate({
      where: { ownerId: userId },
      _sum: { totalCalls: true },
      _avg: { avgLatency: true },
    });

    return {
      totalRevenue,
      revenueChange,
      activeSessions,
      sessionsChange: 12.5, // Mock change percentage
      totalCompute: agentStats._sum.totalCalls ?? 0,
      computeChange: 8.3, // Mock
      avgResponseTime: Math.round(agentStats._avg.avgLatency ?? 100),
      responseTimeChange: -5.2, // Mock
    };
  }

  async getRevenueChart(userId: string, period: string = '7d') {
    const now = new Date();
    let startDate: Date;
    let groupBy: 'day' | 'week' | 'month';

    switch (period) {
      case '1M':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        groupBy = 'day';
        break;
      case '3M':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        groupBy = 'week';
        break;
      case '1Y':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        groupBy = 'month';
        break;
      default: // 7d
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
    }

    const agents = await this.prisma.agent.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });
    const agentIds = agents.map((a) => a.id);

    const invoices = await this.prisma.invoice.findMany({
      where: {
        agentId: { in: agentIds },
        status: 'PAID',
        paidAt: { gte: startDate },
      },
      select: {
        amountUsd: true,
        paidAt: true,
      },
    });

    // Group by date
    const dataMap = new Map<string, number>();

    for (const invoice of invoices) {
      if (!invoice.paidAt) continue;

      let key: string;
      const date = invoice.paidAt;

      if (groupBy === 'day') {
        key = date.toISOString().split('T')[0];
      } else if (groupBy === 'week') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      dataMap.set(key, (dataMap.get(key) ?? 0) + invoice.amountUsd);
    }

    return Array.from(dataMap.entries())
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getTopPerformingAgents(userId: string, limit: number = 5) {
    const agents = await this.prisma.agent.findMany({
      where: { ownerId: userId },
      include: {
        invoices: {
          where: { status: 'PAID' },
          select: { amountUsd: true },
        },
      },
      orderBy: { totalCalls: 'desc' },
      take: limit,
    });

    return agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      category: agent.category,
      revenue: agent.invoices.reduce((sum, inv) => sum + inv.amountUsd, 0),
      calls: agent.totalCalls,
      rating: agent.rating,
      trend: agent.rating >= 4.5 ? 'up' : agent.rating >= 4.0 ? 'stable' : 'down',
    }));
  }

  async getSystemHealth() {
    // Mock system health data
    return [
      { name: 'API Gateway', status: 'operational', uptime: 99.99, latency: 45 },
      { name: 'Agent Runtime', status: 'operational', uptime: 99.95, latency: 120 },
      { name: 'Database', status: 'operational', uptime: 99.99, latency: 12 },
      { name: 'Blockchain RPC', status: 'operational', uptime: 99.90, latency: 200 },
    ];
  }

  async getLiveActivity(userId: string, limit: number = 10) {
    const agents = await this.prisma.agent.findMany({
      where: { ownerId: userId },
      select: { id: true, name: true },
    });
    const agentIds = agents.map((a) => a.id);
    const agentMap = new Map(agents.map((a) => [a.id, a.name]));

    const [transactions, subscriptions] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { agentId: { in: agentIds } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: { user: true },
      }),
      this.prisma.userAgent.findMany({
        where: { agentId: { in: agentIds } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: { user: true },
      }),
    ]);

    const activities = [
      ...transactions.map((tx) => ({
        id: tx.id,
        type: 'transaction',
        message: `${tx.user.name || tx.user.walletAddress.slice(0, 8)} made a ${tx.type.toLowerCase()}`,
        timestamp: tx.createdAt,
        agentName: tx.agentId ? agentMap.get(tx.agentId) : undefined,
        amount: `${tx.amount} ${tx.currency}`,
      })),
      ...subscriptions.map((sub) => ({
        id: sub.id,
        type: 'subscription',
        message: `${sub.user.name || sub.user.walletAddress.slice(0, 8)} subscribed`,
        timestamp: sub.createdAt,
        agentName: agentMap.get(sub.agentId),
        amount: undefined,
      })),
    ];

    return activities
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}
