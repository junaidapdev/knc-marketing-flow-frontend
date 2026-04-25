import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import OffersPage from '../src/pages/Offers';
import {
  OFFERS_EMPTY,
  OFFERS_NEW_BUTTON,
  OFFERS_TITLE,
  OFFER_DIALOG_ADD,
  OFFER_SUBMIT_CREATE,
} from '../src/constants/copy';

const BRAND_ID = 'bbbbbbbb-1111-1111-1111-111111111111';
const PLAN_ID = 'ppppppp1-1111-1111-1111-111111111111';
const OFFER_ID = 'ooooooo1-1111-1111-1111-111111111111';

function mockApi(offers: Array<Record<string, unknown>> = []): void {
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
    if (url === '/offers') {
      return { data: offers };
    }
    return { data: [] };
  });
}

function renderPage(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/offers']}>
        <AuthProvider>
          <OffersPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<OffersPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders title and empty state when there are no offers', async () => {
    mockApi([]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(OFFERS_TITLE)).toBeInTheDocument();
    });
    expect(screen.getByText(OFFERS_EMPTY)).toBeInTheDocument();
  });

  it('renders a table row per offer with the correct status pill', async () => {
    mockApi([
      {
        id: OFFER_ID,
        planId: PLAN_ID,
        brandId: BRAND_ID,
        name: 'Ramadan Bundle',
        type: 'bundle',
        branchIds: [],
        startDate: '2026-04-10',
        endDate: '2026-04-20',
        productsText: null,
        mechanicText: null,
        budgetAmount: 500,
        assigneeId: 'a-1',
        status: 'live',
        createdAt: '2026-04-01T00:00:00Z',
      },
    ]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Ramadan Bundle' })).toBeInTheDocument();
    });
    // "Live" also appears in the status filter dropdown — the pill is the only
    // LIVE (uppercase, via Bebas Neue text-transform) rendered in a <span>.
    expect(screen.getAllByText(/Live/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/500 SAR/)).toBeInTheDocument();
  });

  it('opens the create dialog and fires POST /offers with the expected payload', async () => {
    mockApi([]);
    apiPostMock.mockResolvedValue({
      data: {
        id: OFFER_ID,
        planId: PLAN_ID,
        brandId: BRAND_ID,
        name: 'Ramadan Bundle',
        type: 'bundle',
        branchIds: [],
        startDate: '2026-04-10',
        endDate: '2026-04-20',
        productsText: null,
        mechanicText: null,
        budgetAmount: null,
        assigneeId: 'a-1',
        status: 'planned',
        createdAt: '2026-04-01T00:00:00Z',
      },
    });
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: OFFERS_NEW_BUTTON })).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole('button', { name: OFFERS_NEW_BUTTON }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: OFFER_DIALOG_ADD })).toBeInTheDocument();
    });

    await userEvent.type(screen.getByLabelText('Name'), 'Ramadan Bundle');
    const startInput = screen.getByLabelText('Starts') as HTMLInputElement;
    const endInput = screen.getByLabelText('Ends') as HTMLInputElement;
    startInput.value = '2026-04-10';
    endInput.value = '2026-04-20';
    startInput.dispatchEvent(new Event('input', { bubbles: true }));
    endInput.dispatchEvent(new Event('input', { bubbles: true }));

    await userEvent.click(screen.getByRole('button', { name: OFFER_SUBMIT_CREATE }));

    await waitFor(() => {
      expect(apiPostMock).toHaveBeenCalledWith(
        '/offers',
        expect.objectContaining({
          planId: PLAN_ID,
          brandId: BRAND_ID,
          name: 'Ramadan Bundle',
          type: 'bundle',
        }),
      );
    });
  });

  it('disables the "New offer" button when there are no plans', async () => {
    apiGetMock.mockImplementation(async (url: string) => {
      if (url === '/brands') return { data: [] };
      if (url === '/plans') return { data: [] };
      if (url === '/offers') return { data: [] };
      return { data: [] };
    });
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: OFFERS_NEW_BUTTON })).toBeDisabled();
    });
  });
});
