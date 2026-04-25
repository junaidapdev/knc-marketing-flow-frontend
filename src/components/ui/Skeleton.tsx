import type { CSSProperties } from 'react';
import { COLORS, RADIUS } from '../../constants/design';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  rounded?: boolean;
  style?: CSSProperties;
}

const PULSE_NAME = 'mf-skeleton-pulse';

// Register the pulse keyframes once; harmless if multiple instances mount.
if (typeof document !== 'undefined' && !document.getElementById('mf-skeleton-style')) {
  const style = document.createElement('style');
  style.id = 'mf-skeleton-style';
  style.textContent = `@keyframes ${PULSE_NAME} { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }`;
  document.head.appendChild(style);
}

export function Skeleton({
  width = '100%',
  height = 14,
  rounded,
  style,
}: SkeletonProps): JSX.Element {
  return (
    <div
      aria-hidden="true"
      style={{
        width,
        height,
        background: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        borderRadius: rounded ? 999 : RADIUS,
        animation: `${PULSE_NAME} 1.4s ease-in-out infinite`,
        ...style,
      }}
    />
  );
}
