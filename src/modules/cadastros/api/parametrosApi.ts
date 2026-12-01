import { httpClient } from '../../../shared/http/httpClient';
import type {
  ParametroResolved,
  UpsertParametroValorRequest,
} from '../types/cadastros.types';

export const parametrosApi = {
  list(filialId?: string, signal?: AbortSignal): Promise<ParametroResolved[]> {
    return httpClient.request<ParametroResolved[]>('/api/v1/parametros', {
      method: 'GET',
      query: filialId ? { filialId } : undefined,
      signal,
    });
  },
  upsert(chave: string, payload: UpsertParametroValorRequest): Promise<ParametroResolved> {
    return httpClient.request<ParametroResolved>(
      `/api/v1/parametros/${encodeURIComponent(chave)}`,
      {
        method: 'PUT',
        body: payload,
      }
    );
  },
};
