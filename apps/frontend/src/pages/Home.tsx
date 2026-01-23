import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { Search, Filter, Star, Zap, TrendingUp, Bot } from 'lucide-react';
import { GET_AGENTS } from '../graphql/queries/agents';
import { Card, CardContent, Badge, SearchBar, AgentCardSkeleton } from '../components/common';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'DEFI_TRADING', label: 'DeFi & Trading' },
  { value: 'SOCIAL_CONTENT', label: 'Social & Content' },
  { value: 'DEV_TOOLS', label: 'Dev Tools' },
  { value: 'GAMING', label: 'Gaming' },
  { value: 'ANALYTICS', label: 'Analytics' },
  { value: 'OTHER', label: 'Other' },
];

const PRICE_MODELS = [
  { value: '', label: 'All Pricing' },
  { value: 'MONTHLY_RENT', label: 'Monthly Rent' },
  { value: 'ONE_TIME_LICENSE', label: 'One-Time License' },
  { value: 'PER_CALL', label: 'Per Call' },
];

interface Agent {
  id: string;
  name: string;
  tagline: string;
  avatar?: string;
  category: string;
  tags: string[];
  status: string;
  priceModel: string;
  priceAmount: number;
  priceCurrency: string;
  rating: number;
  ratingCount: number;
  totalCalls: number;
  successRate: number;
  owner?: {
    id: string;
    name?: string;
    walletAddress: string;
  };
}

const AgentCard: React.FC<{ agent: Agent }> = ({ agent }) => {
  const categoryLabels: Record<string, string> = {
    DEFI_TRADING: 'DeFi & Trading',
    SOCIAL_CONTENT: 'Social & Content',
    DEV_TOOLS: 'Dev Tools',
    GAMING: 'Gaming',
    ANALYTICS: 'Analytics',
    OTHER: 'Other',
  };

  const priceModelLabels: Record<string, string> = {
    MONTHLY_RENT: '/mo',
    ONE_TIME_LICENSE: ' once',
    PER_CALL: '/call',
  };

  return (
    <Link to={`/agents/${agent.id}`}>
      <Card hover className="h-full">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                {agent.avatar ? (
                  <img src={agent.avatar} alt={agent.name} className="w-full h-full rounded-xl object-cover" />
                ) : (
                  <Bot className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <h3 className="text-white font-semibold">{agent.name}</h3>
                <p className="text-gray-400 text-sm">{categoryLabels[agent.category] || agent.category}</p>
              </div>
            </div>
            <Badge variant={agent.status === 'ACTIVE' ? 'success' : 'warning'} size="sm">
              {agent.status}
            </Badge>
          </div>

          <p className="text-gray-300 text-sm mb-4 line-clamp-2">{agent.tagline}</p>

          <div className="flex flex-wrap gap-2 mb-4">
            {agent.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="px-2 py-1 bg-purple-500/10 text-purple-300 text-xs rounded">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-purple-500/20">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="text-white text-sm">{agent.rating.toFixed(1)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Zap className="w-4 h-4 text-blue-400" />
                <span className="text-gray-400 text-sm">{agent.successRate}%</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-white font-semibold">
                {agent.priceAmount} {agent.priceCurrency}
              </span>
              <span className="text-gray-400 text-sm">{priceModelLabels[agent.priceModel]}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

const Home: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priceModel, setPriceModel] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { data, loading } = useQuery(GET_AGENTS, {
    variables: {
      filter: {
        search: search || undefined,
        category: category || undefined,
        priceModel: priceModel || undefined,
        status: 'ACTIVE',
      },
      pagination: { skip: 0, take: 20 },
      sort: { field: 'createdAt', order: 'desc' },
    },
  });

  const agents = data?.agents?.items || [];
  const total = data?.agents?.total || 0;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          AI Agent <span className="text-purple-400">Marketplace</span>
        </h1>
        <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
          Discover, deploy, and monetize AI agents powered by blockchain technology.
          Join the decentralized AI economy.
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto flex items-center space-x-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search AI agents..."
            className="flex-1"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-lg border transition-colors ${
              showFilters
                ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                : 'bg-[#1a0a2e] border-purple-500/30 text-gray-400 hover:text-white'
            }`}
          >
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2 bg-[#1a0a2e] border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <select
              value={priceModel}
              onChange={(e) => setPriceModel(e.target.value)}
              className="px-4 py-2 bg-[#1a0a2e] border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              {PRICE_MODELS.map((pm) => (
                <option key={pm.value} value={pm.value}>
                  {pm.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{total}</p>
            <p className="text-gray-400 text-sm">Active Agents</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Zap className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">1.2M+</p>
            <p className="text-gray-400 text-sm">API Calls</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">4.8</p>
            <p className="text-gray-400 text-sm">Avg Rating</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Bot className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">99.9%</p>
            <p className="text-gray-400 text-sm">Uptime</p>
          </CardContent>
        </Card>
      </div>

      {/* Agents Grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          {search || category || priceModel ? 'Search Results' : 'Featured Agents'}
        </h2>
        <p className="text-gray-400">{total} agents found</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <AgentCardSkeleton key={i} />
          ))}
        </div>
      ) : agents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent: Agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Bot className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No agents found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;
