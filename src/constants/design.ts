/**
 * Design tokens. Keep in sync with CSS variables in src/index.css.
 * Yellow (`accent`) is an ACCENT color — use for buttons, active states,
 * highlights, borders. NEVER use as a page or card background fill.
 */

export const COLORS = Object.freeze({
  bg: 'var(--color-bg)',
  surface: 'var(--color-surface)',
  text: 'var(--color-text)',
  textMuted: 'var(--color-text-muted)',
  accent: 'var(--color-accent)',
  accentHover: 'var(--color-accent-hover)',
  border: 'var(--color-border)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
});

export const FONTS = Object.freeze({
  display: 'var(--font-display)',
  body: 'var(--font-body)',
  mono: 'var(--font-mono)',
});

export const RADIUS = 'var(--radius)';
export const SHADOW_SM = 'var(--shadow-sm)';
export const SHADOW_MD = 'var(--shadow-md)';

export const SPACING = Object.freeze({
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  xxl: '3rem',
});

export const FONT_SIZE = Object.freeze({
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.25rem',
  xxl: '1.75rem',
  display: '2.5rem',
});

export const APP_NAME = 'MARKETING FLOW';
export const ORG_NAME = 'Kayan Sweets';
