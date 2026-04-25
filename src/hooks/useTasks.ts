import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Task, TaskStatus } from '../types/domain/task';

const FRESH_MS = 30_000;

export interface TaskFilters {
  assigneeId?: string;
  dueDate?: string;
  status?: TaskStatus;
  planId?: string;
}

export const TASKS_QUERY_KEY = ['tasks'] as const;

export function useTasks(filters: TaskFilters = {}): UseQueryResult<Task[]> {
  return useQuery({
    queryKey: [...TASKS_QUERY_KEY, filters],
    queryFn: async () => {
      const res = await api.get<Task[]>('/tasks', { params: filters });
      return res.data;
    },
    staleTime: FRESH_MS,
  });
}

/** GET /tasks/today → Record<assigneeId, Task[]> */
export function useTasksToday(): UseQueryResult<Record<string, Task[]>> {
  return useQuery({
    queryKey: [...TASKS_QUERY_KEY, 'today'],
    queryFn: async () => {
      const res = await api.get<Record<string, Task[]>>('/tasks/today');
      return res.data;
    },
    staleTime: FRESH_MS,
  });
}
