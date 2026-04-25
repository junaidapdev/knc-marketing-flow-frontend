import type { CSSProperties } from 'react';
import { ENTRY_TYPE_VISUALS } from '../../constants/entryTypes';
import { FONTS, FONT_SIZE } from '../../constants/design';
import type { CalendarEntry } from '../../types/domain/calendarEntry';

interface EntryChipProps {
  entry: CalendarEntry;
  onClick: (entry: CalendarEntry) => void;
}

const base: CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '2px 6px',
  marginBottom: 2,
  borderRadius: 4,
  border: '1px solid',
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  cursor: 'pointer',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
};

export function EntryChip({ entry, onClick }: EntryChipProps): JSX.Element {
  const visual = ENTRY_TYPE_VISUALS[entry.type];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(entry);
      }}
      style={{
        ...base,
        background: visual.bg,
        borderColor: visual.border,
        color: visual.fg,
      }}
      title={`${visual.label}: ${entry.title}`}
    >
      {entry.title}
    </button>
  );
}
