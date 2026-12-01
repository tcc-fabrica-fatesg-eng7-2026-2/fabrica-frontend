import { httpClient } from '../../../shared/http/httpClient';
import type {
  AuthTokens,
  HealthStatus,
  Instrumentador,
  LoginRequest,
  RefreshTokenRequest,
} from '../types/iam.types';

export const authApi = {
  getHealth(signal?: AbortSignal): Promise<HealthStatus> {
    return httpClient.request<HealthStatus>('/api/v1/health', {
      method: 'GET',
      skipAuth: true,
      skipRefresh: true,
      signal,
    });
  },

  login(payload: LoginRequest): Promise<AuthTokens> {
    return httpClient.request<AuthTokens>('/api/v1/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  refresh(payload: RefreshTokenRequest): Promise<AuthTokens> {
    return httpClient.request<AuthTokens>('/api/v1/auth/refresh', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  getMe(signal?: AbortSignal): Promise<Instrumentador> {
    return httpClient.request<Instrumentador>('/api/v1/auth/me', {
      method: 'GET',
      signal,
    });
  },
};
