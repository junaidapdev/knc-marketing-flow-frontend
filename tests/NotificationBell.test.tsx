import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import { NotificationBell } from '../src/components/notifications/NotificationBell';
import {
  NOTIFICATIONS_BELL_LABEL,
  NOTIFICATIONS_EMPTY,
  NOTIFICATIONS_SECTION_OVERDUE,
  NOTIFICATIONS_SECTION_TODAY,
} from '../src/constants/copy';

function mockFeed(counts: { overdue?: number; dueToday?: number; recent?: number }): void {
  const overdueTasks = Array.from({ length: counts.overdue ?? 0 }, (_, i) => ({
    id: `o-${i}`,
    calendarEntryId: null,
    offerId: null,
    shopActivityId: null,
    assigneeId: 'a-1',
    dueDate: '2020-01-01',
    step: 'post',
    status: 'pending',
    notes: null,
    sharedShootId: null,
    createdAt: '2026-01-01T00:00:00Z',
  }));
  const todayTasks = Array.from({ length: counts.dueToday ?? 0 }, (_, i) => ({
    id: `t-${i}`,
    calendarEntryId: null,
    offerId: null,
    shopActivityId: null,
    assigneeId: 'a-1',
    dueDate: '2099-01-01',
    step: 'post',
    status: 'pending',
    notes: null,
    sharedShootId: null,
    createdAt: '2026-01-01T00:00:00Z',
  }));
  const recentTasks = Array.from({ length: counts.recent ?? 0 }, (_, i) => ({
    id: `r-${i}`,
    calendarEntryId: null,
    offerId: null,
    shopActivityId: null,
    assigneeId: 'a-1',
    dueDate: '2020-01-01',
    step: 'post',
    status: 'done',
    notes: null,
    sharedShootId: null,
    createdAt: '2026-01-01T00:00:00Z',
  }));

  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/notifications') {
      return {
        data: {
          overdue: overdueTasks,
          dueToday: todayTasks,
          recent: recentTasks,
          counts: {
            overdue: overdueTasks.length,
            dueToday: todayTasks.length,
            recent: recentTasks.length,
            total: overdueTasks.length + todayTasks.length,
          },
        },
      };
    }
    return { data: [] };
  });
}

function renderBell(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <NotificationBell />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<NotificationBell />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders the bell without a badge when there are no pending items', async () => {
    mockFeed({ overdue: 0, dueToday: 0, recent: 0 });
    renderBell();

    const bell = await screen.findByRole('button', { name: NOTIFICATIONS_BELL_LABEL });
    expect(bell).toBeInTheDocument();
    expect(bell.textContent?.replace(/[^0-9]/g, '')).toBe('');
  });

  it('shows a badge with the overdue + due-today total', async () => {
    mockFeed({ overdue: 2, dueToday: 1, recent: 5 });
    renderBell();

    await waitFor(() => {
      const bell = screen.getByRole('button', { name: NOTIFICATIONS_BELL_LABEL });
      expect(bell.textContent).toContain('3');
    });
  });

  it('opens the dropdown with the correct section headers', async () => {
    mockFeed({ overdue: 1, dueToday: 1 });
    renderBell();

    const bell = await screen.findByRole('button', { name: NOTIFICATIONS_BELL_LABEL });
    await userEvent.click(bell);

    await waitFor(() => {
      expect(screen.getByText(NOTIFICATIONS_SECTION_OVERDUE)).toBeInTheDocument();
      expect(screen.getByText(NOTIFICATIONS_SECTION_TODAY)).toBeInTheDocument();
    });
  });

  it("shows the 'all caught up' message when the feed is empty", async () => {
    mockFeed({});
    renderBell();

    const bell = await screen.findByRole('button', { name: NOTIFICATIONS_BELL_LABEL });
    await userEvent.click(bell);

    await waitFor(() => {
      expect(screen.getByText(NOTIFICATIONS_EMPTY)).toBeInTheDocument();
    });
  });
});
