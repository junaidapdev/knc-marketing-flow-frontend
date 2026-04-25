import { useMemo, type CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { SELECT_STYLE } from '../ui/Field';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SPACING } from '../../constants/design';
import {
  MARKETING_COL_COMMENTS,
  MARKETING_COL_ENGAGEMENT,
  MARKETING_COL_LIKES,
  MARKETING_COL_PLATFORM,
  MARKETING_COL_PLAYS,
  MARKETING_COL_POST,
  MARKETING_COL_POSTED,
  MARKETING_COL_SAVES,
  MARKETING_COL_SHARES,
  MARKETING_POSTS_EMPTY,
  MARKETING_POSTS_FILTER_ALL,
  MARKETING_POSTS_TITLE,
} from '../../constants/copy';
import {
  PLATFORM_CHART_COLORS,
  PLATFORM_LABELS,
  PLATFORM_OPTIONS,
} from '../../constants/marketing';
import type { PostSortKey } from '../../hooks/useSocialPosts';
import type { Platform, SocialPost } from '../../types/domain/social';

interface Props {
  posts: SocialPost[] | undefined;
  isLoading: boolean;
  platform: Platform | undefined;
  sortBy: PostSortKey;
  onPlatformChange: (p: Platform | undefined) => void;
  onSortChange: (s: PostSortKey) => void;
}

const CAPTION_MAX = 80;

const headerRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: SPACING.md,
  flexWrap: 'wrap',
  marginBottom: SPACING.md,
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.lg,
  letterSpacing: '0.04em',
  color: COLORS.text,
};

const filterLabelStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: SPACING.xs,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
};

const tableWrapStyle: CSSProperties = {
  width: '100%',
  overflowX: 'auto',
  border: `1px solid ${COLORS.border}`,
  borderRadius: RADIUS,
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
};

const thBase: CSSProperties = {
  position: 'sticky',
  top: 0,
  padding: `${SPACING.sm} ${SPACING.md}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  background: COLORS.surface,
  textAlign: 'left',
};

const thNumeric: CSSProperties = { ...thBase, textAlign: 'right' };

const sortBtnStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: 0,
  font: 'inherit',
  color: 'inherit',
  letterSpacing: 'inherit',
  textTransform: 'inherit',
  cursor: 'pointer',
};

const tdBase: CSSProperties = {
  padding: `${SPACING.sm} ${SPACING.md}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  verticalAlign: 'top',
};

const tdNumeric: CSSProperties = {
  ...tdBase,
  fontFamily: FONTS.mono,
  textAlign: 'right',
};

const platformDot: CSSProperties = {
  display: 'inline-block',
  width: 8,
  height: 8,
  borderRadius: '50%',
  marginRight: SPACING.xs,
  verticalAlign: 'middle',
};

const thumbStyle: CSSProperties = {
  width: 60,
  height: 60,
  objectFit: 'cover',
  borderRadius: 4,
  background: COLORS.surface,
  display: 'block',
  flexShrink: 0,
};

const thumbPlaceholder: CSSProperties = {
  ...thumbStyle,
  border: `1px solid ${COLORS.border}`,
};

const captionWrapStyle: CSSProperties = {
  display: 'flex',
  gap: SPACING.sm,
  alignItems: 'flex-start',
};

const captionTextStyle: CSSProperties = {
  display: 'block',
  maxWidth: 320,
  color: COLORS.text,
};

const linkStyle: CSSProperties = {
  color: COLORS.text,
  textDecoration: 'underline',
};

const dateCellStyle: CSSProperties = { ...tdBase, fontFamily: FONTS.mono };

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  padding: SPACING.lg,
  textAlign: 'center',
};

function truncate(s: string, n: number): string {
  if (s.length <= n) return s;
  return `${s.slice(0, n).trimEnd()}…`;
}

function fmt(n: number | null): string {
  if (n === null) return '—';
  return n.toLocaleString('en-US');
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return iso.slice(0, 10);
}

function engagementPct(post: SocialPost): string {
  const interactions =
    (post.likes ?? 0) + (post.comments ?? 0) + (post.shares ?? 0) + (post.saves ?? 0);
  const denom = post.plays ?? 0;
  if (denom <= 0) return '—';
  const pct = (interactions / denom) * 100;
  return `${pct.toFixed(1)}%`;
}

