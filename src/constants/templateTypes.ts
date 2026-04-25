import type { CalendarEntryType } from '../types/domain/calendarEntry';
import type { ShootMode, TemplateCadence } from '../types/domain/recurringTemplate';

export const TEMPLATE_CADENCE_OPTIONS: readonly TemplateCadence[] = [
  'daily',
  'weekly',
  'monthly',
  'custom',
];

export const TEMPLATE_CADENCE_LABELS: Readonly<Record<TemplateCadence, string>> = Object.freeze({
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  custom: 'Custom',
});

export const SHOOT_MODE_OPTIONS: readonly ShootMode[] = [
  'none',
  'shoot_daily',
  'shoot_weekly_post_daily',
];

export const SHOOT_MODE_LABELS: Readonly<Record<ShootMode, string>> = Object.freeze({
  none: 'None',
  shoot_daily: 'Shoot daily',
  shoot_weekly_post_daily: 'Shoot weekly, post daily',
});

/** Template content types (subset of CalendarEntryType allowed in templates). */
export const TEMPLATE_CONTENT_TYPES: readonly CalendarEntryType[] = [
  'snap_story',
  'snap_spotlight',
  'tiktok_video',
  'ig_video',
  'ig_story',
  'shoot',
  'engagement',
  'research',
];

export const DAYS_OF_WEEK: readonly { value: number; label: string }[] = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];
