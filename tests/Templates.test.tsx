import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import TemplatesPage from '../src/pages/Templates';
import {
  TEMPLATES_EMPTY,
  TEMPLATES_NEW_BUTTON,
  TEMPLATES_TITLE,
  TEMPLATE_DIALOG_ADD,
  TEMPLATE_SUBMIT_CREATE,
} from '../src/constants/copy';

const BRAND_ID = 'bbbbbbbb-1111-1111-1111-111111111111';
const ASSIGNEE_ID = 'aaaaaaaa-1111-1111-1111-111111111111';
const TEMPLATE_ID = 'tttttttt-1111-1111-1111-111111111111';

function mockApi(templates: Array<Record<string, unknown>> = []): void {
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
    if (url === '/assignees') {
      return {
        data: [
          {
            id: ASSIGNEE_ID,
            name: 'Ammar',
            role: 'content_engagement',
            isActive: true,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
      };
    }
    if (url === '/templates') {
      return { data: templates };
    }
    return { data: [] };
  });
}

function renderPage(): void {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/templates']}>
        <AuthProvider>
          <TemplatesPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<TemplatesPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders the title and empty state when there are no templates', async () => {
    mockApi();
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(TEMPLATES_TITLE)).toBeInTheDocument();
    });
    expect(screen.getByText(TEMPLATES_EMPTY)).toBeInTheDocument();
  });

  it('renders a row per template and opens the create dialog', async () => {
    mockApi([
      {
        id: TEMPLATE_ID,
        name: 'Weekly TikTok',
        brandId: BRAND_ID,
        contentType: 'tiktok_video',
        cadence: 'weekly',
        daysOfWeek: [3],
        defaultAssigneeId: ASSIGNEE_ID,
        shootMode: 'none',
        notes: null,
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Weekly TikTok' })).toBeInTheDocument();
    });
    await userEvent.click(screen.getByRole('button', { name: TEMPLATES_NEW_BUTTON }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: TEMPLATE_DIALOG_ADD })).toBeInTheDocument();
    });
  });

  it('creates a template via POST /templates', async () => {
    mockApi();
    apiPostMock.mockResolvedValue({
      data: {
        id: TEMPLATE_ID,
        name: 'Friday Reels',
        brandId: BRAND_ID,
        contentType: 'ig_video',
        cadence: 'weekly',
        daysOfWeek: [5],
        defaultAssigneeId: ASSIGNEE_ID,
        shootMode: 'none',
        notes: null,
        isActive: true,
        createdAt: '2026-01-01T00:00:00Z',
      },
    });
    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: TEMPLATES_NEW_BUTTON })).toBeEnabled();
    });
    await userEvent.click(screen.getByRole('button', { name: TEMPLATES_NEW_BUTTON }));
    await userEvent.type(screen.getByLabelText('Name'), 'Friday Reels');
    await userEvent.click(screen.getByRole('button', { name: TEMPLATE_SUBMIT_CREATE }));

    await waitFor(() => {
      expect(apiPostMock).toHaveBeenCalledWith(
        '/templates',
        expect.objectContaining({ name: 'Friday Reels', brandId: BRAND_ID }),
      );
    });
  });
});
