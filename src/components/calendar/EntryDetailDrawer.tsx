import type { CSSProperties } from 'react';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { ENTRY_DELETE, ENTRY_DRAWER_NO_TASKS, ENTRY_DRAWER_TASKS } from '../../constants/copy';
import { ENTRY_TYPE_VISUALS } from '../../constants/entryTypes';
import type { Assignee } from '../../types/domain/assignee';
import type { CalendarEntry } from '../../types/domain/calendarEntry';
import type { Task } from '../../types/domain/task';

interface EntryDetailDrawerProps {
  entry: CalendarEntry | null;
  tasks: Task[];
  assigneesById: Record<string, Assignee>;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}

const labelStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const valueStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.text,
  marginBottom: SPACING.md,
};

const sectionTitleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginTop: SPACING.lg,
  marginBottom: SPACING.sm,
};

const taskRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: SPACING.md,
  padding: `${SPACING.sm} 0`,
  borderBottom: `1px solid ${COLORS.border}`,
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
};

const stepStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  minWidth: 60,
};

const dueStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
};

export function EntryDetailDrawer({
  entry,
  tasks,
  assigneesById,
  onClose,
  onEdit,
  onDelete,
  deleting,
}: EntryDetailDrawerProps): JSX.Element {
  const visual = entry ? ENTRY_TYPE_VISUALS[entry.type] : null;

  return (
    <Drawer
      isOpen={Boolean(entry)}
      onClose={onClose}
      title={entry?.title ?? ''}
      footer={
        entry ? (
          <>
            <Button variant="destructive" onClick={onDelete} disabled={deleting}>
              {ENTRY_DELETE}
            </Button>
            <Button variant="primary" onClick={onEdit} disabled={deleting}>
              Edit
            </Button>
          </>
        ) : null
      }
    >
      {entry ? (
        <>
          <div style={{ marginBottom: SPACING.md }}>
            {visual ? <Pill tone="neutral">{visual.label}</Pill> : null}
            <span style={{ marginLeft: SPACING.sm }}>
              <Pill tone={entry.status === 'posted' ? 'success' : 'neutral'}>
                {entry.status.replace('_', ' ')}
              </Pill>
            </span>
          </div>

          <div style={labelStyle}>Date</div>
          <div style={valueStyle}>{entry.date}</div>

          {entry.platform ? (
            <>
              <div style={labelStyle}>Platform</div>
              <div style={valueStyle}>{entry.platform}</div>
            </>
          ) : null}

          {entry.script ? (
            <>
              <div style={labelStyle}>Script</div>
              <div style={{ ...valueStyle, whiteSpace: 'pre-wrap' }}>{entry.script}</div>
            </>
          ) : null}

          {entry.notes ? (
            <>
              <div style={labelStyle}>Notes</div>
              <div style={{ ...valueStyle, whiteSpace: 'pre-wrap' }}>{entry.notes}</div>
            </>
          ) : null}

          <div style={sectionTitleStyle}>{ENTRY_DRAWER_TASKS}</div>
          {tasks.length === 0 ? (
            <div style={{ ...valueStyle, color: COLORS.textMuted }}>{ENTRY_DRAWER_NO_TASKS}</div>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {tasks.map((task) => (
                <li key={task.id} style={taskRowStyle}>
                  <span style={stepStyle}>{task.step}</span>
                  <span style={{ flex: 1 }}>{assigneesById[task.assigneeId]?.name ?? '—'}</span>
                  <span style={dueStyle}>{task.dueDate}</span>
                  <Pill
                    tone={
                      task.status === 'done'
                        ? 'success'
                        : task.status === 'skipped'
                          ? 'neutral'
                          : 'warning'
                    }
                  >
                    {task.status.replace('_', ' ')}
                  </Pill>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </Drawer>
  );
}
