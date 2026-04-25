import type { CSSProperties } from 'react';
import { Button } from '../ui/Button';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  COMMON_BACK,
  COMMON_NEXT,
  COMMON_SKIP,
  WIZARD_OF,
  WIZARD_STEP_LABEL,
} from '../../constants/copy';

interface StepNavProps {
  step: number;
  total: number;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hideNext?: boolean;
  hideSkip?: boolean;
}

const barStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: SPACING.md,
  padding: `${SPACING.md} 0`,
  borderTop: `1px solid ${COLORS.border}`,
  marginTop: SPACING.xl,
};

const progressStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

export function StepNav({
  step,
  total,
  onBack,
  onNext,
  onSkip,
  nextLabel,
  nextDisabled,
  hideNext,
  hideSkip,
}: StepNavProps): JSX.Element {
  return (
    <div style={barStyle}>
      <span style={progressStyle}>
        {WIZARD_STEP_LABEL} {step} {WIZARD_OF} {total}
      </span>
      <div style={{ display: 'inline-flex', gap: SPACING.sm }}>
        {step > 1 ? (
          <Button variant="ghost" onClick={onBack}>
            {COMMON_BACK}
          </Button>
        ) : null}
        {!hideSkip ? (
          <Button variant="ghost" onClick={onSkip}>
            {COMMON_SKIP}
          </Button>
        ) : null}
        {!hideNext ? (
          <Button variant="primary" onClick={onNext} disabled={nextDisabled}>
            {nextLabel ?? COMMON_NEXT}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
