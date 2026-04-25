import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Task } from '../types/domain/task';

const STALE_MS = 15_000;
const REFETCH_MS = 60_000;

export interface NotificationCounts {
  overdue: number;
  dueToday: number;
  recent: number;
  total: number;
}

export interface NotificationFeed {
  overdue: Task[];
  dueToday: Task[];
  recent: Task[];
  counts: NotificationCounts;
}

export const NOTIFICATIONS_QUERY_KEY = ['notifications'] as const;

export function useNotifications(): UseQueryResult<NotificationFeed> {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY],
    queryFn: async () => {
      const res = await api.get<NotificationFeed>('/notifications');
      return res.data;
    },
    staleTime: STALE_MS,
    refetchInterval: REFETCH_MS,
  });
}
