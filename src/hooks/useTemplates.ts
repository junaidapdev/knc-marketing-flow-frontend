import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type {
  RecurringTemplate,
  ShootMode,
  TemplateCadence,
} from '../types/domain/recurringTemplate';
import type { CalendarEntryType } from '../types/domain/calendarEntry';

const STALE_MS = 5 * 60_000;

export const TEMPLATES_QUERY_KEY = ['templates'] as const;

export function useTemplates(): UseQueryResult<RecurringTemplate[]> {
  return useQuery({
    queryKey: [...TEMPLATES_QUERY_KEY],
    queryFn: async () => {
      const res = await api.get<RecurringTemplate[]>('/templates');
      return res.data;
    },
    staleTime: STALE_MS,
  });
}

export interface CreateTemplateInput {
  name: string;
  brandId: string;
  contentType: CalendarEntryType;
  cadence: TemplateCadence;
  daysOfWeek: number[] | null;
  defaultAssigneeId: string;
  shootMode: ShootMode;
  notes?: string | null;
  isActive?: boolean;
}

export type UpdateTemplateInput = Partial<CreateTemplateInput>;

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTemplateInput) => {
      const res = await api.post<RecurringTemplate>('/templates', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: string; patch: UpdateTemplateInput }) => {
      const res = await api.patch<RecurringTemplate>(`/templates/${args.id}`, args.patch);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/templates/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}
