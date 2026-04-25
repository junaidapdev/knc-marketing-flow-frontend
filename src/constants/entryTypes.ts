import type { CalendarEntryType } from '../types/domain/calendarEntry';

export interface EntryTypeVisual {
  label: string;
  bg: string;
  border: string;
  fg: string;
}

/**
 * Subtle tints only. Yellow is reserved for the app accent — never used
 * as a chip background. Tones come from a limited palette that reads
 * calmly at a glance even with many chips on a single day.
 */
export const ENTRY_TYPE_VISUALS: Readonly<Record<CalendarEntryType, EntryTypeVisual>> =
  Object.freeze({
    snap_story: { label: 'Snap Story', bg: '#FFF1EC', border: '#F5D2C2', fg: '#8A3E1C' },
    snap_spotlight: { label: 'Snap Spotlight', bg: '#FFE6DD', border: '#F0BDA8', fg: '#7A2F12' },
    tiktok_video: { label: 'TikTok', bg: '#F2F2F2', border: '#D9D9D9', fg: '#222222' },
    ig_video: { label: 'IG Reel', bg: '#F1EAFB', border: '#D7C3F0', fg: '#4B2B80' },
    ig_story: { label: 'IG Story', bg: '#F8EEFB', border: '#E4C6EC', fg: '#6A2A82' },
    shop_activity: { label: 'Shop Activity', bg: '#E9F4EC', border: '#C6E0CD', fg: '#255E33' },
    offer: { label: 'Offer', bg: '#FBE4E4', border: '#F1C1C1', fg: '#6E1F1F' },
    shoot: { label: 'Shoot', bg: '#E5F0FA', border: '#BFD8EC', fg: '#1F4B78' },
    engagement: { label: 'Engagement', bg: '#E6F4F1', border: '#BFE0D8', fg: '#1D5E53' },
    research: { label: 'Research', bg: '#ECEEF6', border: '#C7CDE2', fg: '#2A3469' },
  });

export const ENTRY_TYPE_OPTIONS: readonly CalendarEntryType[] = Object.freeze([
  'snap_story',
  'snap_spotlight',
  'tiktok_video',
  'ig_video',
  'ig_story',
  'shoot',
  'shop_activity',
  'offer',
  'engagement',
  'research',
]);
