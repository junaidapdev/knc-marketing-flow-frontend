import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import { ProtectedRoute } from '../src/components/layout/ProtectedRoute';

function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div>home content</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>login page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('<ProtectedRoute />', () => {
  beforeEach(() => {
    resetAuthMocks();
  });

  it('redirects to /login when there is no session', async () => {
    setSession(null);
    renderAt('/');

    await waitFor(() => {
      expect(screen.getByText('login page')).toBeInTheDocument();
    });
    expect(screen.queryByText('home content')).not.toBeInTheDocument();
  });

  it('renders the protected content when the user is authenticated', async () => {
    setSession({ user: { id: 'u-1', email: 'ammar@example.com' } });
    renderAt('/');

    await waitFor(() => {
      expect(screen.getByText('home content')).toBeInTheDocument();
    });
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
  });
});
