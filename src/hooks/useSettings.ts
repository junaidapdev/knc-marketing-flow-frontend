import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface UserSettings {
  userId: string;
  claudeApiKeySet: boolean;
  updatedAt: string;
}

const STALE_MS = 60_000;

export const SETTINGS_QUERY_KEY = ['settings'] as const;

export function useSettings(): UseQueryResult<UserSettings> {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY],
    queryFn: async () => {
      const res = await api.get<UserSettings>('/settings');
      return res.data;
    },
    staleTime: STALE_MS,
  });
}

export interface UpdateSettingsInput {
  claudeApiKey?: string | null;
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateSettingsInput) => {
      const res = await api.patch<UserSettings>('/settings', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}
