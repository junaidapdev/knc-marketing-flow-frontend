import type { CSSProperties } from 'react';
import { KpiCard } from './KpiCard';
import { Card } from '../ui/Card';
import { SPACING, FONTS, FONT_SIZE, COLORS } from '../../constants/design';
import { PLATFORM_OPTIONS } from '../../constants/marketing';
import type { PlatformKpi } from '../../types/domain/social';

interface Props {
  kpis: PlatformKpi[] | undefined;
  isLoading: boolean;
}

const stripStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: SPACING.md,
  marginBottom: SPACING.lg,
};

const skeletonStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

export function KpiStrip({ kpis, isLoading }: Props): JSX.Element {
  if (isLoading || !kpis) {
    return (
      <div style={stripStyle}>
        {PLATFORM_OPTIONS.map((p) => (
          <Card key={p}>
            <span style={skeletonStyle}>…</span>
          </Card>
        ))}
      </div>
    );
  }

  // Order cards in a stable platform order regardless of API order.
  const byPlatform = new Map(kpis.map((k) => [k.platform, k]));

  return (
    <div style={stripStyle}>
      {PLATFORM_OPTIONS.map((platform) => {
        const kpi = byPlatform.get(platform) ?? {
          platform,
          followers: null,
          capturedAt: null,
          delta7d: null,
          delta30d: null,
        };
        return <KpiCard key={platform} kpi={kpi} />;
      })}
    </div>
  );
}
