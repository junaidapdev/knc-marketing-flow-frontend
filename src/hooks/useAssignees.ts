import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Assignee } from '../types/domain/assignee';

const STALE_MS = 5 * 60_000;

interface UseAssigneesOptions {
  includeInactive?: boolean;
}

export const ASSIGNEES_QUERY_KEY = ['assignees'] as const;

export function useAssignees(options: UseAssigneesOptions = {}): UseQueryResult<Assignee[]> {
  const { includeInactive = false } = options;
  return useQuery({
    queryKey: [...ASSIGNEES_QUERY_KEY, { includeInactive }],
    queryFn: async () => {
      const res = await api.get<Assignee[]>('/assignees', { params: { includeInactive } });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}
