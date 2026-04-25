import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Pill, type PillTone } from '../ui/Pill';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOW_MD, SPACING } from '../../constants/design';
import {
  NOTIFICATIONS_EMPTY,
  NOTIFICATIONS_SECTION_OVERDUE,
  NOTIFICATIONS_SECTION_RECENT,
  NOTIFICATIONS_SECTION_TODAY,
} from '../../constants/copy';
import { ROUTES } from '../../constants/routes';
import type { NotificationFeed } from '../../hooks/useNotifications';
import type { Task } from '../../types/domain/task';

interface Props {
  feed: NotificationFeed | undefined;
  onClose: () => void;
}

const DROPDOWN_WIDTH = 360;
const DROPDOWN_MAX_HEIGHT = 520;

const panelStyle: CSSProperties = {
  position: 'absolute',
  top: 'calc(100% + 8px)',
  right: 0,
  width: DROPDOWN_WIDTH,
  maxHeight: DROPDOWN_MAX_HEIGHT,
  overflowY: 'auto',
  background: COLORS.bg,
  border: `1px solid ${COLORS.border}`,
  borderRadius: RADIUS,
  boxShadow: SHADOW_MD,
  padding: SPACING.sm,
  zIndex: 40,
};

const sectionHeaderStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  padding: `${SPACING.sm} ${SPACING.sm} ${SPACING.xs}`,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.sm,
  padding: `${SPACING.sm} ${SPACING.sm}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  textDecoration: 'none',
  color: COLORS.text,
};

const stepStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  minWidth: 56,
};

const dueStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  marginLeft: 'auto',
};

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  padding: SPACING.lg,
  textAlign: 'center',
};

/**
 * Task → best-effort destination. For V1 we always land on `/calendar`
 * since that's the canonical place to see the parent entry. Offer /
 * activity tasks stay on calendar too until the detail pages grow
 * deep-links in a later chunk.
 */
function hrefFor(_task: Task): string {
  return ROUTES.CALENDAR;
}

interface SectionProps {
  title: string;
  tasks: Task[];
  tone: PillTone;
  onNavigate: () => void;
}

function Section({ title, tasks, tone, onNavigate }: SectionProps): JSX.Element | null {
  if (tasks.length === 0) return null;
  return (
    <div>
      <div style={sectionHeaderStyle}>
        <span>{title}</span>
        <Pill tone={tone}>{String(tasks.length)}</Pill>
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {tasks.map((task) => (
          <li key={task.id}>
            <Link to={hrefFor(task)} style={rowStyle} onClick={onNavigate}>
              <span style={stepStyle}>{task.step}</span>
              <span style={{ flex: 1 }}>{task.status.replace('_', ' ')}</span>
              <span style={dueStyle}>{task.dueDate}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NotificationDropdown({ feed, onClose }: Props): JSX.Element {
  const counts = feed?.counts;
  const totalAll = (counts?.overdue ?? 0) + (counts?.dueToday ?? 0) + (counts?.recent ?? 0);

  return (
    <div role="menu" aria-label="Notifications" style={panelStyle}>
      {totalAll === 0 ? (
        <div style={emptyStyle}>{NOTIFICATIONS_EMPTY}</div>
      ) : (
        <>
          <Section
            title={NOTIFICATIONS_SECTION_OVERDUE}
            tasks={feed?.overdue ?? []}
            tone="error"
            onNavigate={onClose}
          />
          <Section
            title={NOTIFICATIONS_SECTION_TODAY}
            tasks={feed?.dueToday ?? []}
            tone="warning"
            onNavigate={onClose}
          />
          <Section
            title={NOTIFICATIONS_SECTION_RECENT}
            tasks={feed?.recent ?? []}
            tone="neutral"
            onNavigate={onClose}
          />
        </>
      )}
    </div>
  );
}
