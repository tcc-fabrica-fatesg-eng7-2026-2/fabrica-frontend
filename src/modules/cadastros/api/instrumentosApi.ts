import { httpClient } from '../../../shared/http/httpClient';
import type {
  CreateInstrumentoRequest,
  ImportacaoRelatorio,
  Instrumento,
  InstrumentoListParams,
  PageResponse,
  UpdateInstrumentoRequest,
} from '../types/cadastros.types';

export const instrumentosApi = {
  list(params: InstrumentoListParams, signal?: AbortSignal): Promise<PageResponse<Instrumento>> {
    return httpClient.request<PageResponse<Instrumento>>('/api/v1/instrumentos', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Instrumento> {
    return httpClient.request<Instrumento>(`/api/v1/instrumentos/${encodeURIComponent(id)}`, {
      signal,
    });
  },
  create(payload: CreateInstrumentoRequest): Promise<Instrumento> {
    return httpClient.request<Instrumento>('/api/v1/instrumentos', {
      method: 'POST',
      body: payload,
    });
  },
  update(id: string, payload: UpdateInstrumentoRequest): Promise<Instrumento> {
    return httpClient.request<Instrumento>(`/api/v1/instrumentos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  deactivate(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/instrumentos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
  importFile(file: File, filialId?: string): Promise<ImportacaoRelatorio> {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.request<ImportacaoRelatorio>('/api/v1/instrumentos/importacao', {
      method: 'POST',
      body: formData,
      query: filialId ? { filialId } : undefined,
    });
  },
};
