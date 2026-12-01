import { httpClient } from '../../../shared/http/httpClient';
import type {
  CreateFilialRequest,
  Filial,
  FilialListParams,
  PageResponse,
  UpdateFilialRequest,
} from '../types/cadastros.types';

export const filiaisApi = {
  list(params: FilialListParams, signal?: AbortSignal): Promise<PageResponse<Filial>> {
    return httpClient.request<PageResponse<Filial>>('/api/v1/filiais', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Filial> {
    return httpClient.request<Filial>(`/api/v1/filiais/${encodeURIComponent(id)}`, { signal });
  },
  create(payload: CreateFilialRequest): Promise<Filial> {
    return httpClient.request<Filial>('/api/v1/filiais', { method: 'POST', body: payload });
  },
  update(id: string, payload: UpdateFilialRequest): Promise<Filial> {
    return httpClient.request<Filial>(`/api/v1/filiais/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  deactivate(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/filiais/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
