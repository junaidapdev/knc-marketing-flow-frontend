const MS_PER_DAY = 86_400_000;
const DAYS_IN_WEEK = 7;
const PAD = 2;

export function pad(n: number): string {
  return String(n).padStart(PAD, '0');
}

export function iso(year: number, monthIdx0: number, day: number): string {
  const d = new Date(Date.UTC(year, monthIdx0, day));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function todayIsoUtc(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const base = Date.UTC(y, m - 1, d) + days * MS_PER_DAY;
  const shifted = new Date(base);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

export function dayOfWeekUtc(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function startOfWeekIso(iso: string): string {
  return addDaysIso(iso, -dayOfWeekUtc(iso));
}

export function lastDayOfMonth(year: number, month1: number): number {
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

/** 6-row × 7-day grid covering the whole month, Sunday-start. */
export function monthGridDates(year: number, month1: number): string[] {
  const firstIso = iso(year, month1 - 1, 1);
  const start = startOfWeekIso(firstIso);
  const cells: string[] = [];
  const TOTAL_CELLS = DAYS_IN_WEEK * 6;
  for (let i = 0; i < TOTAL_CELLS; i++) {
    cells.push(addDaysIso(start, i));
  }
  return cells;
}

export function weekGridDates(anchorIso: string): string[] {
  const start = startOfWeekIso(anchorIso);
  return Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDaysIso(start, i));
}

export function monthLabel(year: number, month1: number): string {
  const d = new Date(Date.UTC(year, month1 - 1, 1));
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function dayNumber(iso: string): number {
  return Number(iso.slice(-PAD));
}

export function monthOf(iso: string): number {
  return Number(iso.split('-')[1]);
}

export function yearOf(iso: string): number {
  return Number(iso.split('-')[0]);
}

export const WEEKDAY_LABELS: readonly string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
