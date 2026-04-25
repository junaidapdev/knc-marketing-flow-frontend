import type { CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BREADCRUMB_LABELS } from '../../constants/nav';
import { ROUTES } from '../../constants/routes';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';

const wrapStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  marginBottom: SPACING.md,
  display: 'flex',
  gap: SPACING.xs,
  alignItems: 'center',
};

const linkStyle: CSSProperties = {
  color: COLORS.textMuted,
  textDecoration: 'none',
};

const currentStyle: CSSProperties = {
  color: COLORS.text,
  fontWeight: 600,
};

const separatorStyle: CSSProperties = { color: COLORS.textMuted };

function labelFor(pathname: string): string | null {
  return BREADCRUMB_LABELS[pathname] ?? null;
}

/**
 * Very small breadcrumb that walks the URL prefix by prefix. Only shows
 * labels we know about (routes the app has declared). Good enough for V1.
 */
export function Breadcrumbs(): JSX.Element | null {
  const { pathname } = useLocation();
  if (pathname === ROUTES.HOME) return null;

  const segments = pathname.split('/').filter(Boolean);
  const crumbs: Array<{ label: string; path: string; isLast: boolean }> = [];

  crumbs.push({ label: 'Today', path: ROUTES.HOME, isLast: false });

  let acc = '';
  segments.forEach((segment, idx) => {
    acc += `/${segment}`;
    const label = labelFor(acc);
    if (label) {
      crumbs.push({ label, path: acc, isLast: idx === segments.length - 1 });
    }
  });

  if (crumbs.length <= 1) return null;

  return (
    <nav style={wrapStyle} aria-label="Breadcrumb">
      {crumbs.map((c, idx) => (
        <span
          key={c.path}
          style={{ display: 'inline-flex', gap: SPACING.xs, alignItems: 'center' }}
        >
          {c.isLast ? (
            <span style={currentStyle}>{c.label}</span>
          ) : (
            <Link to={c.path} style={linkStyle}>
              {c.label}
            </Link>
          )}
          {idx < crumbs.length - 1 ? <span style={separatorStyle}>/</span> : null}
        </span>
      ))}
    </nav>
  );
}
