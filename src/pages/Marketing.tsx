import { useState, type CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { KpiStrip } from '../components/marketing/KpiStrip';
import { FollowerTrendChart } from '../components/marketing/FollowerTrendChart';
import { TopPostsTable } from '../components/marketing/TopPostsTable';
import { RefreshButton } from '../components/marketing/RefreshButton';
import { SyncStatusBanner } from '../components/marketing/SyncStatusBanner';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import {
  MARKETING_LAST_SYNCED,
  MARKETING_LAST_SYNCED_NEVER,
  MARKETING_TITLE,
} from '../constants/copy';
import type { TrendWindow } from '../constants/marketing';
import { useSocialKpis } from '../hooks/useSocialKpis';
import { useSocialSnapshots } from '../hooks/useSocialSnapshots';
import { useSocialPosts, type PostSortKey } from '../hooks/useSocialPosts';
import { useSocialSyncStatus } from '../hooks/useSocialSync';
import type { Platform } from '../types/domain/social';

const headerRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: SPACING.md,
  flexWrap: 'wrap',
  marginBottom: SPACING.md,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
};

const metaStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.md,
  flexWrap: 'wrap',
};

const lastSyncedStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
};

function formatLastSynced(iso: string | null): string {
  if (!iso) return MARKETING_LAST_SYNCED_NEVER;
  const d = new Date(iso);
  return `${MARKETING_LAST_SYNCED}: ${d.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })}`;
}

export default function MarketingPage(): JSX.Element {
  const [trendWindow, setTrendWindow] = useState<TrendWindow>(30);
  const [postsPlatform, setPostsPlatform] = useState<Platform | undefined>(undefined);
  const [sortBy, setSortBy] = useState<PostSortKey>('plays');

  const kpisQuery = useSocialKpis();
  const snapshotsQuery = useSocialSnapshots({ days: trendWindow });
  const postsQuery = useSocialPosts({ platform: postsPlatform, sortBy });
  const statusQuery = useSocialSyncStatus();

  return (
    <AppShell>
      <div style={headerRowStyle}>
        <h1 style={titleStyle}>{MARKETING_TITLE}</h1>
        <div style={metaStyle}>
          <span style={lastSyncedStyle}>
            {formatLastSynced(statusQuery.data?.lastSync ?? null)}
          </span>
          <RefreshButton />
        </div>
      </div>

      <SyncStatusBanner status={statusQuery.data} />

      <KpiStrip kpis={kpisQuery.data} isLoading={kpisQuery.isLoading} />

      <FollowerTrendChart
        snapshots={snapshotsQuery.data}
        isLoading={snapshotsQuery.isLoading}
        window={trendWindow}
        onWindowChange={setTrendWindow}
      />

      <TopPostsTable
        posts={postsQuery.data}
        isLoading={postsQuery.isLoading}
        platform={postsPlatform}
        sortBy={sortBy}
        onPlatformChange={setPostsPlatform}
        onSortChange={setSortBy}
      />
    </AppShell>
  );
}
