import type { ShopActivityStatus, ShopActivityType } from '../types/domain/shopActivity';

export const ACTIVITY_TYPE_OPTIONS: readonly ShopActivityType[] = [
  'sampling',
  'display_change',
  'tasting',
  'promotion_setup',
  'other',
];

export const ACTIVITY_STATUS_OPTIONS: readonly ShopActivityStatus[] = [
  'planned',
  'in_progress',
  'completed',
];

export const ACTIVITY_TYPE_LABELS: Readonly<Record<ShopActivityType, string>> = Object.freeze({
  sampling: 'Sampling',
  display_change: 'Display change',
  tasting: 'Tasting',
  promotion_setup: 'Promotion setup',
  other: 'Other',
});

export const ACTIVITY_STATUS_LABELS: Readonly<Record<ShopActivityStatus, string>> = Object.freeze({
  planned: 'Planned',
  in_progress: 'In progress',
  completed: 'Completed',
});
