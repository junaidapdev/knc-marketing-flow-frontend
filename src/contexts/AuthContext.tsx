import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  getSession,
  onAuthStateChange,
  signInWithPassword,
  signOut as supabaseSignOut,
  type Session,
} from '../lib/auth';
import { setAuthToken } from '../lib/api';
import type { AuthenticatedUser } from '../types/domain/user';

export interface AuthContextValue {
  user: AuthenticatedUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function toUser(session: Session | null): AuthenticatedUser | null {
  if (!session?.user) return null;
  const email = session.user.email ?? '';
  return { id: session.user.id, email };
}

function syncToken(session: Session | null): void {
  setAuthToken(session?.access_token ?? null);
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void getSession()
      .then((session) => {
        if (cancelled) return;
        syncToken(session);
        setUser(toUser(session));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    const unsubscribe = onAuthStateChange((session) => {
      syncToken(session);
      setUser(toUser(session));
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    const session = await signInWithPassword(email, password);
    syncToken(session);
    setUser(toUser(session));
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    await supabaseSignOut();
    syncToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, signIn, signOut }),
    [user, isLoading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
