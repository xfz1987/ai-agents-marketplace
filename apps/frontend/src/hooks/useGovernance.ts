/**
 * DAO 治理数据 Hook
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProposals,
  getProposal,
  getMyVotes,
  createProposal,
  voteOnProposal,
  type ProposalFilter,
  type CreateProposalInput,
  type VoteInput,
} from '../services/governanceService';

/**
 * 获取提案列表
 */
export function useProposals(filter?: ProposalFilter) {
  return useQuery({
    queryKey: ['proposals', filter],
    queryFn: () => getProposals(filter),
    staleTime: 60 * 1000,
  });
}

/**
 * 获取单个提案
 */
export function useProposal(id: string) {
  return useQuery({
    queryKey: ['proposal', id],
    queryFn: () => getProposal(id),
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

/**
 * 获取我的投票记录
 */
export function useMyVotes() {
  return useQuery({
    queryKey: ['myVotes'],
    queryFn: getMyVotes,
    staleTime: 30 * 1000,
  });
}

/**
 * 创建提案
 */
export function useCreateProposal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProposalInput) => createProposal(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
    },
  });
}

/**
 * 投票
 */
export function useVoteOnProposal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: VoteInput) => voteOnProposal(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      queryClient.invalidateQueries({
        queryKey: ['proposal', variables.proposalId],
      });
      queryClient.invalidateQueries({ queryKey: ['myVotes'] });
    },
  });
}
