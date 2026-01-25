/**
 * Agent 服务
 * 处理智能体相关的 API 请求
 */
import { authGraphqlRequest, graphqlRequest } from '../config/graphql';
import type { AgentRegisterFormData } from '../types/agent';

// GraphQL Queries & Mutations
const GET_AGENTS = `
  query GetAgents($level: AgentLevel, $skills: [String!]) {
    agents(level: $level, skills: $skills) {
      id
      userId
      displayName
      bio
      skills
      level
      rating
      completedCount
      rating
      completedCount
      portfolio
      serviceUrl
      user {
        id
        walletAddress
        username
        avatar
      }
    }
  }
`;

const GET_AGENT = `
  query GetAgent($id: ID!) {
    agent(id: $id) {
      id
      userId
      displayName
      bio
      skills
      level
      rating
      completedCount
      rating
      completedCount
      portfolio
      serviceUrl
      user {
        id
        walletAddress
        username
        avatar
      }
    }
  }
`;

const GET_MY_AGENT_PROFILE = `
  query GetMyAgentProfile {
    myAgentProfile {
      id
      userId
      displayName
      bio
      skills
      level
      rating
      completedCount
      portfolio
    }
  }
`;

const REGISTER_AS_AGENT = `
  mutation RegisterAsAgent($input: CreateAgentInput!) {
    registerAsAgent(input: $input) {
      id
      userId
      displayName
      bio
      skills
      level
      rating
      completedCount
      portfolio
    }
  }
`;

const UPDATE_AGENT_PROFILE = `
  mutation UpdateAgentProfile($id: ID!, $input: UpdateAgentInput!) {
    updateAgentProfile(id: $id, input: $input) {
      id
      displayName
      bio
      skills
      portfolio
    }
  }
`;

const GET_MATCHING_AGENTS = `
  query GetMatchingAgents($skills: [String!]!, $difficulty: String, $limit: Int) {
    matchingAgents(skills: $skills, difficulty: $difficulty, limit: $limit) {
      id
      userId
      displayName
      bio
      skills
      level
      rating
      completedCount
      portfolio
      matchScore
      matchedSkills
      user {
        id
        walletAddress
        username
        avatar
      }
    }
  }
`;

export interface BackendAgent {
  id: string;
  userId: string;
  displayName?: string;
  bio?: string;
  skills: string[];
  level: string;
  rating: number;
  completedCount: number;
  portfolio?: string;
  serviceUrl?: string;
  user?: {
    id: string;
    walletAddress: string;
    username?: string;
    avatar?: string;
  };
}

/**
 * 获取 Agent 列表
 */
export async function getAgents(filter?: {
  level?: string;
  skills?: string[];
}): Promise<BackendAgent[]> {
  const data = await graphqlRequest<{ agents: BackendAgent[] }>(
    GET_AGENTS,
    filter
  );
  return data.agents;
}

/**
 * 获取单个 Agent
 */
export async function getAgent(id: string): Promise<BackendAgent> {
  const data = await graphqlRequest<{ agent: BackendAgent }>(GET_AGENT, { id });
  return data.agent;
}

/**
 * 获取当前用户的 Agent 档案列表
 */
export async function getMyAgentProfile(): Promise<BackendAgent[]> {
  try {
    const data = await authGraphqlRequest<{
      myAgentProfile: BackendAgent[];
    }>(GET_MY_AGENT_PROFILE);
    return data.myAgentProfile || [];
  } catch {
    return [];
  }
}

/**
 * 发布为 Agent
 */
export async function registerAsAgent(
  formData: AgentRegisterFormData
): Promise<BackendAgent> {
  const levelMap: Record<string, string> = {
    starter: 'JUNIOR',
    professional: 'SENIOR',
    expert: 'EXPERT',
  };

  const input = {
    displayName: formData.displayName,
    bio: formData.bio,
    skills: formData.skills,
    level: levelMap[formData.level] || 'JUNIOR',
    portfolio: formData.portfolio,
    serviceUrl: formData.serviceUrl,
    chainAgentId: formData.chainAgentId,
  };

  const data = await authGraphqlRequest<{ registerAsAgent: BackendAgent }>(
    REGISTER_AS_AGENT,
    { input }
  );
  return data.registerAsAgent;
}

/**
 * 更新 Agent 档案
 * 注意：后端 UpdateAgentInput 不支持更新 level 字段
 */
export async function updateAgentProfile(
  id: string,
  formData: Partial<AgentRegisterFormData>
): Promise<BackendAgent> {
  const input: Record<string, unknown> = {};
  if (formData.displayName !== undefined)
    input.displayName = formData.displayName;
  if (formData.bio !== undefined) input.bio = formData.bio;
  if (formData.skills !== undefined) input.skills = formData.skills;
  if (formData.portfolio !== undefined) input.portfolio = formData.portfolio;
  if (formData.serviceUrl !== undefined) input.serviceUrl = formData.serviceUrl;

  const data = await authGraphqlRequest<{ updateAgentProfile: BackendAgent }>(
    UPDATE_AGENT_PROFILE,
    { id, input }
  );
  return data.updateAgentProfile;
}

/**
 * 匹配的 Agent，包含匹配分数和匹配的技能
 */
export interface MatchedAgent extends BackendAgent {
  matchScore: number;
  matchedSkills: string[];
}

/**
 * 根据技能获取匹配的 Agent 列表
 */
export async function getMatchingAgents(
  skills: string[],
  difficulty?: string,
  limit?: number
): Promise<MatchedAgent[]> {
  const data = await graphqlRequest<{ matchingAgents: MatchedAgent[] }>(
    GET_MATCHING_AGENTS,
    { skills, difficulty, limit }
  );
  return data.matchingAgents;
}
