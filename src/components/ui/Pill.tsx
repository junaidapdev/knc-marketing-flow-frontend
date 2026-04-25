import type { CSSProperties, ReactNode } from 'react';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';

export type PillTone = 'neutral' | 'success' | 'warning' | 'error' | 'accent';

interface PillProps {
  tone?: PillTone;
  children: ReactNode;
}

const base: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: `2px ${SPACING.sm}`,
  borderRadius: 999,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  border: '1px solid transparent',
};

const TONES: Readonly<Record<PillTone, CSSProperties>> = {
  neutral: { background: COLORS.surface, color: COLORS.textMuted, borderColor: COLORS.border },
  success: { background: '#E8F3EA', color: COLORS.success, borderColor: '#CDE6D1' },
  warning: { background: '#FCEBD6', color: COLORS.warning, borderColor: '#F2D3A8' },
  error: { background: '#FBE4E4', color: COLORS.error, borderColor: '#F1C1C1' },
  accent: { background: '#FFF4D6', color: '#7A5C00', borderColor: '#F2DDA0' },
};

export function Pill({ tone = 'neutral', children }: PillProps): JSX.Element {
  return <span style={{ ...base, ...TONES[tone] }}>{children}</span>;
}
