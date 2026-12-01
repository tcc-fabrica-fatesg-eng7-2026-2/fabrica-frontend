import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { agendamentosApi } from '../api/agendamentosApi';
import type {
  AgendamentoListParams,
  AprovarAgendamentoRequest,
  CancelarAgendamentoRequest,
  CreateAgendamentoRequest,
} from '../types/scheduling.types';

export const AGENDAMENTOS_KEYS = {
  all: ['scheduling', 'agendamentos'] as const,
  list: (params: AgendamentoListParams) => ['scheduling', 'agendamentos', 'list', params] as const,
  detail: (id: string) => ['scheduling', 'agendamentos', 'detail', id] as const,
};

export function useAgendamentosList(params: AgendamentoListParams) {
  return useQuery({
    queryKey: AGENDAMENTOS_KEYS.list(params),
    queryFn: ({ signal }) => agendamentosApi.list(params, signal),
  });
}

export function useAgendamentoDetail(id: string | null) {
  return useQuery({
    queryKey: AGENDAMENTOS_KEYS.detail(id ?? ''),
    queryFn: ({ signal }) => agendamentosApi.getById(id!, signal),
    enabled: Boolean(id),
  });
}

export function useCreateAgendamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAgendamentoRequest) => agendamentosApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all }),
  });
}

export function useAprovarAgendamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AprovarAgendamentoRequest }) =>
      agendamentosApi.aprovar(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all }),
  });
}

export function useCancelarAgendamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CancelarAgendamentoRequest }) =>
      agendamentosApi.cancelar(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all }),
  });
}

export function useReenviarAgendamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => agendamentosApi.reenviar(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all }),
  });
}
