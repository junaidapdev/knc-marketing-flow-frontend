import type { CSSProperties, ReactNode } from 'react';
import { APP_NAME, COLORS, FONTS, FONT_SIZE, ORG_NAME, SPACING } from '../../constants/design';
import { LOGOUT_LABEL } from '../../constants/copy';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { NotificationBell } from '../notifications/NotificationBell';
import { Breadcrumbs } from './Breadcrumbs';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: ReactNode;
}

const rootStyle: CSSProperties = {
  display: 'flex',
  minHeight: '100vh',
  background: COLORS.bg,
  color: COLORS.text,
};

const columnStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle: CSSProperties = {
  borderBottom: `1px solid ${COLORS.border}`,
  padding: `${SPACING.md} ${SPACING.xl}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  background: COLORS.bg,
};

const wordmarkWrapStyle: CSSProperties = {
  display: 'inline-flex',
  flexDirection: 'column',
  gap: SPACING.xs,
};

const wordmarkStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xxl,
  letterSpacing: '0.04em',
  color: COLORS.text,
  lineHeight: 1,
};

const accentUnderlineStyle: CSSProperties = {
  height: 3,
  width: 48,
  background: COLORS.accent,
  borderRadius: 2,
};

const rightGroupStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: SPACING.md,
};

const orgStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

const mainStyle: CSSProperties = {
  flex: 1,
  padding: SPACING.xl,
  maxWidth: 1200,
  width: '100%',
  margin: '0 auto',
};

export function AppShell({ children }: AppShellProps): JSX.Element {
  const { user, signOut } = useAuth();

  const handleSignOut = (): void => {
    void signOut();
  };

  return (
    <div style={rootStyle}>
      <Sidebar />
      <div style={columnStyle}>
        <header style={headerStyle}>
          <div style={wordmarkWrapStyle}>
            <span style={wordmarkStyle}>{APP_NAME}</span>
            <span aria-hidden="true" style={accentUnderlineStyle} />
          </div>
          <div style={rightGroupStyle}>
            <span style={orgStyle}>{ORG_NAME}</span>
            {user ? <NotificationBell /> : null}
            {user ? (
              <Button variant="ghost" onClick={handleSignOut}>
                {LOGOUT_LABEL}
              </Button>
            ) : null}
          </div>
        </header>
        <main style={mainStyle}>
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </div>
  );
}
