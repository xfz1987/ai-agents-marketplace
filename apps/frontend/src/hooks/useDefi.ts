/**
 * DeFi 理财数据 Hook
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAaveProducts,
  getMyDeFiRecords,
  getMyDeFiStats,
  investInAave,
  redeemFromAave,
  type InvestInput,
  type RedeemInput,
} from '../services/defiService';

/**
 * 获取 Aave 产品列表
 */
export function useAaveProducts() {
  return useQuery({
    queryKey: ['aaveProducts'],
    queryFn: getAaveProducts,
    staleTime: 60 * 1000, // 1 分钟缓存
  });
}

/**
 * 获取我的理财记录
 */
export function useMyDeFiRecords(filter?: {
  status?: string;
  protocol?: string;
}) {
  return useQuery({
    queryKey: ['myDeFiRecords', filter],
    queryFn: () => getMyDeFiRecords(filter),
    staleTime: 30 * 1000,
  });
}

/**
 * 获取我的 DeFi 统计
 */
export function useMyDeFiStats() {
  return useQuery({
    queryKey: ['myDeFiStats'],
    queryFn: getMyDeFiStats,
    staleTime: 30 * 1000,
  });
}

/**
 * 投资理财
 */
export function useInvestInAave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: InvestInput) => investInAave(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDeFiRecords'] });
      queryClient.invalidateQueries({ queryKey: ['myDeFiStats'] });
    },
  });
}

/**
 * 赎回理财
 */
export function useRedeemFromAave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RedeemInput) => redeemFromAave(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDeFiRecords'] });
      queryClient.invalidateQueries({ queryKey: ['myDeFiStats'] });
    },
  });
}
