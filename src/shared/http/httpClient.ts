import { getApiBaseUrl } from '../config/env';
import { sessionStorageService } from '../../modules/iam/storage/sessionStorage';
import type { AuthTokens } from '../../modules/iam/types/iam.types';
import { ApiProblemError, type ProblemDetail } from './problemDetail';

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  skipRefresh?: boolean;
  signal?: AbortSignal;
}

export interface HttpClientConfig {
  baseUrl?: string;
  onSessionExpired?: () => void;
}

export interface BlobResponse {
  blob: Blob;
  filename: string | null;
  correlationId: string;
}

function extractFilename(contentDisposition: string | null): string | null {
  if (!contentDisposition) return null;
  const utf8Match = /filename\*=UTF-8''([^;\n]+)/i.exec(contentDisposition);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }
  const simpleMatch = /filename="?([^";\n]+)"?/i.exec(contentDisposition);
  return simpleMatch?.[1]?.trim() ?? null;
}

function toSafeAbortSignal(signal?: AbortSignal): AbortSignal | undefined {
  if (!signal) return undefined;
  try {
    new Request('http://localhost', { signal });
    return signal;
  } catch {
    return undefined;
  }
}

function generateCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `corr-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function parseErrorResponse(response: Response, fallbackCorrelationId: string): Promise<ApiProblemError> {
  const correlationId = response.headers.get('X-Correlation-Id') ?? fallbackCorrelationId;
  const contentType = response.headers.get('Content-Type') ?? '';

  if (contentType.includes('application/problem+json') || contentType.includes('application/json')) {
    try {
      const payload = (await response.json()) as Partial<ProblemDetail>;
      return new ApiProblemError({
        type: payload.type ?? 'about:blank',
        title: payload.title ?? response.statusText ?? 'Erro na operação',
        status: typeof payload.status === 'number' ? payload.status : response.status,
        detail:
          payload.detail ??
          payload.title ??
          `Erro HTTP ${response.status} ao processar a solicitação.`,
        instance: payload.instance,
        errors: Array.isArray(payload.errors) ? payload.errors : [],
        correlationId,
      });
    } catch {
      // Fallback abaixo quando corpo JSON estiver invalido
    }
  }

  return new ApiProblemError({
    type: 'about:blank',
    title: response.statusText || 'Erro na operação',
    status: response.status,
    detail: `Não foi possível concluir a operação (HTTP ${response.status}).`,
    correlationId,
  });
}

export function createHttpClient(config: HttpClientConfig = {}) {
  const baseUrl = (config.baseUrl ?? getApiBaseUrl()).replace(/\/+$/, '');
  let onSessionExpiredHandler = config.onSessionExpired;
  let activeRefreshPromise: Promise<AuthTokens> | null = null;

  function setOnSessionExpired(handler: (() => void) | undefined): void {
    onSessionExpiredHandler = handler;
  }

  async function executeRefresh(): Promise<AuthTokens> {
    if (activeRefreshPromise) {
      return activeRefreshPromise;
    }

    const refreshToken = sessionStorageService.getRefreshToken();
    if (!refreshToken) {
      throw new ApiProblemError({
        type: 'about:blank',
        title: 'Sessão expirada',
        status: 401,
        detail: 'Sua sessão expirou. Faça login novamente.',
      });
    }

    const correlationId = generateCorrelationId();
    activeRefreshPromise = (async () => {
      let response: Response;
      try {
        response = await fetch(buildUrl(baseUrl, '/api/v1/auth/refresh'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
          },
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        throw new ApiProblemError({
          type: 'about:blank',
          title: 'Falha de comunicação',
          status: 0,
          detail: 'Não foi possível renovar a sessão devido a erro de rede.',
          correlationId,
        });
      }

      if (!response.ok) {
        throw await parseErrorResponse(response, correlationId);
      }

      const tokens = (await response.json()) as AuthTokens;
      sessionStorageService.setTokens(tokens);
      return tokens;
    })();

    try {
      return await activeRefreshPromise;
    } finally {
      activeRefreshPromise = null;
    }
  }

  async function request<T>(path: string, options: HttpRequestOptions = {}, isRetry = false): Promise<T> {
    const correlationId = generateCorrelationId();
    const headers: Record<string, string> = {
      'X-Correlation-Id': correlationId,
      ...options.headers,
    };

    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    if (options.body !== undefined && !isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (!options.skipAuth) {
      const token = sessionStorageService.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let response: Response;
    try {
      const safeSignal = toSafeAbortSignal(options.signal);
      response = await fetch(buildUrl(baseUrl, path, options.query), {
        method: options.method ?? 'GET',
        headers,
        body:
          options.body === undefined
            ? undefined
            : isFormData
              ? (options.body as FormData)
              : JSON.stringify(options.body),
        ...(safeSignal ? { signal: safeSignal } : {}),
      });
    } catch {
      throw new ApiProblemError({
        type: 'about:blank',
        title: 'Falha de comunicação',
        status: 0,
        detail: 'Não foi possível conectar à plataforma. Verifique sua conexão e tente novamente.',
        correlationId,
      });
    }

    if (response.status === 401 && !options.skipAuth && !options.skipRefresh && !isRetry) {
      try {
        await executeRefresh();
        return await request<T>(path, options, true);
      } catch (refreshError) {
        sessionStorageService.clear();
        onSessionExpiredHandler?.();
        throw refreshError;
      }
    }

    if (!response.ok) {
      if (response.status === 401 && isRetry) {
        sessionStorageService.clear();
        onSessionExpiredHandler?.();
      }
      throw await parseErrorResponse(response, correlationId);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  async function requestBlob(
    path: string,
    options: HttpRequestOptions = {},
    isRetry = false
  ): Promise<BlobResponse> {
    const correlationId = generateCorrelationId();
    const headers: Record<string, string> = {
      'X-Correlation-Id': correlationId,
      ...options.headers,
    };

    if (!options.skipAuth) {
      const token = sessionStorageService.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let response: Response;
    try {
      const safeSignal = toSafeAbortSignal(options.signal);
      response = await fetch(buildUrl(baseUrl, path, options.query), {
        method: options.method ?? 'GET',
        headers,
        ...(safeSignal ? { signal: safeSignal } : {}),
      });
    } catch {
      throw new ApiProblemError({
        type: 'about:blank',
        title: 'Falha de comunicação',
        status: 0,
        detail: 'Não foi possível baixar o arquivo da plataforma.',
        correlationId,
      });
    }

    if (response.status === 401 && !options.skipAuth && !options.skipRefresh && !isRetry) {
      try {
        await executeRefresh();
        return await requestBlob(path, options, true);
      } catch (refreshError) {
        sessionStorageService.clear();
        onSessionExpiredHandler?.();
        throw refreshError;
      }
    }

    if (!response.ok) {
      if (response.status === 401 && isRetry) {
        sessionStorageService.clear();
        onSessionExpiredHandler?.();
      }
      throw await parseErrorResponse(response, correlationId);
    }

    const blob = await response.blob();
    return {
      blob,
      filename: extractFilename(response.headers.get('Content-Disposition')),
      correlationId: response.headers.get('X-Correlation-Id') ?? correlationId,
    };
  }

  return {
    request,
    requestBlob,
    setOnSessionExpired,
  };
}

export const httpClient = createHttpClient();
