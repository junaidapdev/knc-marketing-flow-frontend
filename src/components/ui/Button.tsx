import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from '../../constants/design';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const base: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  padding: `${SPACING.sm} ${SPACING.md}`,
  borderRadius: RADIUS,
  borderStyle: 'solid',
  borderWidth: 1,
  cursor: 'pointer',
  transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
};

const STYLES: Readonly<Record<ButtonVariant, CSSProperties>> = {
  primary: {
    ...base,
    background: COLORS.bg,
    color: COLORS.accent,
    borderColor: COLORS.accent,
  },
  secondary: {
    ...base,
    background: COLORS.surface,
    color: COLORS.text,
    borderColor: COLORS.border,
  },
  ghost: {
    ...base,
    background: 'transparent',
    color: COLORS.text,
    borderColor: 'transparent',
  },
  destructive: {
    ...base,
    background: COLORS.bg,
    color: COLORS.error,
    borderColor: COLORS.error,
  },
};

export function Button({
  variant = 'primary',
  style,
  children,
  ...rest
}: ButtonProps): JSX.Element {
  return (
    <button type="button" {...rest} style={{ ...STYLES[variant], ...style }}>
      {children}
    </button>
  );
}
