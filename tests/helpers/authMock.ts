import { vi } from 'vitest';

const hoisted = vi.hoisted(() => {
  const sessionRef = { current: null as null | Record<string, unknown> };
  const onAuthCallbacks = new Set<(session: unknown) => void>();

  return {
    sessionRef,
    onAuthCallbacks,
    getSessionMock: vi.fn(async () => sessionRef.current),
    signInWithPasswordMock: vi.fn(),
    signOutMock: vi.fn(async () => undefined),
    onAuthStateChangeMock: vi.fn((cb: (session: unknown) => void) => {
      onAuthCallbacks.add(cb);
      return () => onAuthCallbacks.delete(cb);
    }),
  };
});

vi.mock('../../src/lib/auth', () => ({
  supabase: {},
  getSession: hoisted.getSessionMock,
  signInWithPassword: hoisted.signInWithPasswordMock,
  signOut: hoisted.signOutMock,
  onAuthStateChange: hoisted.onAuthStateChangeMock,
}));

export const getSessionMock = hoisted.getSessionMock;
export const signInWithPasswordMock = hoisted.signInWithPasswordMock;
export const signOutMock = hoisted.signOutMock;

export function setSession(session: null | { user: { id: string; email: string } }): void {
  hoisted.sessionRef.current = session ? { access_token: 'token', user: session.user } : null;
}

export function resetAuthMocks(): void {
  hoisted.sessionRef.current = null;
  hoisted.onAuthCallbacks.clear();
  hoisted.getSessionMock.mockClear();
  hoisted.signInWithPasswordMock.mockReset();
  hoisted.signOutMock.mockClear();
  hoisted.onAuthStateChangeMock.mockClear();
}
