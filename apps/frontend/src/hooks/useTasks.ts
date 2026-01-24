/**
 * 任务数据 Hook
 * 使用 TanStack Query 管理任务数据获取和缓存
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getTasks,
  getTask,
  createTask,
  type TaskFilter,
} from '../services/taskService';
import type { CreateTaskFormData } from '../types/task';
import { useTaskStore } from '../stores';
import { useEffect } from 'react';

/**
 * 获取任务列表
 */
export function useTasks(filter?: TaskFilter) {
  const { setTasks } = useTaskStore();

  const query = useQuery({
    queryKey: ['tasks', filter],
    queryFn: () => getTasks(filter),
    staleTime: 5 * 60 * 1000, // 5 分钟缓存
    retry: 2,
  });

  // 同步到 store
  useEffect(() => {
    if (query.data) {
      setTasks(query.data);
    }
  }, [query.data, setTasks]);

  return query;
}

/**
 * 获取单个任务
 */
export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => getTask(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * 创建任务
 */
export function useCreateTask() {
  const queryClient = useQueryClient();
  const { addTask } = useTaskStore();

  return useMutation({
    mutationFn: (data: CreateTaskFormData) => createTask(data),
    onSuccess: (newTask) => {
      // 更新缓存
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      // 同步到 store
      addTask(newTask);
    },
  });
}
