import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:3000'),
  VITE_APP_VERSION: z.string().min(1).default('0.0.0'),
  VITE_APP_ENV: z.enum(['development', 'test', 'production']).default('development'),
  VITE_SUPABASE_URL: z.string().url().default('http://localhost:54321'),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).default('placeholder-anon-key'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid VITE_* env vars:', parsed.error.flatten().fieldErrors);
  throw new Error('Environment validation failed');
}

export const env = Object.freeze(parsed.data);
export type Env = typeof env;
