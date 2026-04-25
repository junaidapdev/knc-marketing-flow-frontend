export type BudgetCategory =
  | 'general_marketing'
  | 'influencers'
  | 'in_shop_activities'
  | 'product_offers'
  | 'camera_production';

export interface BudgetDashboardComparison {
  total: number;
  deltaPercent: number;
}

export interface BudgetDashboard {
  totalSpent: number;
  byCategory: Record<BudgetCategory, number>;
  vsLastMonth: BudgetDashboardComparison | null;
  ceilingUsedPercent: number | null;
}
