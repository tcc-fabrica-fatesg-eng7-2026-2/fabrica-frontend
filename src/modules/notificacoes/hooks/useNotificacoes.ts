import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificacoesApi } from '../api/notificacoesApi';
import type {
  CanalNotificacaoFilters,
  CanalNotificacaoPayload,
  NotificacaoFilters,
} from '../types/notificacoes.types';

export const notificacoesKeys = {
  all: ['notificacoes'] as const,
  historico: (filters: NotificacaoFilters) =>
    [...notificacoesKeys.all, 'historico', filters] as const,
  canais: (filters: CanalNotificacaoFilters) =>
    [...notificacoesKeys.all, 'canais', filters] as const,
};

export function useNotificacoes(filters: NotificacaoFilters) {
  return useQuery({
    queryKey: notificacoesKeys.historico(filters),
    queryFn: ({ signal }) => notificacoesApi.listarNotificacoes(filters, signal),
  });
}

export function useReenviarNotificacao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificacoesApi.reenviarNotificacao(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificacoesKeys.all });
    },
  });
}

export function useCanaisNotificacao(filters: CanalNotificacaoFilters) {
  return useQuery({
    queryKey: notificacoesKeys.canais(filters),
    queryFn: ({ signal }) => notificacoesApi.listarCanais(filters, signal),
  });
}

export function useCreateCanalNotificacao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CanalNotificacaoPayload) => notificacoesApi.criarCanal(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificacoesKeys.all });
    },
  });
}

export function useUpdateCanalNotificacao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CanalNotificacaoPayload }) =>
      notificacoesApi.atualizarCanal(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificacoesKeys.all });
    },
  });
}

export function useDeactivateCanalNotificacao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificacoesApi.inativarCanal(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificacoesKeys.all });
    },
  });
}
