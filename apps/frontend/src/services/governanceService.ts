/**
 * DAO 治理服务
 * 处理提案和投票相关的 API 请求
 */
import { authGraphqlRequest, graphqlRequest } from '../config/graphql';

// GraphQL Queries & Mutations
const GET_PROPOSALS = `
  query GetProposals($filter: ProposalFilterInput) {
    proposals(filter: $filter) {
      id
      title
      description
      status
      createdAt
      endsAt
      forVotes
      againstVotes
      totalVotes
      creator {
        id
        walletAddress
        username
        avatar
      }
    }
  }
`;

const GET_PROPOSAL = `
  query GetProposal($id: ID!) {
    proposal(id: $id) {
      id
      title
      description
      status
      createdAt
      endsAt
      forVotes
      againstVotes
      totalVotes
      creator {
        id
        walletAddress
        username
        avatar
      }
      votes {
        id
        support
        weight
        createdAt
        voter {
          id
          walletAddress
          username
        }
      }
    }
  }
`;

const GET_MY_VOTES = `
  query GetMyVotes {
    myVotes {
      id
      proposalId
      support
      weight
      createdAt
      proposal {
        id
        title
        status
      }
    }
  }
`;

const CREATE_PROPOSAL = `
  mutation CreateProposal($input: CreateProposalInput!) {
    createProposal(input: $input) {
      id
      title
      description
      status
      createdAt
      endsAt
    }
  }
`;

const VOTE_ON_PROPOSAL = `
  mutation VoteOnProposal($input: VoteInput!) {
    voteOnProposal(input: $input) {
      id
      support
      weight
      createdAt
    }
  }
`;

export interface Proposal {
  id: string;
  title: string;
  description: string;
  status: 'ACTIVE' | 'PASSED' | 'REJECTED' | 'EXECUTED';
  createdAt: string;
  endsAt: string;
  forVotes: number;
  againstVotes: number;
  totalVotes: number;
  creator: {
    id: string;
    walletAddress: string;
    username?: string;
    avatar?: string;
  };
  votes?: Vote[];
}

export interface Vote {
  id: string;
  proposalId?: string;
  support: boolean;
  weight: string;
  createdAt: string;
  voter?: {
    id: string;
    walletAddress: string;
    username?: string;
  };
  proposal?: {
    id: string;
    title: string;
    status: string;
  };
}

export interface CreateProposalInput {
  title: string;
  description: string;
  durationDays?: number;
}

export interface VoteInput {
  proposalId: string;
  support: boolean;
  weight?: string;
}

export interface ProposalFilter {
  status?: 'ACTIVE' | 'PASSED' | 'REJECTED' | 'EXECUTED';
  creatorId?: string;
}

/**
 * 获取提案列表
 */
export async function getProposals(
  filter?: ProposalFilter
): Promise<Proposal[]> {
  const data = await graphqlRequest<{ proposals: Proposal[] }>(GET_PROPOSALS, {
    filter,
  });
  return data.proposals;
}

/**
 * 获取单个提案详情
 */
export async function getProposal(id: string): Promise<Proposal> {
  const data = await graphqlRequest<{ proposal: Proposal }>(GET_PROPOSAL, {
    id,
  });
  return data.proposal;
}

/**
 * 获取我的投票记录
 */
export async function getMyVotes(): Promise<Vote[]> {
  const data = await authGraphqlRequest<{ myVotes: Vote[] }>(GET_MY_VOTES);
  return data.myVotes;
}

/**
 * 创建提案
 */
export async function createProposal(
  input: CreateProposalInput
): Promise<Proposal> {
  const data = await authGraphqlRequest<{ createProposal: Proposal }>(
    CREATE_PROPOSAL,
    { input }
  );
  return data.createProposal;
}

/**
 * 投票
 */
export async function voteOnProposal(input: VoteInput): Promise<Vote> {
  const data = await authGraphqlRequest<{ voteOnProposal: Vote }>(
    VOTE_ON_PROPOSAL,
    { input }
  );
  return data.voteOnProposal;
}
