import { httpClient } from '../../../shared/http/httpClient';
import type {
  Agendamento,
  AgendamentoListParams,
  AprovarAgendamentoRequest,
  CancelarAgendamentoRequest,
  CreateAgendamentoRequest,
  PageResponse,
} from '../types/scheduling.types';

export const agendamentosApi = {
  list(params: AgendamentoListParams, signal?: AbortSignal): Promise<PageResponse<Agendamento>> {
    return httpClient.request<PageResponse<Agendamento>>('/api/v1/agendamentos', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Agendamento> {
    return httpClient.request<Agendamento>(`/api/v1/agendamentos/${encodeURIComponent(id)}`, {
      signal,
    });
  },
  create(payload: CreateAgendamentoRequest): Promise<Agendamento> {
    return httpClient.request<Agendamento>('/api/v1/agendamentos', {
      method: 'POST',
      body: payload,
    });
  },
  aprovar(id: string, payload: AprovarAgendamentoRequest): Promise<Agendamento> {
    return httpClient.request<Agendamento>(
      `/api/v1/agendamentos/${encodeURIComponent(id)}/aprovar`,
      { method: 'POST', body: payload }
    );
  },
  cancelar(id: string, payload: CancelarAgendamentoRequest): Promise<Agendamento> {
    return httpClient.request<Agendamento>(
      `/api/v1/agendamentos/${encodeURIComponent(id)}/cancelar`,
      { method: 'POST', body: payload }
    );
  },
  reenviar(id: string): Promise<Agendamento> {
    return httpClient.request<Agendamento>(
      `/api/v1/agendamentos/${encodeURIComponent(id)}/reenviar`,
      { method: 'POST' }
    );
  },
};
