/**
 * 自定义 Hooks 索引文件
 * 统一导出所有自定义 Hooks
 */

export { useCheckBalance } from './useCheckBalance';
export { useAuth } from './useAuth';
export { useTasks, useTask, useCreateTask } from './useTasks';
export {
  useAaveProducts,
  useMyDeFiRecords,
  useMyDeFiStats,
  useInvestInAave,
  useRedeemFromAave,
} from './useDefi';
export {
  useProposals,
  useProposal,
  useMyVotes,
  useCreateProposal,
  useVoteOnProposal,
} from './useGovernance';
export {
  useAgents,
  useAgent,
  useMyAgentProfile,
  useRegisterAsAgent,
  useUpdateAgentProfile,
} from './useAgents';
