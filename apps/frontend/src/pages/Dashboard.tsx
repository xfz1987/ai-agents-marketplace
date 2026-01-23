import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import {
  DollarSign,
  Users,
  Cpu,
  Clock,
  TrendingUp,
  TrendingDown,
  Star,
  Activity,
  CheckCircle,
  Bot,
} from 'lucide-react';
import {
  GET_DASHBOARD_STATS,
  GET_REVENUE_CHART,
  GET_TOP_PERFORMING_AGENTS,
  GET_SYSTEM_HEALTH,
  GET_LIVE_ACTIVITY,
} from '../graphql/queries/dashboard';
import { Card, CardContent, CardHeader, Badge, StatCardSkeleton } from '../components/common';

const Dashboard: React.FC = () => {
  const [period, setPeriod] = useState('7d');

  const { data: statsData, loading: statsLoading } = useQuery(GET_DASHBOARD_STATS);
  const { data: chartData } = useQuery(GET_REVENUE_CHART, {
    variables: { period },
  });
  const { data: topAgentsData } = useQuery(GET_TOP_PERFORMING_AGENTS, {
    variables: { limit: 5 },
  });
  const { data: healthData } = useQuery(GET_SYSTEM_HEALTH);
  const { data: activityData } = useQuery(GET_LIVE_ACTIVITY, {
    variables: { limit: 5 },
    pollInterval: 30000,
  });

  const stats = statsData?.dashboardStats;
  const revenueChart = chartData?.revenueChart || [];
  const topAgents = topAgentsData?.topPerformingAgents || [];
  const systemHealth = healthData?.systemHealth || [];
  const liveActivity = activityData?.liveActivity || [];

  const StatCard: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string;
    change?: number;
    prefix?: string;
    suffix?: string;
  }> = ({ icon, label, value, change, prefix, suffix }) => (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          {icon}
          {change !== undefined && (
            <span
              className={`flex items-center text-sm ${
                change >= 0 ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {change >= 0 ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>
        <p className="text-2xl font-bold text-white">
          {prefix}
          {value}
          {suffix}
        </p>
        <p className="text-gray-400 text-sm">{label}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400">Monitor your AI agents performance</p>
        </div>
        <Link
          to="/publish"
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
        >
          + New Agent
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              icon={<DollarSign className="w-8 h-8 text-green-400" />}
              label="Total Revenue"
              value={stats?.totalRevenue?.toFixed(2) || '0.00'}
              prefix="$"
              change={stats?.revenueChange}
            />
            <StatCard
              icon={<Users className="w-8 h-8 text-blue-400" />}
              label="Active Sessions"
              value={stats?.activeSessions?.toLocaleString() || '0'}
              change={stats?.sessionsChange}
            />
            <StatCard
              icon={<Cpu className="w-8 h-8 text-purple-400" />}
              label="Total Compute"
              value={stats?.totalCompute?.toLocaleString() || '0'}
              change={stats?.computeChange}
            />
            <StatCard
              icon={<Clock className="w-8 h-8 text-yellow-400" />}
              label="Avg Response Time"
              value={stats?.avgResponseTime?.toString() || '0'}
              suffix="ms"
              change={stats?.responseTimeChange}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Revenue Overview</h2>
            <div className="flex space-x-2">
              {['7d', '1M', '3M', '1Y'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-sm rounded ${
                    period === p
                      ? 'bg-purple-500/20 text-purple-300'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {revenueChart.length > 0 ? (
              <div className="h-64 flex items-end space-x-2">
                {revenueChart.map((point: { date: string; revenue: number }, index: number) => {
                  const maxRevenue = Math.max(...revenueChart.map((p: { revenue: number }) => p.revenue));
                  const height = maxRevenue > 0 ? (point.revenue / maxRevenue) * 100 : 0;
                  return (
                    <div
                      key={index}
                      className="flex-1 bg-gradient-to-t from-purple-600 to-purple-400 rounded-t"
                      style={{ height: `${Math.max(height, 5)}%` }}
                      title={`${point.date}: $${point.revenue.toFixed(2)}`}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                No revenue data yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* System Health */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">System Health</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {systemHealth.map((service: { name: string; status: string; uptime: number; latency?: number }) => (
              <div
                key={service.name}
                className="flex items-center justify-between p-3 bg-[#0f0520] rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      service.status === 'operational' ? 'bg-green-400' : 'bg-yellow-400'
                    }`}
                  />
                  <span className="text-white">{service.name}</span>
                </div>
                <span className="text-gray-400 text-sm">{service.uptime}% uptime</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Agents */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Top Performing Agents</h2>
            <Link to="/" className="text-purple-400 hover:text-purple-300 text-sm">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {topAgents.length > 0 ? (
              <div className="space-y-3">
                {topAgents.map((agent: { id: string; name: string; category: string; revenue: number; calls: number; rating: number; trend: string }) => (
                  <Link
                    key={agent.id}
                    to={`/agents/${agent.id}`}
                    className="flex items-center justify-between p-3 bg-[#0f0520] rounded-lg hover:bg-purple-500/10 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-medium">{agent.name}</p>
                        <p className="text-gray-500 text-sm">{agent.calls.toLocaleString()} calls</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-white">{agent.rating.toFixed(1)}</span>
                      </div>
                      <p className="text-green-400 text-sm">${agent.revenue.toFixed(2)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No agents yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center">
              <Activity className="w-5 h-5 mr-2 text-green-400" />
              Live Activity
            </h2>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-gray-400 text-sm">Live</span>
            </div>
          </CardHeader>
          <CardContent>
            {liveActivity.length > 0 ? (
              <div className="space-y-3">
                {liveActivity.map((activity: { id: string; type: string; message: string; timestamp: string; agentName?: string; amount?: string }) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-3 p-3 bg-[#0f0520] rounded-lg"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        activity.type === 'transaction'
                          ? 'bg-green-500/20'
                          : 'bg-blue-500/20'
                      }`}
                    >
                      {activity.type === 'transaction' ? (
                        <DollarSign className="w-4 h-4 text-green-400" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm">{activity.message}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        {activity.agentName && (
                          <Badge size="sm">{activity.agentName}</Badge>
                        )}
                        <span className="text-gray-500 text-xs">
                          {new Date(activity.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    {activity.amount && (
                      <span className="text-green-400 text-sm font-medium">
                        {activity.amount}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
