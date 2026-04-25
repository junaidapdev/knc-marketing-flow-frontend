import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';
import { env } from '../config/env';

type AuthClient = SupabaseClient;

function createSupabaseClient(): AuthClient {
  return createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      storageKey: 'mf.supabase.auth',
    },
  });
}

export const supabase: AuthClient = createSupabaseClient();

export type { Session, User };

export async function signInWithPassword(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.session) throw new Error('Sign-in returned no session');
  return data.session;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export type AuthChangeHandler = (session: Session | null) => void;

export function onAuthStateChange(handler: AuthChangeHandler): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    handler(session);
  });
  return () => subscription.unsubscribe();
}
