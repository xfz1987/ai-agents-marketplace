import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import {
  DashboardStats,
  RevenueDataPoint,
  TopAgent,
  SystemHealth,
  LiveActivity,
} from './dto/dashboard.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';

@Resolver()
export class DashboardResolver {
  constructor(private readonly dashboardService: DashboardService) {}

  @Query(() => DashboardStats)
  @UseGuards(JwtAuthGuard)
  async dashboardStats(@CurrentUser() user: User): Promise<DashboardStats> {
    return this.dashboardService.getStats(user.id);
  }

  @Query(() => [RevenueDataPoint])
  @UseGuards(JwtAuthGuard)
  async revenueChart(
    @CurrentUser() user: User,
    @Args('period', { defaultValue: '7d' }) period: string,
  ): Promise<RevenueDataPoint[]> {
    return this.dashboardService.getRevenueChart(user.id, period);
  }

  @Query(() => [TopAgent])
  @UseGuards(JwtAuthGuard)
  async topPerformingAgents(
    @CurrentUser() user: User,
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number,
  ): Promise<TopAgent[]> {
    return this.dashboardService.getTopPerformingAgents(user.id, limit);
  }

  @Query(() => [SystemHealth])
  async systemHealth(): Promise<SystemHealth[]> {
    return this.dashboardService.getSystemHealth();
  }

  @Query(() => [LiveActivity])
  @UseGuards(JwtAuthGuard)
  async liveActivity(
    @CurrentUser() user: User,
    @Args('limit', { type: () => Int, defaultValue: 10 }) limit: number,
  ): Promise<LiveActivity[]> {
    return this.dashboardService.getLiveActivity(user.id, limit);
  }
}
