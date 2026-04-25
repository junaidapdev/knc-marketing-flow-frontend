import { vi } from 'vitest';

const hoisted = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
  apiDelete: vi.fn(),
  setAuthTokenMock: vi.fn(),
  getAuthTokenMock: vi.fn(() => null),
}));

vi.mock('../../src/lib/api', async () => {
  const actual = await vi.importActual<typeof import('../../src/lib/api')>('../../src/lib/api');
  return {
    ...actual,
    api: {
      get: hoisted.apiGet,
      post: hoisted.apiPost,
      put: vi.fn(),
      delete: hoisted.apiDelete,
      patch: hoisted.apiPatch,
    },
    setAuthToken: hoisted.setAuthTokenMock,
    getAuthToken: hoisted.getAuthTokenMock,
  };
});

export const apiGetMock = hoisted.apiGet;
export const apiPostMock = hoisted.apiPost;
export const apiPatchMock = hoisted.apiPatch;
export const apiDeleteMock = hoisted.apiDelete;
export const setAuthTokenMock = hoisted.setAuthTokenMock;

export function resetApiMocks(): void {
  hoisted.apiGet.mockReset();
  hoisted.apiPost.mockReset();
  hoisted.apiPatch.mockReset();
  hoisted.apiDelete.mockReset();
  hoisted.setAuthTokenMock.mockReset();
}
