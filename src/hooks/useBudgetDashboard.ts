import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { BudgetDashboard } from '../types/domain/budget';

const STALE_MS = 30_000;

export const BUDGET_DASHBOARD_QUERY_KEY = ['budget-dashboard'] as const;

export function useBudgetDashboard(planId: string | undefined): UseQueryResult<BudgetDashboard> {
  return useQuery({
    queryKey: [...BUDGET_DASHBOARD_QUERY_KEY, planId],
    queryFn: async () => {
      const res = await api.get<BudgetDashboard>('/budget-entries/dashboard', {
        params: { planId },
      });
      return res.data;
    },
    enabled: Boolean(planId),
    staleTime: STALE_MS,
  });
}
