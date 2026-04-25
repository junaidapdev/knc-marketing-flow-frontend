import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Platform, SocialPost } from '../types/domain/social';

const STALE_MS = 30_000;
const DEFAULT_LIMIT = 30;

export type PostSortKey = 'plays' | 'likes' | 'comments' | 'shares' | 'saves' | 'posted_at';

export const SOCIAL_POSTS_KEY = ['social-posts'] as const;

interface Options {
  platform?: Platform;
  sortBy?: PostSortKey;
  limit?: number;
}

export function useSocialPosts(options: Options = {}): UseQueryResult<SocialPost[]> {
  const params = {
    platform: options.platform,
    sortBy: options.sortBy ?? 'plays',
    limit: options.limit ?? DEFAULT_LIMIT,
  };
  return useQuery({
    queryKey: [...SOCIAL_POSTS_KEY, params],
    queryFn: async () => {
      const res = await api.get<SocialPost[]>('/social/posts', { params });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
