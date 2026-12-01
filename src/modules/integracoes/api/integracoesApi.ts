import { httpClient } from '../../../shared/http/httpClient';
import type { PageResponse } from '../../agendamentos/types/scheduling.types';
import type {
  IntegracaoCalibracao,
  IntegracaoLogsFilters,
  IntegracaoStatusFilters,
  LogIntegracao,
  SincronizacaoResumo,
} from '../types/integracoes.types';

export const integracoesApi = {
  listarStatus(
    filters: IntegracaoStatusFilters = {},
    signal?: AbortSignal
  ): Promise<PageResponse<IntegracaoCalibracao>> {
    return httpClient.request<PageResponse<IntegracaoCalibracao>>('/api/v1/integracoes/status', {
      method: 'GET',
      query: {
        filialId: filters.filialId || undefined,
        agendamentoId: filters.agendamentoId || undefined,
        status: filters.status || undefined,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
      },
      signal,
    });
  },

  listarLogs(
    filters: IntegracaoLogsFilters = {},
    signal?: AbortSignal
  ): Promise<PageResponse<LogIntegracao>> {
    return httpClient.request<PageResponse<LogIntegracao>>('/api/v1/integracoes/logs', {
      method: 'GET',
      query: {
        filialId: filters.filialId || undefined,
        agendamentoId: filters.agendamentoId || undefined,
        tipoOperacao: filters.tipoOperacao || undefined,
        sucesso:
          filters.sucesso === 'true' ? true : filters.sucesso === 'false' ? false : undefined,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
      },
      signal,
    });
  },

  sincronizar(): Promise<SincronizacaoResumo> {
    return httpClient.request<SincronizacaoResumo>('/api/v1/integracoes/sincronizar', {
      method: 'POST',
    });
  },
};
