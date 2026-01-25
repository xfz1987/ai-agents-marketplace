/**
 * TaskEscrow 合约 ABI
 * 任务托管合约，用于管理任务的创建、接单、完成和资金结算
 */
export const TASK_ESCROW_ABI = [
  // 创建任务 (ETH)
  {
    inputs: [
      { internalType: 'string', name: 'metadataURI', type: 'string' },
      { internalType: 'uint256', name: 'deadline', type: 'uint256' },
    ],
    name: 'createTask',
    outputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function',
  },
  // 创建任务 (ERC20)
  {
    inputs: [
      {
        internalType: 'enum TaskEscrow.PaymentType',
        name: 'paymentType',
        type: 'uint8',
      },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
      { internalType: 'string', name: 'metadataURI', type: 'string' },
      { internalType: 'uint256', name: 'deadline', type: 'uint256' },
    ],
    name: 'createTaskWithToken',
    outputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 接受任务
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'acceptTask',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 完成任务
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'completeTask',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 取消任务
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'cancelTask',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 争议任务
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'disputeTask',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 解决争议
  {
    inputs: [
      { internalType: 'uint256', name: 'taskId', type: 'uint256' },
      { internalType: 'bool', name: 'releaseToAgent', type: 'bool' },
    ],
    name: 'resolveDispute',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 结算过期任务
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'settleExpiredTask',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 获取任务信息
  {
    inputs: [{ internalType: 'uint256', name: 'taskId', type: 'uint256' }],
    name: 'getTask',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'id', type: 'uint256' },
          { internalType: 'address', name: 'publisher', type: 'address' },
          { internalType: 'address', name: 'agent', type: 'address' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          {
            internalType: 'enum TaskEscrow.PaymentType',
            name: 'paymentType',
            type: 'uint8',
          },
          { internalType: 'string', name: 'metadataURI', type: 'string' },
          {
            internalType: 'enum TaskEscrow.TaskStatus',
            name: 'status',
            type: 'uint8',
          },
          { internalType: 'uint256', name: 'deadline', type: 'uint256' },
          { internalType: 'uint256', name: 'createdAt', type: 'uint256' },
          { internalType: 'uint256', name: 'completedAt', type: 'uint256' },
        ],
        internalType: 'struct TaskEscrow.Task',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取任务计数
  {
    inputs: [],
    name: 'taskCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取佣金费率
  {
    inputs: [],
    name: 'commissionRate',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // Events
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'publisher',
        type: 'address',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'amount',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'enum TaskEscrow.PaymentType',
        name: 'paymentType',
        type: 'uint8',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'deadline',
        type: 'uint256',
      },
    ],
    name: 'TaskCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'agent',
        type: 'address',
      },
    ],
    name: 'TaskAccepted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'agentPayout',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'commission',
        type: 'uint256',
      },
    ],
    name: 'TaskCompleted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
    ],
    name: 'TaskCancelled',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
    ],
    name: 'TaskDisputed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'taskId',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'bool',
        name: 'releasedToAgent',
        type: 'bool',
      },
    ],
    name: 'DisputeResolved',
    type: 'event',
  },
] as const;

/**
 * 任务状态枚举
 */
export enum TaskStatus {
  Open = 0,
  InProgress = 1,
  Completed = 2,
  Disputed = 3,
  Cancelled = 4,
}

/**
 * 支付类型枚举
 */
export enum PaymentType {
  ETH = 0,
  USDT = 1,
  USDC = 2,
}
