import type { OfferStatus, OfferType } from '../types/domain/offer';

export const OFFER_TYPE_OPTIONS: readonly OfferType[] = [
  'bundle',
  'threshold_coupon',
  'branch_deal',
  'single_product',
  'salary_week',
];

export const OFFER_STATUS_OPTIONS: readonly OfferStatus[] = ['planned', 'live', 'ended'];

export const OFFER_TYPE_LABELS: Readonly<Record<OfferType, string>> = Object.freeze({
  threshold_coupon: 'Threshold coupon',
  branch_deal: 'Branch deal',
  single_product: 'Single product',
  salary_week: 'Salary week',
  bundle: 'Bundle',
});

export const OFFER_STATUS_LABELS: Readonly<Record<OfferStatus, string>> = Object.freeze({
  planned: 'Planned',
  live: 'Live',
  ended: 'Ended',
});
