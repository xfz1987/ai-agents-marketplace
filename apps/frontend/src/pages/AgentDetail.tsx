import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import {
  Star,
  Zap,
  Clock,
  CheckCircle,
  ExternalLink,
  Copy,
  ChevronLeft,
  Bot,
  Activity,
  Shield,
  Code,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { GET_AGENT } from '../graphql/queries/agents';
import { SUBSCRIBE_AGENT } from '../graphql/mutations/agents';
import { Card, CardContent, CardHeader, Badge, Button, Skeleton } from '../components/common';

const AgentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('overview');

  const { data, loading } = useQuery(GET_AGENT, {
    variables: { id },
    skip: !id,
  });

  const [subscribeAgent, { loading: subscribing }] = useMutation(SUBSCRIBE_AGENT, {
    onCompleted: (data) => {
      toast.success(`Successfully subscribed to ${data.subscribeAgent.agent.name}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const agent = data?.agent;

  const handleSubscribe = () => {
    if (!id) return;
    subscribeAgent({ variables: { agentId: id } });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48" />
            <Skeleton className="h-64" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <Bot className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Agent not found</h2>
        <Link to="/" className="text-purple-400 hover:text-purple-300">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'capabilities', label: 'Capabilities' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'integration', label: 'Integration' },
  ];

  const codeExample = `import { AladdinClient } from '@aladdin/sdk';

const client = new AladdinClient({
  apiKey: 'your-api-key',
});

const response = await client.agents.call({
  agentId: '${agent.id}',
  input: {
    // Your input data
  }
});

console.log(response);`;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Agent Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                  {agent.avatar ? (
                    <img
                      src={agent.avatar}
                      alt={agent.name}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <Bot className="w-10 h-10 text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white">{agent.name}</h1>
                    <Badge variant={agent.status === 'ACTIVE' ? 'success' : 'warning'}>
                      {agent.status}
                    </Badge>
                  </div>
                  <p className="text-gray-400 mt-1">{agent.tagline}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <div className="flex items-center space-x-1">
                      <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      <span className="text-white font-medium">{agent.rating.toFixed(1)}</span>
                      <span className="text-gray-500">({agent.ratingCount} reviews)</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Zap className="w-5 h-5 text-blue-400" />
                      <span className="text-gray-400">{agent.totalCalls.toLocaleString()} calls</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                {agent.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-purple-500/10 text-purple-300 text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <div className="flex space-x-1 bg-[#1a0a2e] p-1 rounded-lg border border-purple-500/20">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-purple-500/20 text-purple-300'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <Card>
            <CardContent className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Description</h3>
                    <p className="text-gray-300 leading-relaxed">{agent.description}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Performance Metrics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-[#0f0520] p-4 rounded-lg">
                        <Activity className="w-5 h-5 text-green-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{agent.uptime}%</p>
                        <p className="text-gray-500 text-sm">Uptime</p>
                      </div>
                      <div className="bg-[#0f0520] p-4 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-blue-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{agent.successRate}%</p>
                        <p className="text-gray-500 text-sm">Success Rate</p>
                      </div>
                      <div className="bg-[#0f0520] p-4 rounded-lg">
                        <Clock className="w-5 h-5 text-purple-400 mb-2" />
                        <p className="text-2xl font-bold text-white">{agent.avgLatency}ms</p>
                        <p className="text-gray-500 text-sm">Avg Latency</p>
                      </div>
                      <div className="bg-[#0f0520] p-4 rounded-lg">
                        <Shield className="w-5 h-5 text-yellow-400 mb-2" />
                        <p className="text-2xl font-bold text-white">v{agent.version}</p>
                        <p className="text-gray-500 text-sm">Version</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'capabilities' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Agent Capabilities</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <span className="text-gray-300">Natural language processing and understanding</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <span className="text-gray-300">Real-time data analysis and reporting</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <span className="text-gray-300">Blockchain transaction monitoring</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <span className="text-gray-300">Automated workflow execution</span>
                    </li>
                  </ul>
                </div>
              )}

              {activeTab === 'pricing' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Pricing Details</h3>
                  <div className="bg-[#0f0520] p-6 rounded-lg">
                    <p className="text-3xl font-bold text-white">
                      {agent.priceAmount} {agent.priceCurrency}
                      <span className="text-gray-500 text-lg font-normal">
                        {agent.priceModel === 'MONTHLY_RENT' && '/month'}
                        {agent.priceModel === 'ONE_TIME_LICENSE' && ' one-time'}
                        {agent.priceModel === 'PER_CALL' && '/call'}
                      </span>
                    </p>
                    <p className="text-gray-400 mt-2">Network: {agent.network}</p>
                  </div>
                </div>
              )}

              {activeTab === 'integration' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Code Example</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(codeExample)}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                  <pre className="bg-[#0f0520] p-4 rounded-lg overflow-x-auto">
                    <code className="text-sm text-gray-300">{codeExample}</code>
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Purchase Card */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-white">Subscribe to Agent</h3>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <p className="text-3xl font-bold text-white">
                  {agent.priceAmount} {agent.priceCurrency}
                </p>
                <p className="text-gray-400">
                  {agent.priceModel === 'MONTHLY_RENT' && 'per month'}
                  {agent.priceModel === 'ONE_TIME_LICENSE' && 'one-time purchase'}
                  {agent.priceModel === 'PER_CALL' && 'per API call'}
                </p>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handleSubscribe}
                loading={subscribing}
              >
                Subscribe Now
              </Button>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-gray-400">
                  <span>Network</span>
                  <span className="text-white">{agent.network}</span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>Success Rate</span>
                  <span className="text-green-400">{agent.successRate}%</span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>Avg Response</span>
                  <span className="text-white">{agent.avgLatency}ms</span>
                </div>
              </div>

              {agent.contractAddress && (
                <a
                  href={`https://etherscan.io/address/${agent.contractAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 text-purple-400 hover:text-purple-300 text-sm"
                >
                  <span>View Contract</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </CardContent>
          </Card>

          {/* Owner Card */}
          {agent.owner && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-white">Published by</h3>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {agent.owner.name?.[0] || agent.owner.walletAddress[2]}
                    </span>
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {agent.owner.name || 'Anonymous'}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {agent.owner.walletAddress.slice(0, 6)}...
                      {agent.owner.walletAddress.slice(-4)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentDetail;
