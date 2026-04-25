import type { BudgetCategory } from './budget';

export type LinkedEntityType = 'calendar_entry' | 'offer' | 'shop_activity';

export interface BudgetEntry {
  id: string;
  planId: string;
  category: BudgetCategory;
  amountSar: number;
  date: string;
  description: string | null;
  branchId: string | null;
  linkedEntityType: LinkedEntityType | null;
  linkedEntityId: string | null;
  receiptUrl: string | null;
  createdAt: string;
}
