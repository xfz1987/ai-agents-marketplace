import { gql } from '@apollo/client';

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    dashboardStats {
      totalRevenue
      revenueChange
      activeSessions
      sessionsChange
      totalCompute
      computeChange
      avgResponseTime
      responseTimeChange
    }
  }
`;

export const GET_REVENUE_CHART = gql`
  query GetRevenueChart($period: String!) {
    revenueChart(period: $period) {
      date
      revenue
    }
  }
`;

export const GET_TOP_PERFORMING_AGENTS = gql`
  query GetTopPerformingAgents($limit: Int) {
    topPerformingAgents(limit: $limit) {
      id
      name
      category
      revenue
      calls
      rating
      trend
    }
  }
`;

export const GET_SYSTEM_HEALTH = gql`
  query GetSystemHealth {
    systemHealth {
      name
      status
      uptime
      latency
    }
  }
`;

export const GET_LIVE_ACTIVITY = gql`
  query GetLiveActivity($limit: Int) {
    liveActivity(limit: $limit) {
      id
      type
      message
      timestamp
      agentName
      amount
    }
  }
`;
