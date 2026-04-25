import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { Pill } from '../ui/Pill';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  BUDGET_SUMMARY_CEILING,
  BUDGET_SUMMARY_CEILING_USED,
  BUDGET_SUMMARY_SPENT,
  BUDGET_SUMMARY_VS_LAST,
  SAR_SUFFIX,
} from '../../constants/copy';
import type { BudgetDashboard } from '../../types/domain/budget';
import type { Plan } from '../../types/domain/plan';

interface Props {
  plan: Plan;
  dashboard: BudgetDashboard | undefined;
}

const cardLabelStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.xs,
};

const bigAmountStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xxl,
  color: COLORS.text,
};

const suffixStyle: CSSProperties = {
  fontFamily: FONTS.body,
  color: COLORS.textMuted,
  marginLeft: SPACING.xs,
};

const barTrack: CSSProperties = {
  height: 6,
  width: '100%',
  background: COLORS.surface,
  borderRadius: 3,
  marginTop: SPACING.sm,
  overflow: 'hidden',
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: SPACING.md,
  marginBottom: SPACING.md,
};

function fmt(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function BudgetSummary({ plan, dashboard }: Props): JSX.Element {
  const spent = dashboard?.totalSpent ?? 0;
  const ceiling = plan.budgetCeiling;
  const ceilingPct = dashboard?.ceilingUsedPercent ?? null;
  const vs = dashboard?.vsLastMonth ?? null;
  const clamped = ceilingPct === null ? 0 : Math.max(0, Math.min(100, ceilingPct));

  return (
    <div style={gridStyle}>
      <Card>
        <div style={cardLabelStyle}>{BUDGET_SUMMARY_SPENT}</div>
        <span style={bigAmountStyle}>{fmt(spent)}</span>
        <span style={suffixStyle}>{SAR_SUFFIX}</span>
        {vs ? (
          <div style={{ marginTop: SPACING.sm }}>
            <Pill tone={vs.deltaPercent > 0 ? 'warning' : 'success'}>
              {vs.deltaPercent > 0 ? '+' : ''}
              {vs.deltaPercent.toFixed(0)}% {BUDGET_SUMMARY_VS_LAST}
            </Pill>
          </div>
        ) : null}
      </Card>

      <Card>
        <div style={cardLabelStyle}>{BUDGET_SUMMARY_CEILING}</div>
        <span style={bigAmountStyle}>{ceiling === null ? '—' : fmt(ceiling)}</span>
        {ceiling !== null ? <span style={suffixStyle}>{SAR_SUFFIX}</span> : null}
      </Card>

      <Card>
        <div style={cardLabelStyle}>{BUDGET_SUMMARY_CEILING_USED}</div>
        <span style={bigAmountStyle}>{ceilingPct === null ? '—' : `${clamped.toFixed(0)}%`}</span>
        {ceilingPct !== null ? (
          <div style={barTrack} aria-hidden="true">
            <div
              style={{
                height: '100%',
                width: `${clamped}%`,
                background: COLORS.accent,
              }}
            />
          </div>
        ) : null}
      </Card>
    </div>
  );
}
