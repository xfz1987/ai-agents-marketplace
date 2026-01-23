import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  Wallet as WalletIcon,
  TrendingUp,
  TrendingDown,
  Bot,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardHeader, Badge, Button, StatCardSkeleton } from '../components/common';

// Mock queries since we haven't fully set up wallet queries
const MOCK_WALLET_DATA = {
  overview: {
    totalBalance: 12.847,
    dailyPnL: 0.342,
    dailyPnLPercentage: 2.73,
    activeAgents: 8,
    gasSaved: 0.0234,
  },
  portfolio: [
    { date: '2024-01-17', value: 11.2 },
    { date: '2024-01-18', value: 11.8 },
    { date: '2024-01-19', value: 12.1 },
    { date: '2024-01-20', value: 11.9 },
    { date: '2024-01-21', value: 12.4 },
    { date: '2024-01-22', value: 12.6 },
    { date: '2024-01-23', value: 12.847 },
  ],
  allocation: [
    { agentId: '1', agentName: 'DeFi Trading Bot', value: 4.2, percentage: 32.7, color: '#8B5CF6' },
    { agentId: '2', agentName: 'NFT Analytics', value: 3.1, percentage: 24.1, color: '#EC4899' },
    { agentId: '3', agentName: 'Social Sentiment', value: 2.8, percentage: 21.8, color: '#F59E0B' },
    { agentId: '4', agentName: 'Code Assistant', value: 2.747, percentage: 21.4, color: '#10B981' },
  ],
  transactions: [
    { id: '1', type: 'DEPOSIT', amount: 2.5, currency: 'ETH', txHash: '0x1234...5678', status: 'CONFIRMED', createdAt: '2024-01-23T10:30:00Z' },
    { id: '2', type: 'SUBSCRIPTION', amount: 0.15, currency: 'ETH', txHash: '0x2345...6789', status: 'CONFIRMED', createdAt: '2024-01-22T14:20:00Z', agentName: 'DeFi Trading Bot' },
    { id: '3', type: 'WITHDRAWAL', amount: 1.0, currency: 'ETH', txHash: '0x3456...7890', status: 'CONFIRMED', createdAt: '2024-01-21T09:15:00Z' },
    { id: '4', type: 'SUBSCRIPTION', amount: 0.08, currency: 'ETH', txHash: '0x4567...8901', status: 'CONFIRMED', createdAt: '2024-01-20T16:45:00Z', agentName: 'NFT Analytics' },
    { id: '5', type: 'REFUND', amount: 0.05, currency: 'ETH', txHash: '0x5678...9012', status: 'PENDING', createdAt: '2024-01-19T11:00:00Z' },
  ],
};

