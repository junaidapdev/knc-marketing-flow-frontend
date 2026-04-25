import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import CalendarPage from '../src/pages/Calendar';
import { CALENDAR_TITLE, CALENDAR_VIEW_WEEK, ENTRY_DIALOG_ADD_TITLE } from '../src/constants/copy';

const TODAY_ISO = (() => {
  const d = new Date();
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
})();
const CURRENT_MONTH = Number(TODAY_ISO.split('-')[1]);
const CURRENT_YEAR = Number(TODAY_ISO.split('-')[0]);

const PLAN_ID = 'pppppppp-1111-1111-1111-111111111111';
const BRAND_ID = 'bbbbbbbb-1111-1111-1111-111111111111';
const ENTRY_ID = 'eeeeeeee-1111-1111-1111-111111111111';

function mockApi(entries: Array<Record<string, unknown>> = []): void {
  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/brands') {
      return {
        data: [
          {
            id: BRAND_ID,
            name: 'Kayan Sweets',
            isActive: true,
            isHidden: false,
            accentColor: null,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url === '/assignees') return { data: [] };
    if (url === '/plans') {
      return {
        data: [
          {
            id: PLAN_ID,
            month: CURRENT_MONTH,
            year: CURRENT_YEAR,
            budgetCeiling: null,
            status: 'draft',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url.startsWith(`/plans/${PLAN_ID}/entries`)) {
      return { data: entries };
    }
    if (url === '/tasks') return { data: [] };
    return { data: [] };
  });
}

function renderCalendar(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/calendar']}>
        <AuthProvider>
          <CalendarPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<CalendarPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders the calendar title and month grid', async () => {
    mockApi([]);
    renderCalendar();

    await waitFor(() => {
      expect(screen.getByText(CALENDAR_TITLE)).toBeInTheDocument();
    });
    expect(screen.getByRole('grid', { name: /calendar month/i })).toBeInTheDocument();
  });

  it('shows the Add entry dialog when a day cell is clicked', async () => {
    mockApi([]);
    renderCalendar();

    const firstDayCell = await waitFor(() => {
      const cell = document.querySelector(`td[data-date="${TODAY_ISO}"]`) as HTMLElement | null;
      expect(cell).not.toBeNull();
      return cell as HTMLElement;
    });

    await userEvent.click(firstDayCell);

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: ENTRY_DIALOG_ADD_TITLE })).toBeInTheDocument();
    });
  });

  it('renders entry chips and opens the drawer when one is clicked', async () => {
    mockApi([
      {
        id: ENTRY_ID,
        planId: PLAN_ID,
        brandId: BRAND_ID,
        date: TODAY_ISO,
        type: 'tiktok_video',
        platform: 'TikTok',
        title: 'Ramadan Day 1',
        script: null,
        notes: null,
        status: 'planned',
        templateId: null,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);
    renderCalendar();

    const chip = await screen.findByRole('button', { name: 'Ramadan Day 1' });
    await userEvent.click(chip);

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Ramadan Day 1' })).toBeInTheDocument();
    });
  });

  it('toggles to the week view', async () => {
    mockApi([]);
    renderCalendar();

    await waitFor(() => {
      expect(screen.getByRole('grid', { name: /calendar month/i })).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: CALENDAR_VIEW_WEEK }));

    await waitFor(() => {
      expect(screen.getByRole('grid', { name: /calendar week/i })).toBeInTheDocument();
    });
  });
});
