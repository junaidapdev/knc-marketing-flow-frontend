import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import { Today } from '../src/pages/Today';
import {
  HOME_GREETING_PREFIX,
  TODAY_EMPTY_TASKS,
  TODAY_OVERDUE_LABEL,
  TODAY_SECTION_BUDGET,
  TODAY_SECTION_MY_TASKS,
} from '../src/constants/copy';
import type { Task } from '../src/types/domain/task';

function renderToday(): void {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Today />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/** Responds with the right stub for each endpoint the page calls. */
function mockApi(config: {
  tasksToday?: Record<string, Task[]>;
  tasks?: Task[];
  assignees?: Array<Record<string, unknown>>;
  brands?: Array<Record<string, unknown>>;
  plans?: Array<Record<string, unknown>>;
}): void {
  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/tasks/today') return { data: config.tasksToday ?? {} };
    if (url === '/tasks') return { data: config.tasks ?? [] };
    if (url === '/assignees') return { data: config.assignees ?? [] };
    if (url === '/brands') return { data: config.brands ?? [] };
    if (url === '/plans') return { data: config.plans ?? [] };
    if (url === '/budget-entries/dashboard') {
      return {
        data: {
          totalSpent: 0,
          byCategory: {
            general_marketing: 0,
            influencers: 0,
            in_shop_activities: 0,
            product_offers: 0,
            camera_production: 0,
          },
          vsLastMonth: null,
          ceilingUsedPercent: null,
        },
      };
    }
    return { data: [] };
  });
}

describe('<Today />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('greets the user and shows the empty-tasks state when nothing is scheduled', async () => {
    mockApi({});
    renderToday();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(HOME_GREETING_PREFIX);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AMMAR');
    expect(screen.getByText(TODAY_SECTION_MY_TASKS)).toBeInTheDocument();
    expect(screen.getByText(TODAY_EMPTY_TASKS)).toBeInTheDocument();
    expect(screen.getByText(TODAY_SECTION_BUDGET)).toBeInTheDocument();
  });

  it("groups today's tasks by assignee and flags overdue tasks in the 3-day lookahead", async () => {
    const tasks: Task[] = [
      {
        id: 't-1',
        calendarEntryId: null,
        offerId: null,
        shopActivityId: null,
        assigneeId: 'a-1',
        dueDate: '2020-01-01', // far in the past → overdue
        step: 'post',
        status: 'pending',
        notes: null,
        sharedShootId: null,
        createdAt: '2026-04-01T00:00:00Z',
      },
    ];
    mockApi({
      tasksToday: { 'a-1': tasks },
      tasks: tasks,
      assignees: [
        {
          id: 'a-1',
          name: 'Ammar',
          role: 'content_engagement',
          isActive: true,
          createdAt: '2026-01-01T00:00:00Z',
        },
      ],
    });

    renderToday();

    await waitFor(() => {
      expect(screen.getAllByText('Ammar').length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText(TODAY_OVERDUE_LABEL).length).toBeGreaterThan(0);
  });
});
