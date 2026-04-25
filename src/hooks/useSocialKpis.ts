import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { PlatformKpi } from '../types/domain/social';

const STALE_MS = 30_000;

export const SOCIAL_KPIS_KEY = ['social-kpis'] as const;

export function useSocialKpis(): UseQueryResult<PlatformKpi[]> {
  return useQuery({
    queryKey: [...SOCIAL_KPIS_KEY],
    queryFn: async () => {
      const res = await api.get<PlatformKpi[]>('/social/kpis');
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
