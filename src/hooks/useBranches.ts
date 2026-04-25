import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Branch } from '../types/domain/branch';

const STALE_MS = 5 * 60_000;

interface UseBranchesOptions {
  brandId?: string;
  city?: string;
  includeInactive?: boolean;
}

export const BRANCHES_QUERY_KEY = ['branches'] as const;

export function useBranches(options: UseBranchesOptions = {}): UseQueryResult<Branch[]> {
  const { brandId, city, includeInactive = false } = options;
  return useQuery({
    queryKey: [...BRANCHES_QUERY_KEY, { brandId, city, includeInactive }],
    queryFn: async () => {
      const res = await api.get<Branch[]>('/branches', {
        params: { brandId, city, includeInactive },
      });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
