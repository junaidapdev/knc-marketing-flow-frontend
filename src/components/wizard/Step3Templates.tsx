import type { CSSProperties } from 'react';
import { Card } from '../ui/Card';
import { Pill } from '../ui/Pill';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import {
  GENERIC_LOADING,
  WIZARD_STEP3_BLURB,
  WIZARD_STEP3_TITLE,
  WIZARD_TEMPLATE_ENTRIES_SUFFIX,
} from '../../constants/copy';
import type { RecurringTemplate } from '../../types/domain/recurringTemplate';
import { lastDayOfMonth } from './wizardState';

interface Props {
  templates: RecurringTemplate[] | undefined;
  isLoading: boolean;
  month: number;
  year: number;
  selectedIds: string[];
  onToggle: (id: string) => void;
}

function previewEntryCount(t: RecurringTemplate, month: number, year: number): number {
  const last = lastDayOfMonth(year, month);
  if (t.cadence === 'daily') return last;
  if (t.cadence === 'monthly') return 1;
  const allowed = new Set(t.daysOfWeek ?? []);
  let count = 0;
  for (let d = 1; d <= last; d++) {
    const dow = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
    if (allowed.has(dow)) count += 1;
  }
  return count;
}

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.md,
  padding: `${SPACING.sm} 0`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const nameStyle: CSSProperties = {
  flex: 1,
};

const cadenceStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const countStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.sm,
  minWidth: 80,
  textAlign: 'right',
};

export function Step3Templates({
  templates,
  isLoading,
  month,
  year,
  selectedIds,
  onToggle,
}: Props): JSX.Element {
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{WIZARD_STEP3_TITLE}</h2>
      <p>{WIZARD_STEP3_BLURB}</p>
      {isLoading ? (
        <Card>
          <span style={{ color: COLORS.textMuted }}>{GENERIC_LOADING}</span>
        </Card>
      ) : (
        <Card>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {(templates ?? []).map((t) => {
              const count = previewEntryCount(t, month, year);
              const checked = selectedIds.includes(t.id);
              return (
                <li key={t.id} style={rowStyle}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(t.id)}
                    aria-label={t.name}
                  />
                  <span style={nameStyle}>{t.name}</span>
                  <Pill tone="neutral">
                    <span style={cadenceStyle}>{t.cadence}</span>
                  </Pill>
                  <span style={countStyle}>
                    {count} {WIZARD_TEMPLATE_ENTRIES_SUFFIX}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
