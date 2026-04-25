import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { NOTIFICATIONS_BELL_LABEL } from '../../constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationDropdown } from './NotificationDropdown';

const wrapStyle: CSSProperties = {
  position: 'relative',
  display: 'inline-block',
};

const buttonStyle: CSSProperties = {
  position: 'relative',
  background: 'transparent',
  border: `1px solid ${COLORS.border}`,
  borderRadius: 999,
  padding: `${SPACING.xs} ${SPACING.sm}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: SPACING.xs,
};

const badgeStyle: CSSProperties = {
  position: 'absolute',
  top: -4,
  right: -4,
  minWidth: 16,
  height: 16,
  padding: '0 4px',
  background: COLORS.error,
  color: '#fff',
  borderRadius: 999,
  fontFamily: FONTS.body,
  fontSize: 10,
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
};

export function NotificationBell(): JSX.Element {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const notificationsQuery = useNotifications();
  const total = notificationsQuery.data?.counts?.total ?? 0;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent): void => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={wrapRef} style={wrapStyle}>
      <button
        type="button"
        aria-label={NOTIFICATIONS_BELL_LABEL}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        style={buttonStyle}
      >
        <span aria-hidden="true">🔔</span>
        {total > 0 ? <span style={badgeStyle}>{total}</span> : null}
      </button>
      {open ? (
        <NotificationDropdown feed={notificationsQuery.data} onClose={() => setOpen(false)} />
      ) : null}
    </div>
  );
}
