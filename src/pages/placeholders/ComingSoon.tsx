import type { CSSProperties } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { Card } from '../../components/ui/Card';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { PAGE_COMING_SOON } from '../../constants/copy';

interface Props {
  title: string;
  blurb?: string;
}

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.03em',
  marginBottom: SPACING.xs,
};

const subtitleStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

export function ComingSoon({ title, blurb }: Props): JSX.Element {
  return (
    <AppShell>
      <h1 style={titleStyle}>{title}</h1>
      <Card>
        <p style={subtitleStyle}>{blurb ?? PAGE_COMING_SOON}</p>
      </Card>
    </AppShell>
  );
}
