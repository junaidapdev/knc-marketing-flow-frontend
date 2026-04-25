import type { CSSProperties, ReactNode } from 'react';
import { Card } from './Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';

interface EmptyStateProps {
  title?: string;
  message: string;
  action?: ReactNode;
}

const wrapStyle: CSSProperties = {
  textAlign: 'center',
  padding: SPACING.lg,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.lg,
  letterSpacing: '0.04em',
  color: COLORS.text,
  marginBottom: SPACING.xs,
};

const messageStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  marginBottom: SPACING.md,
};

export function EmptyState({ title, message, action }: EmptyStateProps): JSX.Element {
  return (
    <Card>
      <div style={wrapStyle}>
        {title ? <div style={titleStyle}>{title}</div> : null}
        <div style={messageStyle}>{message}</div>
        {action ? <div>{action}</div> : null}
      </div>
    </Card>
  );
}
