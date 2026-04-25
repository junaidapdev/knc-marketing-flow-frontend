import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type {
  ShopActivity,
  ShopActivityStatus,
  ShopActivityType,
} from '../types/domain/shopActivity';

const STALE_MS = 30_000;

export const SHOP_ACTIVITIES_KEY = ['shop-activities'] as const;

export interface ShopActivityFilters {
  planId?: string;
  branchId?: string;
  status?: ShopActivityStatus;
}

export function useShopActivities(
  filters: ShopActivityFilters = {},
): UseQueryResult<ShopActivity[]> {
  return useQuery({
    queryKey: [...SHOP_ACTIVITIES_KEY, filters],
    queryFn: async () => {
      const res = await api.get<ShopActivity[]>('/shop-activities', { params: filters });
      return res.data;
    },
    enabled: Boolean(filters.planId),
    staleTime: STALE_MS,
  });
}

export interface CreateShopActivityInput {
  planId: string;
  branchId: string;
  weekOf: string;
  type: ShopActivityType;
  assigneeId?: string;
  notes?: string | null;
}

export function useCreateShopActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateShopActivityInput) => {
      const res = await api.post<ShopActivity>('/shop-activities', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SHOP_ACTIVITIES_KEY });
    },
  });
}

export type UpdateShopActivityInput = {
  type?: ShopActivityType;
  status?: ShopActivityStatus;
  notes?: string | null;
  photoUrl?: string | null;
};

export function useUpdateShopActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: string; patch: UpdateShopActivityInput }) => {
      const res = await api.patch<ShopActivity>(`/shop-activities/${args.id}`, args.patch);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SHOP_ACTIVITIES_KEY });
    },
  });
}

export function useDeleteShopActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/shop-activities/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: SHOP_ACTIVITIES_KEY });
    },
  });
}

export interface PhotoUploadUrls {
  uploadUrl: string;
  path: string;
  publicUrl: string;
}

export function useRequestPhotoUploadUrl() {
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post<PhotoUploadUrls>(`/shop-activities/${id}/photo-upload-url`);
      return res.data;
    },
  });
}

/**
 * PUTs the given file to the Supabase signed upload URL. The signed URL
 * handles its own auth — we deliberately use `fetch` so the axios
 * interceptor's Bearer header isn't attached.
 */
export async function uploadFileToSignedUrl(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }
}
