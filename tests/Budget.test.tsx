import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import BudgetPage from '../src/pages/Budget';
import {
  BUDGET_DIALOG_ADD,
  BUDGET_EMPTY_ENTRIES,
  BUDGET_NEW_BUTTON,
  BUDGET_SUBMIT_CREATE,
  BUDGET_TITLE,
} from '../src/constants/copy';

// Recharts uses ResizeObserver + random SVG sizing which jsdom doesn't
// fully support. Stub ResponsiveContainer with a plain wrapper for tests.
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 300, height: 200 }}>{children}</div>
    ),
  };
});

const PLAN_ID = 'ppppppp1-1111-1111-1111-111111111111';
const ENTRY_ID = 'eeeeeeee-1111-1111-1111-111111111111';

function mockApi(entries: Array<Record<string, unknown>> = []): void {
  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/plans') {
      return {
        data: [
          {
            id: PLAN_ID,
            month: 4,
            year: 2026,
            budgetCeiling: 1000,
            status: 'draft',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url === '/budget-entries') {
      return { data: entries };
    }
    if (url === '/budget-entries/dashboard') {
      const total = entries.reduce((sum, e) => sum + Number(e.amountSar ?? 0), 0);
      return {
        data: {
          totalSpent: total,
          byCategory: {
            general_marketing: total,
            influencers: 0,
            in_shop_activities: 0,
            product_offers: 0,
            camera_production: 0,
          },
          vsLastMonth: null,
          ceilingUsedPercent: total > 0 ? (total / 1000) * 100 : 0,
        },
      };
    }
    return { data: [] };
  });
}

function renderPage(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/budget']}>
        <AuthProvider>
          <BudgetPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<BudgetPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders title, summary cards, and empty-state when no entries', async () => {
    mockApi([]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(BUDGET_TITLE)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText(BUDGET_EMPTY_ENTRIES)).toBeInTheDocument();
    });
    // Ceiling card shows a formatted 1,000.
    await waitFor(() => {
      expect(screen.getByText('1,000')).toBeInTheDocument();
    });
  });

  it('renders a row with a category dot and an image thumbnail when the receipt looks like an image', async () => {
    mockApi([
      {
        id: ENTRY_ID,
        planId: PLAN_ID,
        category: 'general_marketing',
        amountSar: 250,
        date: '2026-04-15',
        description: 'Billboard',
        branchId: null,
        linkedEntityType: null,
        linkedEntityId: null,
        receiptUrl: 'https://example.com/receipt.jpg',
        createdAt: '2026-04-01T00:00:00Z',
      },
    ]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Billboard')).toBeInTheDocument();
    });
    // Scope to the row so we don't match Recharts' SVG "img" role elements.
    const row = screen.getByText('Billboard').closest('tr');
    expect(row).not.toBeNull();
    const thumb = row?.querySelector('img');
    expect(thumb).toHaveAttribute('src', 'https://example.com/receipt.jpg');
  });

  it('creates a budget entry via POST /budget-entries', async () => {
    mockApi([]);
    apiPostMock.mockResolvedValue({
      data: {
        id: ENTRY_ID,
        planId: PLAN_ID,
        category: 'general_marketing',
        amountSar: 300,
        date: '2026-04-15',
        description: null,
        branchId: null,
        linkedEntityType: null,
        linkedEntityId: null,
        receiptUrl: null,
        createdAt: '2026-04-01T00:00:00Z',
      },
    });
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: BUDGET_NEW_BUTTON })).toBeEnabled();
    });

    await userEvent.click(screen.getByRole('button', { name: BUDGET_NEW_BUTTON }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: BUDGET_DIALOG_ADD })).toBeInTheDocument();
    });

    await userEvent.type(screen.getByLabelText(/Amount/i), '300');
    await userEvent.click(screen.getByRole('button', { name: BUDGET_SUBMIT_CREATE }));

    await waitFor(() => {
      expect(apiPostMock).toHaveBeenCalledWith(
        '/budget-entries',
        expect.objectContaining({
          planId: PLAN_ID,
          category: 'general_marketing',
          amountSar: 300,
        }),
      );
    });
  });
});
