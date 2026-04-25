import type { CSSProperties } from 'react';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import type { CalendarEntry } from '../../types/domain/calendarEntry';
import { EntryChip } from './EntryChip';
import { dayNumber, todayIsoUtc, WEEKDAY_LABELS, weekGridDates } from './dateUtils';

interface WeekGridProps {
  anchorIso: string;
  entries: CalendarEntry[];
  onSelectDate: (iso: string) => void;
  onSelectEntry: (entry: CalendarEntry) => void;
}

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  tableLayout: 'fixed',
};

const headerCellStyle: CSSProperties = {
  padding: `${SPACING.xs} ${SPACING.sm}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  textAlign: 'left',
};

const cellStyle: CSSProperties = {
  border: `1px solid ${COLORS.border}`,
  borderTop: 'none',
  borderLeft: 'none',
  padding: SPACING.sm,
  verticalAlign: 'top',
  height: 320,
  cursor: 'pointer',
  background: COLORS.bg,
};

const dayNumStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.lg,
  marginBottom: SPACING.xs,
};

const todayDot: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 22,
  height: 22,
  borderRadius: '50%',
  background: COLORS.accent,
  color: '#fff',
  fontSize: FONT_SIZE.sm,
};

export function WeekGrid({
  anchorIso,
  entries,
  onSelectDate,
  onSelectEntry,
}: WeekGridProps): JSX.Element {
  const days = weekGridDates(anchorIso);
  const today = todayIsoUtc();
  const byDate = new Map<string, CalendarEntry[]>();
  for (const e of entries) {
    const bucket = byDate.get(e.date) ?? [];
    bucket.push(e);
    byDate.set(e.date, bucket);
  }

  return (
    <table style={tableStyle} role="grid" aria-label="Calendar week">
      <thead>
        <tr>
          {days.map((iso, i) => (
            <th key={iso} scope="col" style={headerCellStyle}>
              {WEEKDAY_LABELS[i]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {days.map((iso) => {
            const isToday = iso === today;
            const dayEntries = byDate.get(iso) ?? [];
            return (
              <td key={iso} style={cellStyle} onClick={() => onSelectDate(iso)} data-date={iso}>
                <div style={dayNumStyle}>
                  {isToday ? (
                    <span style={todayDot}>{dayNumber(iso)}</span>
                  ) : (
                    <span>{dayNumber(iso)}</span>
                  )}
                </div>
                {dayEntries.map((entry) => (
                  <EntryChip key={entry.id} entry={entry} onClick={onSelectEntry} />
                ))}
              </td>
            );
          })}
        </tr>
      </tbody>
    </table>
  );
}
