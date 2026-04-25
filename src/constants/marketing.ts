import type { Platform } from '../types/domain/social';

export const PLATFORM_LABELS: Readonly<Record<Platform, string>> = Object.freeze({
  tiktok: 'TikTok',
  instagram: 'Instagram',
  snapchat: 'Snapchat',
});

/**
 * Brand-specific colors for the trend chart only. These are the
 * platforms' actual brand colors, not app-design tokens — that's why
 * Snap yellow is allowed here even though yellow is reserved as the
 * app's accent elsewhere.
 */
export const PLATFORM_CHART_COLORS: Readonly<Record<Platform, string>> = Object.freeze({
  tiktok: '#FF2D55',
  instagram: '#BC1888',
  snapchat: '#FFFC00',
});

export type TrendWindow = 30 | 60 | 90;

export const TREND_WINDOWS: readonly TrendWindow[] = [30, 60, 90];

export const PLATFORM_OPTIONS: readonly Platform[] = ['tiktok', 'instagram', 'snapchat'];
