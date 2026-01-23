import { atom } from 'jotai';

export interface Agent {
  id: string;
  name: string;
  tagline: string;
  description: string;
  avatar?: string;
  category: string;
  tags: string[];
  status: string;
  priceModel: string;
  priceAmount: number;
  priceCurrency: string;
  uptime: number;
  successRate: number;
  avgLatency: number;
  totalCalls: number;
  rating: number;
  ratingCount: number;
  network: string;
  ownerId: string;
  owner?: {
    id: string;
    name?: string;
    walletAddress: string;
  };
}

export interface AgentFilter {
  search?: string;
  category?: string;
  status?: string;
  priceModel?: string;
  minPrice?: number;
  maxPrice?: number;
  network?: string;
  minRating?: number;
}

export const agentsAtom = atom<Agent[]>([]);
export const agentsLoadingAtom = atom(false);
export const agentsTotalAtom = atom(0);
export const agentsFilterAtom = atom<AgentFilter>({});

export const selectedAgentAtom = atom<Agent | null>(null);
