import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import { BUDGET_DASHBOARD_QUERY_KEY } from './useBudgetDashboard';
import type { BudgetCategory } from '../types/domain/budget';
import type { BudgetEntry } from '../types/domain/budgetEntry';

const STALE_MS = 30_000;

export const BUDGET_ENTRIES_KEY = ['budget-entries'] as const;

export interface BudgetEntryFilters {
  planId?: string;
  category?: BudgetCategory;
  branchId?: string;
}

export function useBudgetEntries(filters: BudgetEntryFilters = {}): UseQueryResult<BudgetEntry[]> {
  return useQuery({
    queryKey: [...BUDGET_ENTRIES_KEY, filters],
    queryFn: async () => {
      const res = await api.get<BudgetEntry[]>('/budget-entries', { params: filters });
      return res.data;
    },
    enabled: Boolean(filters.planId),
    staleTime: STALE_MS,
  });
}

export interface CreateBudgetEntryInput {
  planId: string;
  category: BudgetCategory;
  amountSar: number;
  date: string;
  description?: string | null;
  branchId?: string | null;
  receiptUrl?: string | null;
}

export function useCreateBudgetEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateBudgetEntryInput) => {
      const res = await api.post<BudgetEntry>('/budget-entries', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: BUDGET_ENTRIES_KEY });
      void qc.invalidateQueries({ queryKey: BUDGET_DASHBOARD_QUERY_KEY });
    },
  });
}

export function useDeleteBudgetEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/budget-entries/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: BUDGET_ENTRIES_KEY });
      void qc.invalidateQueries({ queryKey: BUDGET_DASHBOARD_QUERY_KEY });
    },
  });
}
