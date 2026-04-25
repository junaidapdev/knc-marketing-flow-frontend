import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../config/env';
import { ERRORS } from '../constants/errors';
import type { ApiFailure, ApiResponse } from '../types/api/envelope';

const AUTH_TOKEN_KEY = 'mf.authToken';

export class ApiError extends Error {
  readonly code: string;
  readonly details?: unknown;
  readonly status?: number;
  readonly requestId?: string;

  constructor(
    code: string,
    message: string,
    options: { details?: unknown; status?: number; requestId?: string } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = options.details;
    this.status = options.status;
    this.requestId = options.requestId;
  }
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function attachAuth(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
  const token = getAuthToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
}

function isEnvelope(value: unknown): value is ApiResponse<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    typeof (value as { success: unknown }).success === 'boolean'
  );
}

function toApiError(failure: ApiFailure, status?: number): ApiError {
  return new ApiError(failure.error.code, failure.error.message, {
    details: failure.error.details,
    status,
    requestId: failure.meta?.requestId,
  });
}

export function createApiClient(baseURL: string = env.VITE_API_BASE_URL): AxiosInstance {
  const instance = axios.create({
    baseURL,
    headers: { 'Content-Type': 'application/json' },
  });

  instance.interceptors.request.use(attachAuth);

  instance.interceptors.response.use(
    (response) => {
      const body: unknown = response.data;
      if (!isEnvelope(body)) {
        return response;
      }
      if (body.success) {
        response.data = body.data;
        return response;
      }
      throw toApiError(body, response.status);
    },
    (error: unknown) => {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof AxiosError) {
        const body: unknown = error.response?.data;
        if (isEnvelope(body) && !body.success) {
          throw toApiError(body, error.response?.status);
        }
        if (!error.response) {
          throw new ApiError(ERRORS.NETWORK.code, ERRORS.NETWORK.message);
        }
        throw new ApiError(ERRORS.UNEXPECTED.code, ERRORS.UNEXPECTED.message, {
          status: error.response.status,
        });
      }
      throw new ApiError(ERRORS.UNEXPECTED.code, ERRORS.UNEXPECTED.message);
    },
  );

  return instance;
}

export const api = createApiClient();
