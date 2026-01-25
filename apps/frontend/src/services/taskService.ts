/**
 * 任务服务
 * 处理任务相关的 API 请求
 */
import { authGraphqlRequest, graphqlRequest } from '../config/graphql';
import type { Task, TaskStatus, CreateTaskFormData } from '../types/task';

/**
 * 将 ETH 字符串转换为 wei (BigInt)
 * 例如: "10" -> 10000000000000000000n, "0.0001" -> 100000000000000n
 */
function parseEthToWei(ethString: string): bigint {
  try {
    const [whole, decimal = ''] = ethString.split('.');
    const decimals = decimal.padEnd(18, '0').slice(0, 18);
    const weiString = whole + decimals;
    return BigInt(weiString);
  } catch {
    return 0n;
  }
}

// GraphQL Queries & Mutations
const GET_TASKS = `
  query GetTasks($filter: TaskFilterInput) {
    tasks(filter: $filter) {
      id
      title
      description
      budget
      token
      status
      difficulty
      tags
      creatorId
      creator {
        id
        walletAddress
        username
        avatar
      }
      assigneeId
      txHash
      deadline
      createdAt
      updatedAt
    }
  }
`;

const GET_TASK = `
  query GetTask($id: ID!) {
    task(id: $id) {
      id
      title
      description
      budget
      token
      status
      difficulty
      tags
      creatorId
      creator {
        id
        walletAddress
        username
        avatar
      }
      assigneeId
      txHash
      deadline
      createdAt
      updatedAt
    }
  }
`;

const CREATE_TASK = `
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      id
      title
      description
      budget
      token
      status
      difficulty
      tags
      creatorId
      creator {
        id
        walletAddress
        username
        avatar
      }
      assigneeId
      txHash
      deadline
      createdAt
      updatedAt
    }
  }
`;

export interface TaskFilter {
  status?: TaskStatus;
  difficulties?: string[];
  tags?: string[];
  creatorId?: string;
  assigneeId?: string;
}

export interface BackendTask {
  id: string;
  title: string;
  description: string;
  budget: string;
  token: string;
  status: string;
  difficulty: string;
  tags: string[];
  creatorId: string;
  creator: {
    id: string;
    walletAddress: string;
    username?: string;
    avatar?: string;
  };
  assigneeId?: string;
  txHash?: string;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 将后端任务数据转换为前端格式
 */
function transformTask(backendTask: BackendTask): Task {
  const statusMap: Record<string, Task['status']> = {
    OPEN: 'open',
    ASSIGNED: 'assigned',
    SUBMITTED: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  };

  const priorityMap: Record<string, Task['priority']> = {
    BEGINNER: 'low',
    INTERMEDIATE: 'medium',
    ADVANCED: 'high',
    EXPERT: 'urgent',
  };

  return {
    id: backendTask.id,
    title: backendTask.title,
    description: backendTask.description,
    status: statusMap[backendTask.status] || 'open',
    priority: priorityMap[backendTask.difficulty] || 'medium',
    reward: parseEthToWei(backendTask.budget),
    publisher: (backendTask.creator?.walletAddress || '0x0') as `0x${string}`,
    assignee: backendTask.assigneeId as `0x${string}` | undefined,
    createdAt: Math.floor(new Date(backendTask.createdAt).getTime() / 1000),
    deadline: backendTask.deadline
      ? Math.floor(new Date(backendTask.deadline).getTime() / 1000)
      : Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
    tags: backendTask.tags,
    creator: {
      username: backendTask.creator?.username || 'Unknown',
      avatar: backendTask.creator?.avatar,
      rating: 4.5, // TODO: Get from backend
    },
    applicantCount: 0, // TODO: Get from backend
  };
}

/**
 * 获取任务列表
 */
export async function getTasks(filter?: TaskFilter): Promise<Task[]> {
  const data = await graphqlRequest<{ tasks: BackendTask[] }>(GET_TASKS, {
    filter,
  });
  return data.tasks.map(transformTask);
}

/**
 * 获取单个任务
 */
export async function getTask(id: string): Promise<Task> {
  const data = await graphqlRequest<{ task: BackendTask }>(GET_TASK, { id });
  return transformTask(data.task);
}

/**
 * 创建任务（需要认证）
 */
export async function createTask(formData: CreateTaskFormData): Promise<Task> {
  const difficultyMap: Record<string, string> = {
    basic: 'BEGINNER',
    intermediate: 'INTERMEDIATE',
    advanced: 'ADVANCED',
    expert: 'EXPERT',
  };

  const input = {
    title: formData.title,
    description: formData.description,
    budget: formData.budget,
    token: formData.token,
    difficulty: difficultyMap[formData.complexity] || 'INTERMEDIATE',
    tags: formData.skills,
    deadline: formData.deadline
      ? new Date(formData.deadline).toISOString()
      : undefined,
  };

  const data = await authGraphqlRequest<{ createTask: BackendTask }>(
    CREATE_TASK,
    { input }
  );
  return transformTask(data.createTask);
}