const Wallet: React.FC = () => {
  const [period, setPeriod] = useState('7d');
  const [loading] = useState(false);

  const { overview, portfolio, allocation, transactions } = MOCK_WALLET_DATA;

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <ArrowDownRight className="w-4 h-4 text-green-400" />;
      case 'WITHDRAWAL':
        return <ArrowUpRight className="w-4 h-4 text-red-400" />;
      case 'SUBSCRIPTION':
        return <Bot className="w-4 h-4 text-purple-400" />;
      case 'REFUND':
        return <RefreshCw className="w-4 h-4 text-blue-400" />;
      default:
        return <Zap className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTransactionBadge = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <Badge variant="success">Deposit</Badge>;
      case 'WITHDRAWAL':
        return <Badge variant="error">Withdrawal</Badge>;
      case 'SUBSCRIPTION':
        return <Badge variant="info">Subscription</Badge>;
      case 'REFUND':
        return <Badge variant="warning">Refund</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Wallet</h1>
          <p className="text-gray-400">Manage your crypto assets and transactions</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <ArrowDownRight className="w-4 h-4 mr-2" />
            Deposit
          </Button>
          <Button variant="outline">
            <ArrowUpRight className="w-4 h-4 mr-2" />
            Withdraw
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <WalletIcon className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-2xl font-bold text-white">{overview.totalBalance} ETH</p>
                <p className="text-gray-400 text-sm">Total Balance</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  {overview.dailyPnL >= 0 ? (
                    <TrendingUp className="w-8 h-8 text-green-400" />
                  ) : (
                    <TrendingDown className="w-8 h-8 text-red-400" />
                  )}
                  <span
                    className={`text-sm ${
                      overview.dailyPnL >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {overview.dailyPnL >= 0 ? '+' : ''}
                    {overview.dailyPnLPercentage.toFixed(2)}%
                  </span>
                </div>
                <p className="text-2xl font-bold text-white">
                  {overview.dailyPnL >= 0 ? '+' : ''}
                  {overview.dailyPnL} ETH
                </p>
                <p className="text-gray-400 text-sm">24h P&L</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Bot className="w-8 h-8 text-blue-400" />
                </div>
                <p className="text-2xl font-bold text-white">{overview.activeAgents}</p>
                <p className="text-gray-400 text-sm">Active Agents</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Zap className="w-8 h-8 text-yellow-400" />
                </div>
                <p className="text-2xl font-bold text-white">{overview.gasSaved} ETH</p>
                <p className="text-gray-400 text-sm">Gas Saved</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Portfolio Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Portfolio Value</h2>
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
            <div className="h-64 flex items-end space-x-2">
              {portfolio.map((point, index) => {
                const maxValue = Math.max(...portfolio.map((p) => p.value));
                const minValue = Math.min(...portfolio.map((p) => p.value));
                const range = maxValue - minValue || 1;
                const height = ((point.value - minValue) / range) * 80 + 20;
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t"
                      style={{ height: `${height}%` }}
                      title={`${point.date}: ${point.value} ETH`}
                    />
                    <span className="text-xs text-gray-500 mt-2">
                      {new Date(point.date).getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Asset Allocation */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-white">Agent Allocation</h2>
          </CardHeader>
          <CardContent>
            {/* Simple Pie Chart Visualization */}
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg viewBox="0 0 100 100" className="transform -rotate-90">
                {allocation.reduce(
                  (acc, item, index) => {
                    const startAngle = acc.currentAngle;
                    const angle = (item.percentage / 100) * 360;
                    const endAngle = startAngle + angle;

                    const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                    const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                    const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
                    const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

                    const largeArc = angle > 180 ? 1 : 0;

                    acc.paths.push(
                      <path
                        key={index}
                        d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={item.color}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    );

                    acc.currentAngle = endAngle;
                    return acc;
                  },
                  { paths: [] as React.ReactNode[], currentAngle: 0 }
                ).paths}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-xl font-bold text-white">{overview.totalBalance}</p>
                  <p className="text-gray-400 text-sm">ETH</p>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2">
              {allocation.map((item) => (
                <div key={item.agentId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-gray-300 text-sm">{item.agentName}</span>
                  </div>
                  <span className="text-white text-sm">{item.percentage.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#0f0520]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Tx
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-purple-500/5">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-[#0f0520] flex items-center justify-center">
                          {getTransactionIcon(tx.type)}
                        </div>
                        {getTransactionBadge(tx.type)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          tx.type === 'DEPOSIT' || tx.type === 'REFUND'
                            ? 'text-green-400'
                            : 'text-white'
                        }`}
                      >
                        {tx.type === 'DEPOSIT' || tx.type === 'REFUND' ? '+' : '-'}
                        {tx.amount} {tx.currency}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                      {(tx as { agentName?: string }).agentName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                      {formatDate(tx.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={tx.status === 'CONFIRMED' ? 'success' : 'warning'}>
                        {tx.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <a
                        href={`https://etherscan.io/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-purple-400 hover:text-purple-300 text-sm"
                      >
                        {tx.txHash}
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Wallet;
