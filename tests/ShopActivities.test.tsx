import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiDeleteMock, apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import ShopActivitiesPage from '../src/pages/ShopActivities';
import { SHOP_ACTIVITIES_TITLE } from '../src/constants/copy';

const BRAND_ID = 'bbbbbbbb-1111-1111-1111-111111111111';
const BRANCH_ID = 'bbbbbbbb-2222-2222-2222-222222222222';
const PLAN_ID = 'ppppppp1-1111-1111-1111-111111111111';
const ACTIVITY_ID = 'aaaaaaaa-1111-1111-1111-111111111111';

function mockApi(activities: Array<Record<string, unknown>> = []): void {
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
    if (url === '/branches') {
      return {
        data: [
          {
            id: BRANCH_ID,
            name: 'Al Salama',
            city: 'Jeddah',
            brandId: BRAND_ID,
            hasBoxedChocolates: true,
            isActive: true,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url === '/plans') {
      return {
        data: [
          {
            id: PLAN_ID,
            month: 4,
            year: 2026,
            budgetCeiling: null,
            status: 'draft',
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url === '/shop-activities') {
      return { data: activities };
    }
    return { data: [] };
  });
}

function renderPage(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/shop-activities']}>
        <AuthProvider>
          <ShopActivitiesPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<ShopActivitiesPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders the matrix with a row per branch and a column per week', async () => {
    mockApi();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(SHOP_ACTIVITIES_TITLE)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole('table', { name: /shop activities matrix/i })).toBeInTheDocument();
    });
    expect(screen.getByText('Al Salama')).toBeInTheDocument();
  });

  it('creates an activity when a type is picked in an empty cell', async () => {
    mockApi();
    apiPostMock.mockResolvedValue({
      data: {
        id: ACTIVITY_ID,
        planId: PLAN_ID,
        branchId: BRANCH_ID,
        weekOf: '2026-04-05',
        type: 'sampling',
        assigneeId: 'a-1',
        status: 'planned',
        photoUrl: null,
        notes: null,
        createdAt: '2026-04-01T00:00:00Z',
      },
    });
    renderPage();

    const cell = await screen.findByRole('combobox', { name: /al salama — apr 5/i });
    await userEvent.selectOptions(cell, 'sampling');

    await waitFor(() => {
      expect(apiPostMock).toHaveBeenCalledWith(
        '/shop-activities',
        expect.objectContaining({
          planId: PLAN_ID,
          branchId: BRANCH_ID,
          type: 'sampling',
        }),
      );
    });
  });

  it('deletes the activity when a cell is set back to None', async () => {
    mockApi([
      {
        id: ACTIVITY_ID,
        planId: PLAN_ID,
        branchId: BRANCH_ID,
        weekOf: '2026-04-05',
        type: 'sampling',
        assigneeId: 'a-1',
        status: 'planned',
        photoUrl: null,
        notes: null,
        createdAt: '2026-04-01T00:00:00Z',
      },
    ]);
    apiDeleteMock.mockResolvedValue({ data: null });
    renderPage();

    const cell = await screen.findByRole('combobox', { name: /al salama — apr 5/i });
    await userEvent.selectOptions(cell, '');

    await waitFor(() => {
      expect(apiDeleteMock).toHaveBeenCalledWith(`/shop-activities/${ACTIVITY_ID}`);
    });
  });
});
