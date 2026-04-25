import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';

const STALE_TIME_MS = 30_000;
const GC_TIME_MS = 5 * 60_000;
const DEFAULT_RETRY = 1;

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError) {
    const status = error.status ?? 0;
    const CLIENT_ERROR_MIN = 400;
    const CLIENT_ERROR_MAX = 499;
    if (status >= CLIENT_ERROR_MIN && status <= CLIENT_ERROR_MAX) {
      return false;
    }
  }
  return failureCount < DEFAULT_RETRY;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        gcTime: GC_TIME_MS,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
