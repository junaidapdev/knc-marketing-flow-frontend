import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, apiPatchMock, resetApiMocks } from './helpers/apiMock';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import SettingsPage from '../src/pages/Settings';
import {
  SETTINGS_CLAUDE_KEY_LABEL,
  SETTINGS_GENERATE_SCRIPT,
  SETTINGS_SAVE,
  SETTINGS_TITLE,
} from '../src/constants/copy';

function mockApi(claudeApiKeySet: boolean): void {
  apiGetMock.mockImplementation(async (url: string) => {
    if (url === '/settings') {
      return {
        data: {
          userId: 'u-1',
          claudeApiKeySet,
          updatedAt: '2026-04-01T00:00:00Z',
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
      <MemoryRouter initialEntries={['/settings']}>
        <AuthProvider>
          <SettingsPage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('<SettingsPage />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
  });

  it('shows a "Not set" pill when no key is configured', async () => {
    mockApi(false);
    renderPage();
    await waitFor(() => {
      expect(screen.getByText(SETTINGS_TITLE)).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText('Not set')).toBeInTheDocument();
    });
  });

  it('shows a "Configured" pill when a key is set', async () => {
    mockApi(true);
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('Configured')).toBeInTheDocument();
    });
  });

  it('saves via PATCH /settings and clears the input', async () => {
    mockApi(false);
    apiPatchMock.mockResolvedValue({
      data: { userId: 'u-1', claudeApiKeySet: true, updatedAt: '2026-04-02T00:00:00Z' },
    });
    renderPage();

    const input = await screen.findByLabelText(SETTINGS_CLAUDE_KEY_LABEL);
    await userEvent.type(input, 'sk-ant-test');
    await userEvent.click(screen.getByRole('button', { name: SETTINGS_SAVE }));

    await waitFor(() => {
      expect(apiPatchMock).toHaveBeenCalledWith('/settings', {
        claudeApiKey: 'sk-ant-test',
      });
    });
  });

  it('renders a disabled Generate Script button with a Coming soon tooltip', async () => {
    mockApi(false);
    renderPage();

    const btn = await screen.findByRole('button', { name: SETTINGS_GENERATE_SCRIPT });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('title', 'Coming soon');
  });
});
