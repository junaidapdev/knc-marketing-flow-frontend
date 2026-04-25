import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { SyncStatusSummary } from '../types/domain/social';
import { SOCIAL_KPIS_KEY } from './useSocialKpis';
import { SOCIAL_POSTS_KEY } from './useSocialPosts';
import { SOCIAL_SNAPSHOTS_KEY } from './useSocialSnapshots';

const STATUS_STALE_MS = 15_000;
const STATUS_REFETCH_MS = 60_000;

export const SOCIAL_SYNC_STATUS_KEY = ['social-sync-status'] as const;

export function useSocialSyncStatus(): UseQueryResult<SyncStatusSummary> {
  return useQuery({
    queryKey: [...SOCIAL_SYNC_STATUS_KEY],
    queryFn: async () => {
      const res = await api.get<SyncStatusSummary>('/social/sync-status');
      return res.data;
    },
    staleTime: STATUS_STALE_MS,
    refetchInterval: STATUS_REFETCH_MS,
  });
}

export interface SyncSummary {
  successCount: number;
  failedCount: number;
  totalPostsUpserted: number;
}

export function useTriggerSocialRefresh() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<SyncSummary> => {
      const res = await api.post<SyncSummary>('/social/refresh');
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SOCIAL_KPIS_KEY });
      void qc.invalidateQueries({ queryKey: SOCIAL_SNAPSHOTS_KEY });
      void qc.invalidateQueries({ queryKey: SOCIAL_POSTS_KEY });
      void qc.invalidateQueries({ queryKey: SOCIAL_SYNC_STATUS_KEY });
    },
  });
}
