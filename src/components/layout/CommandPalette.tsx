import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../ui/Modal';
import { INPUT_STYLE } from '../ui/Field';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { CMDK_EMPTY, CMDK_PLACEHOLDER, CMDK_TITLE } from '../../constants/copy';
import { PRIMARY_NAV, type NavItem } from '../../constants/nav';
import { ROUTES } from '../../constants/routes';

const EXTRA: readonly NavItem[] = [{ label: 'New Plan', path: ROUTES.PLAN_NEW }];

function isMacLike(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPhone|iPad/.test(navigator.platform);
}

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: `${SPACING.sm} ${SPACING.md}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
  background: 'transparent',
  border: 'none',
  width: '100%',
  textAlign: 'left',
  cursor: 'pointer',
  borderRadius: 4,
};

const rowActive: CSSProperties = {
  background: COLORS.surface,
  fontWeight: 600,
};

const emptyStyle: CSSProperties = {
  padding: SPACING.lg,
  textAlign: 'center',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

export function CommandPalette(): JSX.Element {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Combined nav destinations, de-duplicated by path.
  const items = useMemo(() => {
    const all: NavItem[] = [...PRIMARY_NAV, ...EXTRA];
    const seen = new Set<string>();
    return all.filter((i) => (seen.has(i.path) ? false : seen.add(i.path)));
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q === '') return items;
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }, [items, query]);

  // Open on Cmd+K / Ctrl+K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const isAccel = (isMacLike() ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey;
      if (isAccel && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Reset state each open and focus input.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(id);
  }, [open]);

  const close = (): void => setOpen(false);

  const go = (path: string): void => {
    navigate(path);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(matches.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = matches[active];
      if (pick) go(pick.path);
    }
  };

  return (
    <Modal isOpen={open} onClose={close} title={CMDK_TITLE}>
      <input
        ref={inputRef}
        style={{ ...INPUT_STYLE, width: '100%' }}
        type="text"
        placeholder={CMDK_PLACEHOLDER}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        aria-label={CMDK_PLACEHOLDER}
      />
      <div style={{ marginTop: SPACING.sm }}>
        {matches.length === 0 ? (
          <div style={emptyStyle}>{CMDK_EMPTY}</div>
        ) : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {matches.map((item, i) => (
              <li key={item.path}>
                <button
                  type="button"
                  style={{ ...rowStyle, ...(i === active ? rowActive : {}) }}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(item.path)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
