import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiGetMock, apiPostMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import MarketingPage from '../src/pages/Marketing';
import {
  MARKETING_KPI_FOLLOWERS,
  MARKETING_POSTS_TITLE,
  MARKETING_REFRESH,
  MARKETING_SYNC_FAILED,
  MARKETING_TITLE,
  MARKETING_TREND_TITLE,
} from '../src/constants/copy';

// Recharts uses ResizeObserver + SVG sizing which jsdom doesn't fully
// support. Stub ResponsiveContainer to render its children directly.
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 800, height: 320 }}>{children}</div>
    ),
  };
});

interface ApiResponses {
  kpis?: unknown;
  snapshots?: unknown;
  posts?: unknown;
  status?: unknown;
}

function mockApi(r: ApiResponses): void {
  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/social/kpis') return { data: r.kpis ?? [] };
    if (url === '/social/snapshots') return { data: r.snapshots ?? [] };
    if (url === '/social/posts') return { data: r.posts ?? [] };
    if (url === '/social/sync-status') {
      return {
        data: r.status ?? {
          lastSync: null,
          status: null,
          platform: null,
          error: null,
          lastByPlatform: [],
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
      <MemoryRouter initialEntries={['/marketing']}>
        <AuthProvider>
          <MarketingPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<MarketingPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('renders title, KPI followers labels, trend title, and posts title', async () => {
    mockApi({
      kpis: [
        {
          platform: 'tiktok',
          followers: 12345,
          capturedAt: '2026-04-20T00:00:00Z',
          delta7d: 100,
          delta30d: 500,
        },
        {
          platform: 'instagram',
          followers: 9999,
          capturedAt: '2026-04-20T00:00:00Z',
          delta7d: -25,
          delta30d: 200,
        },
        {
          platform: 'snapchat',
          followers: null,
          capturedAt: null,
          delta7d: null,
          delta30d: null,
        },
      ],
    });
    renderPage();

    await waitFor(() => {
      expect(screen.getByText(MARKETING_TITLE)).toBeInTheDocument();
    });
    await waitFor(() => {
      // 2 of 3 cards have followers; third is empty-state
      expect(screen.getAllByText(MARKETING_KPI_FOLLOWERS).length).toBe(2);
    });
    expect(screen.getByText(MARKETING_TREND_TITLE)).toBeInTheDocument();
    expect(screen.getByText(MARKETING_POSTS_TITLE)).toBeInTheDocument();
    // Formatted follower number with locale comma
    expect(screen.getByText('12,345')).toBeInTheDocument();
    // Up arrow on positive delta and down arrow on negative
    expect(screen.getByText(/↑\s*100/)).toBeInTheDocument();
    expect(screen.getByText(/↓\s*25/)).toBeInTheDocument();
  });

  it('shows the failed-sync banner when the latest log is failed', async () => {
    mockApi({
      status: {
        lastSync: '2026-04-22T10:00:00Z',
        status: 'failed',
        platform: 'snapchat',
        error: 'boom',
        lastByPlatform: [
          { platform: 'snapchat', status: 'failed', finishedAt: null, error: 'boom' },
          {
            platform: 'tiktok',
            status: 'success',
            finishedAt: '2026-04-22T09:55:00Z',
            error: null,
          },
        ],
      },
    });
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(MARKETING_SYNC_FAILED)).toBeInTheDocument();
    });
  });

  it('triggers /social/refresh when the user clicks "Refresh now"', async () => {
    mockApi({});
    apiPostMock.mockResolvedValue({
      data: { successCount: 3, failedCount: 0, totalPostsUpserted: 30 },
    });
    renderPage();

    const button = await screen.findByRole('button', { name: MARKETING_REFRESH });
    await userEvent.click(button);

    await waitFor(() => {
      expect(apiPostMock).toHaveBeenCalledWith('/social/refresh');
    });
  });
});
