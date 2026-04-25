import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Platform, SocialSnapshot } from '../types/domain/social';

const STALE_MS = 30_000;

export const SOCIAL_SNAPSHOTS_KEY = ['social-snapshots'] as const;

interface Options {
  platform?: Platform;
  days: number;
}

export function useSocialSnapshots(options: Options): UseQueryResult<SocialSnapshot[]> {
  return useQuery({
    queryKey: [...SOCIAL_SNAPSHOTS_KEY, options],
    queryFn: async () => {
      const res = await api.get<SocialSnapshot[]>('/social/snapshots', {
        params: options,
      });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
