import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import PlanWizardPage from '../src/pages/PlanWizard';
import {
  COMMON_BACK,
  COMMON_NEXT,
  COMMON_SKIP,
  WIZARD_PUBLISH,
  WIZARD_STEP1_TITLE,
  WIZARD_STEP2_TITLE,
  WIZARD_STEP3_TITLE,
  WIZARD_STEP4_TITLE,
  WIZARD_STEP5_TITLE,
  WIZARD_STEP6_TITLE,
  WIZARD_STEP7_TITLE,
  WIZARD_TITLE,
} from '../src/constants/copy';

const BRAND_ID = 'bbbbbbbb-1111-1111-1111-111111111111';
const BRANCH_ID = 'bbbbbbbb-2222-2222-2222-222222222222';

function mockApi(): void {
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
    if (url === '/templates') {
      return { data: [] };
    }
    return { data: [] };
  });
  apiPostMock.mockResolvedValue({
    data: {
      planId: 'ppppppppp-1111-1111-1111-111111111111',
      entriesCreated: 0,
      tasksCreated: 0,
      offersCreated: 0,
      shopActivitiesCreated: 0,
      sharedShootsCreated: 0,
    },
  });
}

function renderWizard(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/plans/new']}>
        <AuthProvider>
          <Routes>
            <Route path="/plans/new" element={<PlanWizardPage />} />
            <Route path="/calendar" element={<div>calendar page</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<PlanWizardPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
    // Reset localStorage so each test starts on step 1.
    window.localStorage.clear();
    mockApi();
  });

  it('renders the wizard title and step 1', async () => {
    renderWizard();
    await waitFor(() => {
      expect(screen.getByText(WIZARD_TITLE)).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: WIZARD_STEP1_TITLE })).toBeInTheDocument();
  });

  it('walks through all 7 steps via Next and Skip', async () => {
    renderWizard();

    const next = (): Promise<void> =>
      userEvent.click(screen.getByRole('button', { name: COMMON_NEXT }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP1_TITLE })).toBeInTheDocument(),
    );
    await next();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP2_TITLE })).toBeInTheDocument(),
    );
    await next();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP3_TITLE })).toBeInTheDocument(),
    );
    // Step 3 — use Skip this time.
    await userEvent.click(screen.getByRole('button', { name: COMMON_SKIP }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP4_TITLE })).toBeInTheDocument(),
    );
    await next();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP5_TITLE })).toBeInTheDocument(),
    );
    await next();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP6_TITLE })).toBeInTheDocument(),
    );
    await next();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP7_TITLE })).toBeInTheDocument(),
    );
  });

  it('publishes the plan on final submit and navigates to calendar', async () => {
    renderWizard();
    // Jump to step 7 directly by hydrating localStorage (mimics resume).
    window.localStorage.setItem(
      'mf.wizard.draft.v1',
      JSON.stringify({
        step: 7,
        month: 4,
        year: 2026,
        budgetCeiling: 5000,
        applyTemplateIds: [],
        salary: null,
        offers: [],
        shopActivities: [],
      }),
    );

    renderWizard();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP7_TITLE })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: WIZARD_PUBLISH }));

    await waitFor(() => {
      expect(screen.getByText('calendar page')).toBeInTheDocument();
    });
    expect(apiPostMock).toHaveBeenCalledWith(
      '/plans/wizard',
      expect.objectContaining({
        month: 4,
        year: 2026,
        budgetCeiling: 5000,
        status: 'published',
      }),
    );
  });

  it('shows the Back button from step 2 onward', async () => {
    renderWizard();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: WIZARD_STEP1_TITLE })).toBeInTheDocument(),
    );
    // On step 1 there's no back button.
    expect(screen.queryByRole('button', { name: COMMON_BACK })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: COMMON_NEXT }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: COMMON_BACK })).toBeInTheDocument();
    });
  });
});
