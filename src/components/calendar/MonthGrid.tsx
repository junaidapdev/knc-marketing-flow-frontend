import type { CSSProperties } from 'react';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import type { CalendarEntry } from '../../types/domain/calendarEntry';
import { EntryChip } from './EntryChip';
import { dayNumber, monthGridDates, monthOf, todayIsoUtc, WEEKDAY_LABELS } from './dateUtils';

interface MonthGridProps {
  year: number;
  month: number; // 1-12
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

const weekdayCellStyle: CSSProperties = {
  padding: `${SPACING.xs} ${SPACING.sm}`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  textAlign: 'left',
};

const cellBase: CSSProperties = {
  border: `1px solid ${COLORS.border}`,
  borderTop: 'none',
  borderLeft: 'none',
  padding: SPACING.xs,
  verticalAlign: 'top',
  height: 96,
  cursor: 'pointer',
  background: COLORS.bg,
};

const dimCellStyle: CSSProperties = {
  ...cellBase,
  background: COLORS.surface,
};

const dayNumStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
  marginBottom: SPACING.xs,
};

const todayNumStyle: CSSProperties = {
  ...dayNumStyle,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 22,
  height: 22,
  borderRadius: '50%',
  background: COLORS.accent,
  color: '#fff',
};

const dimDayNumStyle: CSSProperties = { ...dayNumStyle, color: COLORS.textMuted };

const DAYS_IN_WEEK = 7;

export function MonthGrid({
  year,
  month,
  entries,
  onSelectDate,
  onSelectEntry,
}: MonthGridProps): JSX.Element {
  const cells = monthGridDates(year, month);
  const today = todayIsoUtc();
  const byDate = new Map<string, CalendarEntry[]>();
  for (const e of entries) {
    const bucket = byDate.get(e.date) ?? [];
    bucket.push(e);
    byDate.set(e.date, bucket);
  }

  const rows: string[][] = [];
  for (let r = 0; r < cells.length / DAYS_IN_WEEK; r++) {
    rows.push(cells.slice(r * DAYS_IN_WEEK, (r + 1) * DAYS_IN_WEEK));
  }

  return (
    <table style={tableStyle} role="grid" aria-label="Calendar month">
      <thead>
        <tr>
          {WEEKDAY_LABELS.map((label) => (
            <th key={label} scope="col" style={weekdayCellStyle}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri}>
            {row.map((iso) => {
              const inMonth = monthOf(iso) === month;
              const isToday = iso === today;
              const dayEntries = byDate.get(iso) ?? [];
              return (
                <td
                  key={iso}
                  style={inMonth ? cellBase : dimCellStyle}
                  onClick={() => onSelectDate(iso)}
                  data-date={iso}
                >
                  <div>
                    <span style={isToday ? todayNumStyle : inMonth ? dayNumStyle : dimDayNumStyle}>
                      {dayNumber(iso)}
                    </span>
                  </div>
                  {dayEntries.map((entry) => (
                    <EntryChip key={entry.id} entry={entry} onClick={onSelectEntry} />
                  ))}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
