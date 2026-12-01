import { httpClient } from '../../../shared/http/httpClient';
import type {
  CreateDepartamentoRequest,
  Departamento,
  DepartamentoListParams,
  PageResponse,
  UpdateDepartamentoRequest,
} from '../types/cadastros.types';

export const departamentosApi = {
  list(params: DepartamentoListParams, signal?: AbortSignal): Promise<PageResponse<Departamento>> {
    return httpClient.request<PageResponse<Departamento>>('/api/v1/departamentos', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Departamento> {
    return httpClient.request<Departamento>(`/api/v1/departamentos/${encodeURIComponent(id)}`, {
      signal,
    });
  },
  create(payload: CreateDepartamentoRequest): Promise<Departamento> {
    return httpClient.request<Departamento>('/api/v1/departamentos', {
      method: 'POST',
      body: payload,
    });
  },
  update(id: string, payload: UpdateDepartamentoRequest): Promise<Departamento> {
    return httpClient.request<Departamento>(`/api/v1/departamentos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  deactivate(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/departamentos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
