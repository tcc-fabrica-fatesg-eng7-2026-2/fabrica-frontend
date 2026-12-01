import { httpClient } from '../../../shared/http/httpClient';
import type {
  MonitoramentoExecucaoResponse,
  PageResponse,
  PainelListParams,
  PainelVencimentoItem,
  UpdateCronogramaRequest,
} from '../types/scheduling.types';

export const painelApi = {
  listVencimentos(
    params: PainelListParams,
    signal?: AbortSignal
  ): Promise<PageResponse<PainelVencimentoItem>> {
    return httpClient.request<PageResponse<PainelVencimentoItem>>('/api/v1/painel/vencimentos', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },

  updateCronograma(
    instrumentoId: string,
    payload: UpdateCronogramaRequest
  ): Promise<PainelVencimentoItem> {
    return httpClient.request<PainelVencimentoItem>(
      `/api/v1/instrumentos/${encodeURIComponent(instrumentoId)}/cronograma`,
      {
        method: 'PUT',
        body: payload,
      }
    );
  },

  executarMonitoramento(): Promise<MonitoramentoExecucaoResponse> {
    return httpClient.request<MonitoramentoExecucaoResponse>('/api/v1/monitoramento/executar', {
      method: 'POST',
    });
  },
};
