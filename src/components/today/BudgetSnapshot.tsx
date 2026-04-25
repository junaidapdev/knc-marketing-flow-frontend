import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { SAR_SUFFIX, TODAY_SECTION_BUDGET } from '../../constants/copy';
import type { BudgetDashboard } from '../../types/domain/budget';

interface Props {
  dashboard: BudgetDashboard | undefined;
  isLoading: boolean;
}

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.sm,
};

const totalStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  letterSpacing: '0.02em',
  color: COLORS.text,
};

const amountStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xxl,
  color: COLORS.text,
};

const hintStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  marginTop: SPACING.xs,
};

const barTrackStyle: CSSProperties = {
  height: 6,
  width: '100%',
  background: COLORS.surface,
  borderRadius: 3,
  marginTop: SPACING.sm,
  overflow: 'hidden',
};

function formatAmount(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function BudgetSnapshot({ dashboard, isLoading }: Props): JSX.Element {
  const ceilingPercent = dashboard?.ceilingUsedPercent ?? null;
  const clamped = ceilingPercent === null ? 0 : Math.max(0, Math.min(100, ceilingPercent));
  const barStyle: CSSProperties = {
    height: '100%',
    width: `${clamped}%`,
    background: COLORS.accent,
  };

  return (
    <Card>
      <div style={titleStyle}>{TODAY_SECTION_BUDGET}</div>
      {isLoading || !dashboard ? (
        <div style={{ ...totalStyle, color: COLORS.textMuted }}>—</div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: SPACING.sm }}>
          <span style={amountStyle}>{formatAmount(dashboard.totalSpent)}</span>
          <span style={{ fontFamily: FONTS.body, color: COLORS.textMuted }}>{SAR_SUFFIX}</span>
        </div>
      )}
      {dashboard && ceilingPercent !== null ? (
        <>
          <div style={barTrackStyle} aria-hidden="true">
            <div style={barStyle} />
          </div>
          <div style={hintStyle}>{clamped.toFixed(0)}% of monthly ceiling</div>
        </>
      ) : null}
    </Card>
  );
}
