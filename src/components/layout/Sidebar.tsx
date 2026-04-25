import type { CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';
import { PRIMARY_NAV } from '../../constants/nav';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';

const SIDEBAR_WIDTH = 240;

const asideStyle: CSSProperties = {
  width: SIDEBAR_WIDTH,
  minWidth: SIDEBAR_WIDTH,
  borderRight: `1px solid ${COLORS.border}`,
  background: COLORS.bg,
  padding: `${SPACING.lg} 0`,
  display: 'flex',
  flexDirection: 'column',
  gap: SPACING.xs,
};

const linkBase: CSSProperties = {
  display: 'block',
  padding: `${SPACING.sm} ${SPACING.xl}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
  borderLeft: '3px solid transparent',
  textDecoration: 'none',
};

const linkActive: CSSProperties = {
  color: COLORS.text,
  fontWeight: 600,
  borderLeftColor: COLORS.accent,
  background: COLORS.surface,
};

export function Sidebar(): JSX.Element {
  return (
    <aside style={asideStyle} aria-label="Primary navigation">
      <nav>
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({ ...linkBase, ...(isActive ? linkActive : {}) })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
