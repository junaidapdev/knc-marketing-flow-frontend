import type { CSSProperties } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { MARKETING_TREND_EMPTY, MARKETING_TREND_TITLE } from '../../constants/copy';
import {
  PLATFORM_CHART_COLORS,
  PLATFORM_LABELS,
  PLATFORM_OPTIONS,
  TREND_WINDOWS,
  type TrendWindow,
} from '../../constants/marketing';
import type { Platform, SocialSnapshot } from '../../types/domain/social';

interface Props {
  snapshots: SocialSnapshot[] | undefined;
  isLoading: boolean;
  window: TrendWindow;
  onWindowChange: (w: TrendWindow) => void;
}

interface ChartRow {
  date: string;
  tiktok: number | null;
  instagram: number | null;
  snapchat: number | null;
}

const titleRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: SPACING.md,
  flexWrap: 'wrap',
  gap: SPACING.sm,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.lg,
  letterSpacing: '0.04em',
  color: COLORS.text,
};

const segmentedStyle: CSSProperties = {
  display: 'inline-flex',
  border: `1px solid ${COLORS.border}`,
  borderRadius: 'var(--radius)',
  overflow: 'hidden',
};

const segmentBase: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  padding: `${SPACING.xs} ${SPACING.sm}`,
  background: 'transparent',
  color: COLORS.text,
  border: 'none',
  cursor: 'pointer',
  borderLeft: `1px solid ${COLORS.border}`,
};

function segmentStyle(active: boolean, isFirst: boolean): CSSProperties {
  return {
    ...segmentBase,
    color: active ? COLORS.accent : COLORS.textMuted,
    borderBottom: active ? `2px solid ${COLORS.accent}` : '2px solid transparent',
    fontWeight: active ? 600 : 400,
    borderLeft: isFirst ? 'none' : segmentBase.borderLeft,
  };
}

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  padding: SPACING.lg,
  textAlign: 'center',
};

const chartWrapStyle: CSSProperties = { width: '100%', height: 320 };

function dateKey(iso: string): string {
  return iso.slice(0, 10);
}

function buildRows(snapshots: SocialSnapshot[]): ChartRow[] {
  const byDate = new Map<string, ChartRow>();
  for (const s of snapshots) {
    const key = dateKey(s.capturedAt);
    let row = byDate.get(key);
    if (!row) {
      row = { date: key, tiktok: null, instagram: null, snapchat: null };
      byDate.set(key, row);
    }
    row[s.platform] = s.followers;
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function formatTick(d: string): string {
  // d is YYYY-MM-DD
  return d.slice(5); // MM-DD
}

export function FollowerTrendChart({
  snapshots,
  isLoading,
  window,
  onWindowChange,
}: Props): JSX.Element {
  const rows = snapshots ? buildRows(snapshots) : [];
  const isEmpty = !isLoading && rows.length === 0;

  return (
    <Card style={{ marginBottom: SPACING.lg }}>
      <div style={titleRowStyle}>
        <h2 style={titleStyle}>{MARKETING_TREND_TITLE}</h2>
        <div role="tablist" aria-label={MARKETING_TREND_TITLE} style={segmentedStyle}>
          {TREND_WINDOWS.map((w, i) => (
            <button
              key={w}
              type="button"
              role="tab"
              aria-selected={w === window}
              style={segmentStyle(w === window, i === 0)}
              onClick={() => onWindowChange(w)}
            >
              {w}d
            </button>
          ))}
        </div>
      </div>

      {isEmpty ? (
        <div style={emptyStyle}>{MARKETING_TREND_EMPTY}</div>
      ) : (
        <div style={chartWrapStyle}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={formatTick}
                stroke={COLORS.textMuted}
                fontSize={12}
                fontFamily="var(--font-mono)"
              />
              <YAxis
                stroke={COLORS.textMuted}
                fontSize={12}
                fontFamily="var(--font-mono)"
                width={64}
                tickFormatter={(v: number) => v.toLocaleString('en-US')}
              />
              <Tooltip
                contentStyle={{
                  background: COLORS.bg,
                  border: `1px solid ${COLORS.border}`,
                  fontFamily: FONTS.body,
                  fontSize: FONT_SIZE.xs,
                }}
                labelStyle={{ color: COLORS.textMuted }}
                formatter={(value: number, name: string) => [
                  value.toLocaleString('en-US'),
                  PLATFORM_LABELS[name as Platform] ?? name,
                ]}
              />
              <Legend
                wrapperStyle={{ fontFamily: FONTS.body, fontSize: FONT_SIZE.xs }}
                formatter={(name: string) => PLATFORM_LABELS[name as Platform] ?? name}
              />
              {PLATFORM_OPTIONS.map((p) => (
                <Line
                  key={p}
                  type="monotone"
                  dataKey={p}
                  stroke={PLATFORM_CHART_COLORS[p]}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
