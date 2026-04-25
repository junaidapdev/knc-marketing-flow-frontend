import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetAuthMocks, setSession } from './helpers/authMock';
import { AuthProvider } from '../src/contexts/AuthContext';
import { Login } from '../src/pages/Login';
import {
  LOGIN_EMAIL_LABEL,
  LOGIN_PASSWORD_LABEL,
  LOGIN_SUBMIT,
  LOGIN_TITLE,
} from '../src/constants/copy';

function renderLogin(): void {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('<Login />', () => {
  beforeEach(() => {
    resetAuthMocks();
    setSession(null);
  });

  it('renders the login form with title, fields, and submit button', async () => {
    renderLogin();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: LOGIN_TITLE })).toBeInTheDocument();
    });

    expect(screen.getByLabelText(LOGIN_EMAIL_LABEL)).toBeInTheDocument();
    expect(screen.getByLabelText(LOGIN_PASSWORD_LABEL)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: LOGIN_SUBMIT })).toBeInTheDocument();
  });
});
