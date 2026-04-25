import type { CSSProperties } from 'react';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from '../../constants/design';
import { MARKETING_SYNC_FAILED, MARKETING_SYNC_FAILED_BODY } from '../../constants/copy';
import { PLATFORM_LABELS } from '../../constants/marketing';
import type { SyncStatusSummary } from '../../types/domain/social';

interface Props {
  status: SyncStatusSummary | undefined;
}

const bannerStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.xs,
  background: COLORS.bg,
  border: `1px solid ${COLORS.error}`,
  borderRadius: RADIUS,
  padding: `${SPACING.sm} ${SPACING.md}`,
  marginBottom: SPACING.md,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  color: COLORS.error,
};

const bodyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
};

export function SyncStatusBanner({ status }: Props): JSX.Element | null {
  if (!status) return null;
  const failed = status.lastByPlatform.filter((p) => p.status === 'failed');
  if (failed.length === 0) return null;

  const platformList = failed.map((p) => PLATFORM_LABELS[p.platform]).join(', ');

  return (
    <div role="alert" style={bannerStyle}>
      <span style={titleStyle}>{MARKETING_SYNC_FAILED}</span>
      <span style={bodyStyle}>
        {MARKETING_SYNC_FAILED_BODY} ({platformList})
      </span>
    </div>
  );
}
