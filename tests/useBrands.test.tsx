import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { apiGetMock, resetApiMocks } from './helpers/apiMock';
import { useBrands } from '../src/hooks/useBrands';
import type { Brand } from '../src/types/domain/brand';

const SAMPLE_BRANDS: Brand[] = [
  {
    id: 'b-1',
    name: 'Kayan Sweets',
    isActive: true,
    isHidden: false,
    accentColor: '#D4A017',
    createdAt: '2026-01-01T00:00:00Z',
  },
];

function wrapper(): {
  wrapper: React.FC<{ children: React.ReactNode }>;
  queryClient: QueryClient;
} {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { wrapper: Wrapper, queryClient };
}

describe('useBrands', () => {
  beforeEach(() => {
    resetApiMocks();
  });

  it('fetches brands through the api client and exposes the data', async () => {
    apiGetMock.mockResolvedValue({ data: SAMPLE_BRANDS });
    const { wrapper: Wrapper } = wrapper();

    const { result } = renderHook(() => useBrands(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual(SAMPLE_BRANDS);
    expect(apiGetMock).toHaveBeenCalledWith('/brands', {
      params: { includeInactive: false },
    });
  });

  it('serves cached data on remount without a second network call', async () => {
    apiGetMock.mockResolvedValue({ data: SAMPLE_BRANDS });
    const { wrapper: Wrapper, queryClient } = wrapper();

    const first = renderHook(() => useBrands(), { wrapper: Wrapper });
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));

    expect(apiGetMock).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(['brands', { includeInactive: false }])).toEqual(SAMPLE_BRANDS);

    const second = renderHook(() => useBrands(), { wrapper: Wrapper });
    await waitFor(() => expect(second.result.current.isSuccess).toBe(true));
    expect(second.result.current.data).toEqual(SAMPLE_BRANDS);
    // staleTime covers the refetch, so the call count should not increase.
    expect(apiGetMock).toHaveBeenCalledTimes(1);
  });
});
