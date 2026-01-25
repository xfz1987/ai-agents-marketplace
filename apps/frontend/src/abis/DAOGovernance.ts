/**
 * DAOGovernance 合约 ABI
 * DAO 治理合约，用于管理提案的创建、投票和执行
 */
export const DAO_GOVERNANCE_ABI = [
  // 创建提案
  {
    inputs: [
      {
        internalType: 'enum DAOGovernance.ProposalType',
        name: 'proposalType',
        type: 'uint8',
      },
      { internalType: 'string', name: 'description', type: 'string' },
      { internalType: 'bytes', name: 'callData', type: 'bytes' },
    ],
    name: 'createProposal',
    outputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 创建参数更新提案
  {
    inputs: [
      { internalType: 'string', name: 'description', type: 'string' },
      { internalType: 'bytes', name: 'callData', type: 'bytes' },
      { internalType: 'bool', name: 'isEmergency', type: 'bool' },
    ],
    name: 'createParameterProposal',
    outputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 投票
  {
    inputs: [
      { internalType: 'uint256', name: 'proposalId', type: 'uint256' },
      { internalType: 'bool', name: 'support', type: 'bool' },
    ],
    name: 'vote',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 执行提案
  {
    inputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    name: 'executeProposal',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 取消提案
  {
    inputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    name: 'cancelProposal',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 结算过期提案
  {
    inputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    name: 'settleProposal',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // 获取提案详情
  {
    inputs: [{ internalType: 'uint256', name: 'proposalId', type: 'uint256' }],
    name: 'getProposal',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'id', type: 'uint256' },
          { internalType: 'address', name: 'proposer', type: 'address' },
          {
            internalType: 'enum DAOGovernance.ProposalType',
            name: 'proposalType',
            type: 'uint8',
          },
          { internalType: 'string', name: 'description', type: 'string' },
          { internalType: 'bytes', name: 'callData', type: 'bytes' },
          { internalType: 'uint256', name: 'forVotes', type: 'uint256' },
          { internalType: 'uint256', name: 'againstVotes', type: 'uint256' },
          { internalType: 'uint256', name: 'startTime', type: 'uint256' },
          { internalType: 'uint256', name: 'endTime', type: 'uint256' },
          { internalType: 'uint256', name: 'executionTime', type: 'uint256' },
          {
            internalType: 'enum DAOGovernance.ProposalStatus',
            name: 'status',
            type: 'uint8',
          },
        ],
        internalType: 'struct DAOGovernance.Proposal',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  // 检查用户是否有投票资格
  {
    inputs: [{ internalType: 'address', name: 'voter', type: 'address' }],
    name: 'canVote',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取提案计数
  {
    inputs: [],
    name: 'proposalCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取投票持续时间
  {
    inputs: [],
    name: 'votingDuration',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取执行延迟
  {
    inputs: [],
    name: 'executionDelay',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取法定人数百分比
  {
    inputs: [],
    name: 'quorumPercentage',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // 获取提案最低 Token 要求
  {
    inputs: [],
    name: 'proposalThreshold',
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
        name: 'proposalId',
        type: 'uint256',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'proposer',
        type: 'address',
      },
      {
        indexed: false,
        internalType: 'enum DAOGovernance.ProposalType',
        name: 'proposalType',
        type: 'uint8',
      },
      {
        indexed: false,
        internalType: 'string',
        name: 'description',
        type: 'string',
      },
    ],
    name: 'ProposalCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'proposalId',
        type: 'uint256',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'voter',
        type: 'address',
      },
      { indexed: false, internalType: 'bool', name: 'support', type: 'bool' },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'weight',
        type: 'uint256',
      },
    ],
    name: 'VoteCast',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'proposalId',
        type: 'uint256',
      },
    ],
    name: 'ProposalExecuted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'uint256',
        name: 'proposalId',
        type: 'uint256',
      },
    ],
    name: 'ProposalCancelled',
    type: 'event',
  },
] as const;

/**
 * 提案类型枚举
 */
export enum ProposalType {
  ParameterChange = 0,
  DisputeResolution = 1,
  TreasurySpend = 2,
  Upgrade = 3,
}

/**
 * 提案状态枚举
 */
export enum ProposalStatus {
  Pending = 0,
  Active = 1,
  Defeated = 2,
  Succeeded = 3,
  Executed = 4,
  Cancelled = 5,
}
