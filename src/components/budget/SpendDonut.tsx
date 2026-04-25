import type { CSSProperties } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { BUDGET_DONUT_EMPTY, BUDGET_DONUT_TITLE, SAR_SUFFIX } from '../../constants/copy';
import { BUDGET_CATEGORY_COLORS, BUDGET_CATEGORY_LABELS } from '../../constants/budgetCategories';
import type { BudgetCategory, BudgetDashboard } from '../../types/domain/budget';

interface Props {
  dashboard: BudgetDashboard | undefined;
  isLoading: boolean;
}

const DONUT_HEIGHT = 220;
const INNER_RADIUS = 60;
const OUTER_RADIUS = 90;

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.sm,
};

const legendItemStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.sm,
  padding: `${SPACING.xs} 0`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const swatchStyle: CSSProperties = {
  width: 10,
  height: 10,
  borderRadius: 2,
  flexShrink: 0,
};

const amountStyle: CSSProperties = {
  marginLeft: 'auto',
  fontFamily: FONTS.mono,
  color: COLORS.text,
};

const labelStyle: CSSProperties = {
  color: COLORS.text,
};

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

function formatAmount(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function SpendDonut({ dashboard, isLoading }: Props): JSX.Element {
  if (isLoading || !dashboard) {
    return (
      <Card>
        <div style={titleStyle}>{BUDGET_DONUT_TITLE}</div>
        <span style={emptyStyle}>…</span>
      </Card>
    );
  }

  const entries = (Object.keys(dashboard.byCategory) as BudgetCategory[])
    .map((category) => ({
      category,
      value: dashboard.byCategory[category],
      label: BUDGET_CATEGORY_LABELS[category],
      color: BUDGET_CATEGORY_COLORS[category],
    }))
    .filter((e) => e.value > 0);

  if (entries.length === 0) {
    return (
      <Card>
        <div style={titleStyle}>{BUDGET_DONUT_TITLE}</div>
        <span style={emptyStyle}>{BUDGET_DONUT_EMPTY}</span>
      </Card>
    );
  }

  return (
    <Card>
      <div style={titleStyle}>{BUDGET_DONUT_TITLE}</div>
      <div style={{ height: DONUT_HEIGHT }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={entries}
              dataKey="value"
              nameKey="label"
              innerRadius={INNER_RADIUS}
              outerRadius={OUTER_RADIUS}
              paddingAngle={1}
              stroke={COLORS.bg}
            >
              {entries.map((e) => (
                <Cell key={e.category} fill={e.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${formatAmount(value)} ${SAR_SUFFIX}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', marginTop: SPACING.sm }}>
        {entries.map((e) => (
          <li key={e.category} style={legendItemStyle}>
            <span style={{ ...swatchStyle, background: e.color }} />
            <span style={labelStyle}>{e.label}</span>
            <span style={amountStyle}>
              {formatAmount(e.value)} {SAR_SUFFIX}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
