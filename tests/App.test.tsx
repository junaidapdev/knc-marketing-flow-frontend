import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { apiGetMock, resetApiMocks } from './helpers/apiMock';
import { App } from '../src/App';
import { HOME_GREETING_PREFIX, LOGIN_TITLE } from '../src/constants/copy';

describe('<App />', () => {
  beforeEach(() => {
    resetAuthMocks();
    resetApiMocks();
    apiGetMock.mockResolvedValue({ data: [] });
    window.history.pushState({}, '', '/');
  });

  it('redirects unauthenticated users to the login page', async () => {
    setSession(null);
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: LOGIN_TITLE })).toBeInTheDocument();
    });
  });

  it('greets the authenticated user on the home page', async () => {
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
    render(<App />);

    await waitFor(() => {
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading.textContent).toContain(HOME_GREETING_PREFIX);
      expect(heading.textContent).toContain('AMMAR');
    });
  });
});
