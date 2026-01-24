/**
 * DeFi 理财服务
 * 处理 Aave 理财相关的 API 请求
 */
import { authGraphqlRequest, graphqlRequest } from '../config/graphql';

// GraphQL Queries & Mutations
const GET_AAVE_PRODUCTS = `
  query GetAaveProducts {
    aaveProducts {
      id
      name
      token
      supplyApy
      borrowApy
      totalLiquidity
      availableLiquidity
      utilizationRate
    }
  }
`;

const GET_MY_DEFI_RECORDS = `
  query GetMyDeFiRecords($filter: DeFiFilterInput) {
    myDeFiRecords(filter: $filter) {
      id
      taskId
      protocol
      amount
      apy
      startDate
      endDate
      interestEarned
      status
      investTxHash
      redeemTxHash
    }
  }
`;

const GET_MY_DEFI_STATS = `
  query GetMyDeFiStats {
    myDeFiStats {
      totalInvested
      totalEarned
      activePositions
      averageApy
    }
  }
`;

const INVEST_IN_AAVE = `
  mutation InvestInAave($input: InvestInput!) {
    investInAave(input: $input) {
      id
      protocol
      amount
      apy
      startDate
      status
      investTxHash
    }
  }
`;

const REDEEM_FROM_AAVE = `
  mutation RedeemFromAave($input: RedeemInput!) {
    redeemFromAave(input: $input) {
      id
      status
      endDate
      interestEarned
      redeemTxHash
    }
  }
`;

export interface AaveProduct {
  id: string;
  name: string;
  token: string;
  supplyApy: number;
  borrowApy: number;
  totalLiquidity: string;
  availableLiquidity: string;
  utilizationRate: number;
}

export interface DeFiRecord {
  id: string;
  taskId?: string;
  protocol: string;
  amount: string;
  apy: number;
  startDate: string;
  endDate?: string;
  interestEarned?: string;
  status: 'ACTIVE' | 'REDEEMED';
  investTxHash?: string;
  redeemTxHash?: string;
}

export interface DeFiStats {
  totalInvested: string;
  totalEarned: string;
  activePositions: number;
  averageApy: number;
}

export interface InvestInput {
  amount: string;
  token: string;
  taskId?: string;
  investTxHash?: string;
}

export interface RedeemInput {
  recordId: string;
  redeemTxHash?: string;
}

/**
 * 获取 Aave 理财产品列表
 */
export async function getAaveProducts(): Promise<AaveProduct[]> {
  const data = await graphqlRequest<{ aaveProducts: AaveProduct[] }>(
    GET_AAVE_PRODUCTS
  );
  return data.aaveProducts;
}

/**
 * 获取我的理财记录
 */
export async function getMyDeFiRecords(filter?: {
  status?: string;
  protocol?: string;
}): Promise<DeFiRecord[]> {
  const data = await authGraphqlRequest<{ myDeFiRecords: DeFiRecord[] }>(
    GET_MY_DEFI_RECORDS,
    { filter }
  );
  return data.myDeFiRecords;
}

/**
 * 获取我的 DeFi 统计数据
 */
export async function getMyDeFiStats(): Promise<DeFiStats> {
  const data = await authGraphqlRequest<{ myDeFiStats: DeFiStats }>(
    GET_MY_DEFI_STATS
  );
  return data.myDeFiStats;
}

/**
 * 投资理财
 */
export async function investInAave(input: InvestInput): Promise<DeFiRecord> {
  const data = await authGraphqlRequest<{ investInAave: DeFiRecord }>(
    INVEST_IN_AAVE,
    { input }
  );
  return data.investInAave;
}

/**
 * 赎回理财
 */
export async function redeemFromAave(input: RedeemInput): Promise<DeFiRecord> {
  const data = await authGraphqlRequest<{ redeemFromAave: DeFiRecord }>(
    REDEEM_FROM_AAVE,
    { input }
  );
  return data.redeemFromAave;
}
