import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Offer, OfferStatus, OfferType } from '../types/domain/offer';

const STALE_MS = 30_000;

export const OFFERS_QUERY_KEY = ['offers'] as const;

export interface OfferFilters {
  planId?: string;
  brandId?: string;
  status?: OfferStatus;
}

export function useOffers(filters: OfferFilters = {}): UseQueryResult<Offer[]> {
  return useQuery({
    queryKey: [...OFFERS_QUERY_KEY, filters],
    queryFn: async () => {
      const res = await api.get<Offer[]>('/offers', { params: filters });
      return res.data;
    },
    staleTime: STALE_MS,
  });
}

export interface CreateOfferInput {
  planId: string;
  brandId: string;
  name: string;
  type: OfferType;
  branchIds: string[];
  startDate: string;
  endDate: string;
  productsText?: string | null;
  mechanicText?: string | null;
  budgetAmount?: number | null;
  assigneeId?: string;
  status?: OfferStatus;
}

export function useCreateOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateOfferInput) => {
      const res = await api.post<Offer>('/offers', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: OFFERS_QUERY_KEY });
    },
  });
}

export type UpdateOfferInput = Partial<Omit<CreateOfferInput, 'planId'>>;

export function useUpdateOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: string; patch: UpdateOfferInput }) => {
      const res = await api.patch<Offer>(`/offers/${args.id}`, args.patch);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: OFFERS_QUERY_KEY });
    },
  });
}

export function useDeleteOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/offers/${id}`);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: OFFERS_QUERY_KEY });
    },
  });
}
