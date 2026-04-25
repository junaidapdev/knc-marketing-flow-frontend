import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOW_MD, SPACING } from '../../constants/design';
import { COMMON_CLOSE } from '../../constants/copy';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

const overlayStyle: CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0, 0, 0, 0.32)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACING.md,
  zIndex: 50,
};

const panelStyle: CSSProperties = {
  width: '100%',
  maxWidth: 520,
  background: COLORS.bg,
  borderRadius: RADIUS,
  boxShadow: SHADOW_MD,
  border: `1px solid ${COLORS.border}`,
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '90vh',
};

const headerStyle: CSSProperties = {
  padding: `${SPACING.md} ${SPACING.lg}`,
  borderBottom: `1px solid ${COLORS.border}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const titleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xl,
  letterSpacing: '0.04em',
  color: COLORS.text,
};

const closeBtnStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  cursor: 'pointer',
};

const bodyStyle: CSSProperties = {
  padding: SPACING.lg,
  overflowY: 'auto',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const footerStyle: CSSProperties = {
  padding: `${SPACING.md} ${SPACING.lg}`,
  borderTop: `1px solid ${COLORS.border}`,
  display: 'flex',
  justifyContent: 'flex-end',
  gap: SPACING.sm,
};

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer,
}: ModalProps): JSX.Element | null {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={overlayStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div style={panelStyle}>
        <header style={headerStyle}>
          <span style={titleStyle}>{title}</span>
          <button type="button" onClick={onClose} style={closeBtnStyle}>
            {COMMON_CLOSE}
          </button>
        </header>
        <div style={bodyStyle}>{children}</div>
        {footer ? <footer style={footerStyle}>{footer}</footer> : null}
      </div>
    </div>
  );
}
