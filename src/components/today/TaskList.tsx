import type { CSSProperties } from 'react';
import { Pill } from '../ui/Pill';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/design';
import { TODAY_OVERDUE_LABEL } from '../../constants/copy';
import type { Assignee } from '../../types/domain/assignee';
import type { Task } from '../../types/domain/task';

interface TaskListProps {
  tasks: Task[];
  assigneesById: Record<string, Assignee>;
  todayIso: string;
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

const stepStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xs,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  minWidth: 70,
};

const dueStyle: CSSProperties = {
  fontFamily: FONTS.mono,
  fontSize: FONT_SIZE.xs,
  color: COLORS.textMuted,
};

export function TaskList({ tasks, assigneesById, todayIso }: TaskListProps): JSX.Element {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {tasks.map((task) => {
        const overdue =
          task.dueDate < todayIso && task.status !== 'done' && task.status !== 'skipped';
        const assignee = assigneesById[task.assigneeId];
        return (
          <li key={task.id} style={rowStyle}>
            <span style={stepStyle}>{task.step}</span>
            <span style={{ flex: 1 }}>{assignee?.name ?? '—'}</span>
            <span style={dueStyle}>{task.dueDate}</span>
            {overdue ? <Pill tone="error">{TODAY_OVERDUE_LABEL}</Pill> : null}
          </li>
        );
      })}
    </ul>
  );
}
