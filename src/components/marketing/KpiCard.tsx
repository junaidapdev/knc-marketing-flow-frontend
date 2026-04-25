import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  MARKETING_KPI_DELTA_30D,
  MARKETING_KPI_DELTA_7D,
  MARKETING_KPI_FOLLOWERS,
  MARKETING_KPI_NO_DATA,
} from '../../constants/copy';
import { PLATFORM_CHART_COLORS, PLATFORM_LABELS } from '../../constants/marketing';
import type { Platform, PlatformKpi } from '../../types/domain/social';

interface Props {
  kpi: PlatformKpi;
}

const KPI_FONT_SIZE = '2.75rem';

const titleRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.sm,
  marginBottom: SPACING.sm,
};

const platformDot: CSSProperties = {
  width: 10,
  height: 10,
  borderRadius: '50%',
  flexShrink: 0,
};

const platformNameStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.lg,
  letterSpacing: '0.04em',
};

const labelStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  marginBottom: SPACING.xs,
};

const followersStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: KPI_FONT_SIZE,
  letterSpacing: '0.01em',
  color: COLORS.text,
  lineHeight: 1.05,
};

const deltaRowStyle: CSSProperties = {
  display: 'flex',
  gap: SPACING.lg,
  marginTop: SPACING.md,
};

const deltaCellStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const deltaValueStyle = (color: string): CSSProperties => ({
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.sm,
  color,
});

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

function formatNumber(n: number | null): string {
  if (n === null) return '—';
  return n.toLocaleString('en-US');
}

function deltaColor(delta: number | null): string {
  if (delta === null) return COLORS.textMuted;
  if (delta > 0) return COLORS.success;
  if (delta < 0) return COLORS.error;
  return COLORS.textMuted;
}

function formatDelta(delta: number | null): string {
  if (delta === null) return '—';
  if (delta === 0) return '0';
  const arrow = delta > 0 ? '↑' : '↓';
  return `${arrow} ${Math.abs(delta).toLocaleString('en-US')}`;
}

export function KpiCard({ kpi }: Props): JSX.Element {
  const platform: Platform = kpi.platform;
  const color = PLATFORM_CHART_COLORS[platform];
  const isEmpty = kpi.followers === null;

  return (
    <Card>
      <div style={titleRowStyle}>
        <span style={{ ...platformDot, background: color }} aria-hidden="true" />
        <span style={platformNameStyle}>{PLATFORM_LABELS[platform]}</span>
      </div>

      {isEmpty ? (
        <span style={emptyStyle}>{MARKETING_KPI_NO_DATA}</span>
      ) : (
        <>
          <div style={labelStyle}>{MARKETING_KPI_FOLLOWERS}</div>
          <div style={followersStyle}>{formatNumber(kpi.followers)}</div>
          <div style={deltaRowStyle}>
            <div style={deltaCellStyle}>
              <span style={labelStyle}>{MARKETING_KPI_DELTA_7D}</span>
              <span style={deltaValueStyle(deltaColor(kpi.delta7d))}>
                {formatDelta(kpi.delta7d)}
              </span>
            </div>
            <div style={deltaCellStyle}>
              <span style={labelStyle}>{MARKETING_KPI_DELTA_30D}</span>
              <span style={deltaValueStyle(deltaColor(kpi.delta30d))}>
                {formatDelta(kpi.delta30d)}
              </span>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
