import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Brand } from '../types/domain/brand';

const STALE_MS = 5 * 60_000;

interface UseBrandsOptions {
  includeInactive?: boolean;
}

export const BRANDS_QUERY_KEY = ['brands'] as const;

export function useBrands(options: UseBrandsOptions = {}): UseQueryResult<Brand[]> {
  const { includeInactive = false } = options;
  return useQuery({
    queryKey: [...BRANDS_QUERY_KEY, { includeInactive }],
    queryFn: async () => {
      const res = await api.get<Brand[]>('/brands', { params: { includeInactive } });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
