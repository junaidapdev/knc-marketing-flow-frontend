import type { CSSProperties } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { BudgetSnapshot } from '../components/today/BudgetSnapshot';
import { BrandBalance } from '../components/today/BrandBalance';
import { TaskList } from '../components/today/TaskList';
import {
  HOME_GREETING_PREFIX,
  TODAY_EMPTY_LOOKAHEAD,
  TODAY_EMPTY_TASKS,
  TODAY_NO_PLAN,
  TODAY_SECTION_LOOKAHEAD,
  TODAY_SECTION_MY_TASKS,
} from '../constants/copy';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../constants/design';
import { useAssignees } from '../hooks/useAssignees';
import { useAuth } from '../hooks/useAuth';
import { useBrands } from '../hooks/useBrands';
import { useBudgetDashboard } from '../hooks/useBudgetDashboard';
import { usePlanForMonth } from '../hooks/usePlans';
import { useTasks, useTasksToday } from '../hooks/useTasks';
import type { Task } from '../types/domain/task';

const greetingStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.display,
  letterSpacing: '0.04em',
  margin: 0,
};

const dateLineStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
  marginTop: SPACING.xs,
};

const sectionTitleStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.sm,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: COLORS.textMuted,
  marginBottom: SPACING.sm,
};

const assigneeBlockStyle: CSSProperties = {
  marginBottom: SPACING.lg,
};

const assigneeNameStyle: CSSProperties = {
  fontFamily: FONTS.display,
  fontSize: FONT_SIZE.xl,
  letterSpacing: '0.04em',
  marginBottom: SPACING.xs,
};

const emptyStyle: CSSProperties = {
  fontFamily: FONTS.body,
  fontSize: FONT_SIZE.sm,
  color: COLORS.textMuted,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: SPACING.md,
  marginBottom: SPACING.xl,
};

function firstNameFrom(email: string): string {
  const local = email.split('@')[0] ?? '';
  const first = local.split(/[._-]/)[0] ?? local;
  return first.toUpperCase();
}

function todayIsoUtc(): string {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const base = Date.UTC(y, m - 1, d) + days * 86_400_000;
  const shifted = new Date(base);
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function Today(): JSX.Element {
  const { user } = useAuth();
  const today = todayIsoUtc();
  const greetingName = user ? firstNameFrom(user.email) : '';

  const tasksToday = useTasksToday();
  const assigneesQuery = useAssignees();
  const brandsQuery = useBrands();

  // Current month's plan (for budget dashboard).
  const [yearStr, monthStr] = today.split('-');
  const currentMonth = Number(monthStr);
  const currentYear = Number(yearStr);
  const { data: plan } = usePlanForMonth(currentMonth, currentYear);
  const dashboard = useBudgetDashboard(plan?.id ?? undefined);

  // 3-day lookahead (exclusive of today).
  const lookaheadStart = addDays(today, 1);
  const lookaheadEnd = addDays(today, 3);
  const upcoming = useTasks({ status: 'pending' });

  const assigneesById = Object.fromEntries((assigneesQuery.data ?? []).map((a) => [a.id, a]));

  const groupedToday = tasksToday.data ?? {};
  const anyTodayTasks = Object.values(groupedToday).some((list: Task[]) => list.length > 0);

  const lookaheadTasks = (upcoming.data ?? []).filter(
    (t) => t.dueDate >= lookaheadStart && t.dueDate <= lookaheadEnd,
  );

  // Post-step tasks grouped by brand for the scorecard — V1 proxy: every
  // 'post' task counts as a post for that brand. We resolve the brand via
  // the parent calendar entry later; for now the card shows 0s as per
  // spec ("FryBee will always be 0").
  const postCountsByBrand: Record<string, number> = {};

  return (
    <AppShell>
      <header style={{ marginBottom: SPACING.xl }}>
        <h1 style={greetingStyle}>
          {HOME_GREETING_PREFIX}, {greetingName}
        </h1>
        <div style={dateLineStyle}>{formatLongDate(today)}</div>
      </header>

      <div style={gridStyle}>
        <BudgetSnapshot dashboard={dashboard.data} isLoading={dashboard.isLoading || !plan} />
        <BrandBalance brands={brandsQuery.data ?? []} postCountsByBrand={postCountsByBrand} />
      </div>

      {!plan ? (
        <Card style={{ marginBottom: SPACING.xl }}>
          <span style={emptyStyle}>{TODAY_NO_PLAN}</span>
        </Card>
      ) : null}

      <section aria-labelledby="today-tasks-title" style={{ marginBottom: SPACING.xl }}>
        <h2 id="today-tasks-title" style={sectionTitleStyle}>
          {TODAY_SECTION_MY_TASKS}
        </h2>
        {!anyTodayTasks ? (
          <Card>
            <span style={emptyStyle}>{TODAY_EMPTY_TASKS}</span>
          </Card>
        ) : (
          Object.entries(groupedToday).map(([assigneeId, list]) => {
            const tasks = list;
            if (tasks.length === 0) return null;
            const assigneeName = assigneesById[assigneeId]?.name ?? 'Unassigned';
            return (
              <div key={assigneeId} style={assigneeBlockStyle}>
                <div style={assigneeNameStyle}>{assigneeName}</div>
                <Card>
                  <TaskList tasks={tasks} assigneesById={assigneesById} todayIso={today} />
                </Card>
              </div>
            );
          })
        )}
      </section>

      <section aria-labelledby="today-lookahead-title">
        <h2 id="today-lookahead-title" style={sectionTitleStyle}>
          {TODAY_SECTION_LOOKAHEAD}
        </h2>
        {lookaheadTasks.length === 0 ? (
          <Card>
            <span style={emptyStyle}>{TODAY_EMPTY_LOOKAHEAD}</span>
          </Card>
        ) : (
          <Card>
            <TaskList tasks={lookaheadTasks} assigneesById={assigneesById} todayIso={today} />
          </Card>
        )}
      </section>
    </AppShell>
  );
}
