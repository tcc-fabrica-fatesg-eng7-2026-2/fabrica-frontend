import { httpClient } from '../../../shared/http/httpClient';
import type {
  CreateTerceirizadaRequest,
  PageResponse,
  Terceirizada,
  TerceirizadaListParams,
  UpdateTerceirizadaRequest,
} from '../types/cadastros.types';

export const terceirizadasApi = {
  list(params: TerceirizadaListParams, signal?: AbortSignal): Promise<PageResponse<Terceirizada>> {
    return httpClient.request<PageResponse<Terceirizada>>('/api/v1/terceirizadas', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Terceirizada> {
    return httpClient.request<Terceirizada>(`/api/v1/terceirizadas/${encodeURIComponent(id)}`, {
      signal,
    });
  },
  create(payload: CreateTerceirizadaRequest): Promise<Terceirizada> {
    return httpClient.request<Terceirizada>('/api/v1/terceirizadas', {
      method: 'POST',
      body: payload,
    });
  },
  update(id: string, payload: UpdateTerceirizadaRequest): Promise<Terceirizada> {
    return httpClient.request<Terceirizada>(`/api/v1/terceirizadas/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  deactivate(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/terceirizadas/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
