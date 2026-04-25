export type WizardOfferType =
  | 'threshold_coupon'
  | 'branch_deal'
  | 'single_product'
  | 'salary_week'
  | 'bundle';

export type WizardActivityType =
  | 'sampling'
  | 'display_change'
  | 'tasting'
  | 'promotion_setup'
  | 'other';

export interface WizardOfferDraft {
  brandId: string;
  name: string;
  type: WizardOfferType;
  branchIds: string[];
  startDate: string;
  endDate: string;
}

export interface WizardShopActivityDraft {
  branchId: string;
  weekOf: string;
  type: WizardActivityType;
}

export interface WizardState {
  step: number; // 1-7
  month: number;
  year: number;
  budgetCeiling: number | null;
  applyTemplateIds: string[];
  /** Salary-week pseudo-offer; promoted into `offers` on submit. */
  salary: WizardOfferDraft | null;
  offers: WizardOfferDraft[];
  shopActivities: WizardShopActivityDraft[];
}

export const TOTAL_STEPS = 7;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function nextMonthOf(now: Date): { month: number; year: number } {
  const month = now.getUTCMonth() + 2; // 1-based + 1 forward
  if (month > 12) return { month: 1, year: now.getUTCFullYear() + 1 };
  return { month, year: now.getUTCFullYear() };
}

export function defaultWizardState(): WizardState {
  const { month, year } = nextMonthOf(new Date());
  return {
    step: 1,
    month,
    year,
    budgetCeiling: null,
    applyTemplateIds: [],
    salary: null,
    offers: [],
    shopActivities: [],
  };
}

/** Last day of month, 1-12 month input. */
export function lastDayOfMonth(year: number, month1: number): number {
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

export function isoDate(year: number, month1: number, day: number): string {
  return `${year}-${pad(month1)}-${pad(day)}`;
}

export function salaryWeekRange(year: number, month1: number): { start: string; end: string } {
  const last = lastDayOfMonth(year, month1);
  const startDay = Math.max(1, last - 6);
  return { start: isoDate(year, month1, startDay), end: isoDate(year, month1, last) };
}

/** Compute the (Sunday-start) weeks that touch the plan month. */
export interface WeekSlot {
  start: string; // Sunday (or first-of-month if Sunday is out of range)
  label: string; // e.g. "Apr 5 – Apr 11"
}

export function monthWeeks(year: number, month1: number): WeekSlot[] {
  const last = lastDayOfMonth(year, month1);
  const first = isoDate(year, month1, 1);
  const firstDate = new Date(`${first}T00:00:00Z`);
  const dow = firstDate.getUTCDay();
  // First week's Sunday (may be in the prior month); we clamp labels/weekOf
  // into the plan month below.
  const firstWeekSundayMs = Date.UTC(year, month1 - 1, 1) - dow * 86_400_000;

  const weeks: WeekSlot[] = [];
  const MS_PER_DAY = 86_400_000;
  const planLastMs = Date.UTC(year, month1 - 1, last);

  let cursor = firstWeekSundayMs;
  while (cursor <= planLastMs) {
    const sunday = new Date(cursor);
    const sat = new Date(cursor + 6 * MS_PER_DAY);
    const sundayIso = `${sunday.getUTCFullYear()}-${pad(sunday.getUTCMonth() + 1)}-${pad(sunday.getUTCDate())}`;
    const clampedStartIso =
      sunday.getUTCMonth() + 1 === month1 ? sundayIso : isoDate(year, month1, 1);
    const labelStart = new Date(`${clampedStartIso}T00:00:00Z`);
    weeks.push({
      start: clampedStartIso,
      label: `${labelStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${sat.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}`,
    });
    cursor += 7 * MS_PER_DAY;
  }
  return weeks;
}

export const MONTH_NAMES: readonly string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const OFFER_TYPES: readonly WizardOfferType[] = [
  'bundle',
  'threshold_coupon',
  'branch_deal',
  'single_product',
  'salary_week',
];

export const ACTIVITY_TYPES: readonly WizardActivityType[] = [
  'sampling',
  'display_change',
  'tasting',
  'promotion_setup',
  'other',
];
