import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Plan } from '../types/domain/plan';

const STALE_MS = 60_000;

export const PLANS_QUERY_KEY = ['plans'] as const;

export function usePlans(): UseQueryResult<Plan[]> {
  return useQuery({
    queryKey: [...PLANS_QUERY_KEY],
    queryFn: async () => {
      const res = await api.get<Plan[]>('/plans');
      return res.data;
    },
    staleTime: STALE_MS,
  });
}

/**
 * Find the plan covering a given calendar month/year from the cached
 * plan list — returns undefined until plans load, null when no plan
 * matches.
 */
export function usePlanForMonth(
  month: number,
  year: number,
): { data: Plan | null | undefined; isLoading: boolean } {
  const { data, isLoading } = usePlans();
  if (isLoading) return { data: undefined, isLoading: true };
  const match = (data ?? []).find((p) => p.month === month && p.year === year) ?? null;
  return { data: match, isLoading: false };
}
