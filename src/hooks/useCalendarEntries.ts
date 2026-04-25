import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type {
  CalendarEntry,
  CalendarEntryStatus,
  CalendarEntryType,
} from '../types/domain/calendarEntry';

const STALE_MS = 30_000;

export const CALENDAR_ENTRIES_KEY = ['calendar-entries'] as const;

export interface CalendarEntryFilters {
  date?: string;
  brandId?: string;
  type?: CalendarEntryType;
  status?: CalendarEntryStatus;
}

export function useCalendarEntries(
  planId: string | undefined,
  filters: CalendarEntryFilters = {},
): UseQueryResult<CalendarEntry[]> {
  return useQuery({
    queryKey: [...CALENDAR_ENTRIES_KEY, planId, filters],
    queryFn: async () => {
      const res = await api.get<CalendarEntry[]>(`/plans/${planId}/entries`, {
        params: filters,
      });
      return res.data;
    },
    enabled: Boolean(planId),
    staleTime: STALE_MS,
  });
}

export interface CreateCalendarEntryInput {
  brandId: string;
  date: string;
  type: CalendarEntryType;
  title: string;
  platform?: string | null;
  script?: string | null;
  notes?: string | null;
  status?: CalendarEntryStatus;
}

export function useCreateCalendarEntry(planId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateCalendarEntryInput) => {
      const res = await api.post<CalendarEntry>(`/plans/${planId}/entries`, input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CALENDAR_ENTRIES_KEY });
    },
  });
}

export type UpdateCalendarEntryInput = Partial<CreateCalendarEntryInput>;

export function useUpdateCalendarEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: string; patch: UpdateCalendarEntryInput }) => {
      const res = await api.patch<CalendarEntry>(`/entries/${args.id}`, args.patch);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CALENDAR_ENTRIES_KEY });
    },
  });
}

export function useDeleteCalendarEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/entries/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CALENDAR_ENTRIES_KEY });
    },
  });
}
