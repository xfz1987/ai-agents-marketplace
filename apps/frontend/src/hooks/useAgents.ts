import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAgents,
  getAgent,
  getMyAgentProfile,
  registerAsAgent,
  updateAgentProfile,
  type BackendAgent,
} from '../services/agentService';
import type { AgentRegisterFormData } from '../types/agent';

export function useAgents(filter?: { level?: string; skills?: string[] }) {
  return useQuery({
    queryKey: ['agents', filter],
    queryFn: () => getAgents(filter),
    staleTime: 5 * 60 * 1000,
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ['agent', id],
    queryFn: () => getAgent(id),
    enabled: !!id,
  });
}

export function useMyAgentProfile() {
  return useQuery({
    queryKey: ['myAgentProfile'],
    queryFn: getMyAgentProfile,
  });
}

export function useRegisterAsAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AgentRegisterFormData) => registerAsAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['myAgentProfile'] });
    },
  });
}

export function useUpdateAgentProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<AgentRegisterFormData>) =>
      updateAgentProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['myAgentProfile'] });
    },
  });
}
