import type { CSSProperties, ReactNode } from 'react';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from '../../constants/design';

const fieldStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.xs,
  marginBottom: SPACING.md,
};

const labelStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  fontWeight: 600,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const errorStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.error,
};

interface FieldProps {
  label: string;
  children: ReactNode;
  error?: string;
}

export function Field({ label, children, error }: FieldProps): JSX.Element {
  return (
    <label style={fieldStyle}>
      <span style={labelStyle}>{label}</span>
      {children}
      {error ? <span style={errorStyle}>{error}</span> : null}
    </label>
  );
}

export const INPUT_STYLE: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.base,
  padding: `${SPACING.sm} ${SPACING.md}`,
  border: `1px solid ${COLORS.border}`,
  borderRadius: RADIUS,
  background: COLORS.bg,
  color: COLORS.text,
  outline: 'none',
};

export const TEXTAREA_STYLE: CSSProperties = {
  ...INPUT_STYLE,
  minHeight: 72,
  resize: 'vertical' as const,
};

export const SELECT_STYLE: CSSProperties = {
  ...INPUT_STYLE,
  paddingRight: SPACING.xl,
};