interface Column {
  key: PostSortKey;
  label: string;
}

const NUMERIC_COLUMNS: readonly Column[] = [
  { key: 'plays', label: MARKETING_COL_PLAYS },
  { key: 'likes', label: MARKETING_COL_LIKES },
  { key: 'comments', label: MARKETING_COL_COMMENTS },
  { key: 'shares', label: MARKETING_COL_SHARES },
  { key: 'saves', label: MARKETING_COL_SAVES },
];

function sortIndicator(active: boolean): string {
  return active ? ' ↓' : '';
}

export function TopPostsTable({
  posts,
  isLoading,
  platform,
  sortBy,
  onPlatformChange,
  onSortChange,
}: Props): JSX.Element {
  const rows = useMemo(() => posts ?? [], [posts]);
  // Instagram doesn't expose shares/saves in the scraper output; hide
  // those columns when the user has filtered to IG-only so the table
  // doesn't show columns full of em-dashes.
  const hideSharesSaves = platform === 'instagram';
  const visibleNumericCols = NUMERIC_COLUMNS.filter(
    (c) => !(hideSharesSaves && (c.key === 'shares' || c.key === 'saves')),
  );

  return (
    <Card>
      <div style={headerRowStyle}>
        <h2 style={titleStyle}>{MARKETING_POSTS_TITLE}</h2>
        <label style={filterLabelStyle}>
          <span>{MARKETING_COL_PLATFORM}</span>
          <select
            style={SELECT_STYLE}
            value={platform ?? ''}
            onChange={(e) => onPlatformChange((e.target.value as Platform) || undefined)}
            aria-label={MARKETING_COL_PLATFORM}
          >
            <option value="">{MARKETING_POSTS_FILTER_ALL}</option>
            {PLATFORM_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_LABELS[p]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!isLoading && rows.length === 0 ? (
        <div style={emptyStyle}>{MARKETING_POSTS_EMPTY}</div>
      ) : (
        <div style={tableWrapStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thBase}>{MARKETING_COL_PLATFORM}</th>
                <th style={thBase}>{MARKETING_COL_POST}</th>
                <th style={thBase}>{MARKETING_COL_POSTED}</th>
                {visibleNumericCols.map((col) => (
                  <th key={col.key} style={thNumeric}>
                    <button
                      type="button"
                      style={sortBtnStyle}
                      onClick={() => onSortChange(col.key)}
                      aria-pressed={sortBy === col.key}
                    >
                      {col.label}
                      {sortIndicator(sortBy === col.key)}
                    </button>
                  </th>
                ))}
                <th style={thNumeric}>{MARKETING_COL_ENGAGEMENT}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post, idx) => {
                const rowBg = idx % 2 === 0 ? COLORS.bg : COLORS.surface;
                return (
                  <tr key={post.id} style={{ background: rowBg }}>
                    <td style={tdBase}>
                      <span
                        style={{
                          ...platformDot,
                          background: PLATFORM_CHART_COLORS[post.platform],
                        }}
                        aria-hidden="true"
                      />
                      {PLATFORM_LABELS[post.platform]}
                    </td>
                    <td style={tdBase}>
                      <div style={captionWrapStyle}>
                        {post.thumbnailUrl ? (
                          <img src={post.thumbnailUrl} alt="" style={thumbStyle} loading="lazy" />
                        ) : (
                          <div style={thumbPlaceholder} aria-hidden="true" />
                        )}
                        <span style={captionTextStyle}>
                          {post.url ? (
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              style={linkStyle}
                            >
                              {truncate(post.caption ?? post.externalId, CAPTION_MAX)}
                            </a>
                          ) : (
                            truncate(post.caption ?? post.externalId, CAPTION_MAX)
                          )}
                        </span>
                      </div>
                    </td>
                    <td style={dateCellStyle}>{fmtDate(post.postedAt)}</td>
                    {visibleNumericCols.map((col) => (
                      <td key={col.key} style={tdNumeric}>
                        {fmt(post[col.key as keyof SocialPost] as number | null)}
                      </td>
                    ))}
                    <td style={tdNumeric}>{engagementPct(post)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
