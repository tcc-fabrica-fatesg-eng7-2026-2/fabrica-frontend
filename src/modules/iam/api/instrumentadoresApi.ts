import { httpClient } from '../../../shared/http/httpClient';
import type {
  CreateInstrumentadorRequest,
  Instrumentador,
  InstrumentadorListParams,
  InstrumentadorPageResponse,
  UpdateInstrumentadorRequest,
} from '../types/iam.types';

export const instrumentadoresApi = {
  list(params: InstrumentadorListParams, signal?: AbortSignal): Promise<InstrumentadorPageResponse> {
    return httpClient.request<InstrumentadorPageResponse>('/api/v1/instrumentadores', {
      method: 'GET',
      query: {
        filialId: params.filialId,
        ativo: params.ativo,
        role: params.role,
        q: params.q,
        page: params.page ?? 0,
        size: params.size ?? 20,
      },
      signal,
    });
  },

  getById(id: string, signal?: AbortSignal): Promise<Instrumentador> {
    return httpClient.request<Instrumentador>(`/api/v1/instrumentadores/${encodeURIComponent(id)}`, {
      method: 'GET',
      signal,
    });
  },

  create(payload: CreateInstrumentadorRequest): Promise<Instrumentador> {
    return httpClient.request<Instrumentador>('/api/v1/instrumentadores', {
      method: 'POST',
      body: payload,
    });
  },

  update(id: string, payload: UpdateInstrumentadorRequest): Promise<Instrumentador> {
    return httpClient.request<Instrumentador>(`/api/v1/instrumentadores/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  deactivate(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/instrumentadores/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
