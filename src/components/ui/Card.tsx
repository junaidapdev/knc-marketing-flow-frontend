import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { COLORS, RADIUS, SHADOW_SM, SPACING } from '../../constants/design';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const CARD_STYLE: CSSProperties = {
  background: COLORS.bg,
  border: `1px solid ${COLORS.border}`,
  borderRadius: RADIUS,
  boxShadow: SHADOW_SM,
  padding: SPACING.lg,
};

export function Card({ children, style, ...rest }: CardProps): JSX.Element {
  return (
    <div {...rest} style={{ ...CARD_STYLE, ...style }}>
      {children}
    </div>
  );
}
