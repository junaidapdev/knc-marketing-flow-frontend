import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { PAGE_NOT_FOUND_BODY, PAGE_NOT_FOUND_CTA, PAGE_NOT_FOUND_TITLE } from '../constants/errors';
import { ROUTES } from '../constants/routes';

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  marginBottom: SPACING.sm,
};

const bodyStyle: CSSProperties = {
  color: COLORS.textMuted,
  marginBottom: SPACING.lg,
};

const linkStyle: CSSProperties = {
  color: COLORS.accent,
  borderBottom: `1px solid ${COLORS.accent}`,
  paddingBottom: 2,
  fontWeight: 600,
};

export function NotFound(): JSX.Element {
  return (
    <AppShell>
      <Card>
        <h1 style={titleStyle}>{PAGE_NOT_FOUND_TITLE}</h1>
        <p style={bodyStyle}>{PAGE_NOT_FOUND_BODY}</p>
        <Link to={ROUTES.HOME} style={linkStyle}>
          {PAGE_NOT_FOUND_CTA}
        </Link>
      </Card>
    </AppShell>
  );
}
