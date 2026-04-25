import type { BudgetCategory } from '../types/domain/budget';

export const BUDGET_CATEGORY_OPTIONS: readonly BudgetCategory[] = [
  'general_marketing',
  'influencers',
  'in_shop_activities',
  'product_offers',
  'camera_production',
];

export const BUDGET_CATEGORY_LABELS: Readonly<Record<BudgetCategory, string>> = Object.freeze({
  general_marketing: 'General marketing',
  influencers: 'Influencers',
  in_shop_activities: 'In-shop activities',
  product_offers: 'Product offers',
  camera_production: 'Camera production',
});

/**
 * Subtle tints for the donut and legend. Intentionally non-yellow (app
 * accent stays reserved) and picked to read distinctly at thumbnail size.
 */
export const BUDGET_CATEGORY_COLORS: Readonly<Record<BudgetCategory, string>> = Object.freeze({
  general_marketing: '#4B5FAE',
  influencers: '#1D5E53',
  in_shop_activities: '#2E7D32',
  product_offers: '#9B3A3A',
  camera_production: '#8A5A2C',
});
