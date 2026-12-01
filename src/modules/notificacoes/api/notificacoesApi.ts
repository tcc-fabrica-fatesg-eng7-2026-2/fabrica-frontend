import { httpClient } from '../../../shared/http/httpClient';
import type { PageResponse } from '../../agendamentos/types/scheduling.types';
import type {
  CanalNotificacao,
  CanalNotificacaoFilters,
  CanalNotificacaoPayload,
  Notificacao,
  NotificacaoFilters,
} from '../types/notificacoes.types';

export const notificacoesApi = {
  listarNotificacoes(
    filters: NotificacaoFilters = {},
    signal?: AbortSignal
  ): Promise<PageResponse<Notificacao>> {
    return httpClient.request<PageResponse<Notificacao>>('/api/v1/notificacoes', {
      method: 'GET',
      query: {
        filialId: filters.filialId || undefined,
        canal: filters.canal || undefined,
        status: filters.status || undefined,
        tipoEvento: filters.tipoEvento || undefined,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
      },
      signal,
    });
  },

  reenviarNotificacao(id: string): Promise<Notificacao> {
    return httpClient.request<Notificacao>(
      `/api/v1/notificacoes/${encodeURIComponent(id)}/reenviar`,
      { method: 'POST' }
    );
  },

  listarCanais(
    filters: CanalNotificacaoFilters = {},
    signal?: AbortSignal
  ): Promise<PageResponse<CanalNotificacao>> {
    return httpClient.request<PageResponse<CanalNotificacao>>('/api/v1/canais-notificacao', {
      method: 'GET',
      query: {
        filialId: filters.filialId || undefined,
        ativo: filters.ativo === 'true' ? true : filters.ativo === 'false' ? false : undefined,
        page: filters.page ?? 0,
        size: filters.size ?? 20,
      },
      signal,
    });
  },

  criarCanal(payload: CanalNotificacaoPayload): Promise<CanalNotificacao> {
    return httpClient.request<CanalNotificacao>('/api/v1/canais-notificacao', {
      method: 'POST',
      body: payload,
    });
  },

  atualizarCanal(id: string, payload: CanalNotificacaoPayload): Promise<CanalNotificacao> {
    return httpClient.request<CanalNotificacao>(
      `/api/v1/canais-notificacao/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: payload,
      }
    );
  },

  inativarCanal(id: string): Promise<void> {
    return httpClient.request<void>(`/api/v1/canais-notificacao/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
