import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { TODAY_SECTION_BRAND_BALANCE } from '../../constants/copy';
import type { Brand } from '../../types/domain/brand';

interface Props {
  brands: Brand[];
  /** per-brand post counts for the current month (post/posted tasks) */
  postCountsByBrand: Record<string, number>;
}

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.sm,
};

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  padding: `${SPACING.sm} 0`,
  borderBottom: `1px solid ${COLORS.border}`,
};

const brandStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
};

const countStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.lg,
  color: COLORS.text,
};

/**
 * V1: Kayan Sweets is the active brand; FryBee will always show zero.
 * We still render the pattern so the scorecard is future-ready. Hidden
 * brands (e.g. Kayan Online) are filtered out entirely.
 */
export function BrandBalance({ brands, postCountsByBrand }: Props): JSX.Element {
  const visible = brands.filter((b) => !b.isHidden);
  return (
    <Card>
      <div style={titleStyle}>{TODAY_SECTION_BRAND_BALANCE}</div>
      {visible.map((brand) => (
        <div key={brand.id} style={rowStyle}>
          <span style={brandStyle}>{brand.name}</span>
          <span style={countStyle}>{postCountsByBrand[brand.id] ?? 0}</span>
        </div>
      ))}
    </Card>
  );
}
