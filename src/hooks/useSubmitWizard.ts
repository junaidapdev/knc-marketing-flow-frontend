import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { PLANS_QUERY_KEY } from './usePlans';

export interface WizardOfferInput {
  brandId: string;
  name: string;
  type: 'threshold_coupon' | 'branch_deal' | 'single_product' | 'salary_week' | 'bundle';
  branchIds: string[];
  startDate: string;
  endDate: string;
  productsText?: string | null;
  mechanicText?: string | null;
  budgetAmount?: number | null;
}

export interface WizardShopActivityInput {
  branchId: string;
  weekOf: string;
  type: 'sampling' | 'display_change' | 'tasting' | 'promotion_setup' | 'other';
  assigneeId?: string;
}

export interface WizardSubmitInput {
  month: number;
  year: number;
  budgetCeiling?: number | null;
  applyTemplateIds: string[];
  offers: WizardOfferInput[];
  shopActivities: WizardShopActivityInput[];
  status: 'draft' | 'published';
}

export interface WizardSubmitResponse {
  planId: string;
  entriesCreated: number;
  tasksCreated: number;
  offersCreated: number;
  shopActivitiesCreated: number;
  sharedShootsCreated: number;
}

export function useSubmitWizard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: WizardSubmitInput): Promise<WizardSubmitResponse> => {
      const res = await api.post<WizardSubmitResponse>('/plans/wizard', input);
      return res.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PLANS_QUERY_KEY });
    },
  });
}
