import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { integracoesApi } from '../api/integracoesApi';
import type { IntegracaoLogsFilters, IntegracaoStatusFilters } from '../types/integracoes.types';

export const integracoesKeys = {
  all: ['integracoes'] as const,
  status: (filters: IntegracaoStatusFilters) =>
    [...integracoesKeys.all, 'status', filters] as const,
  logs: (filters: IntegracaoLogsFilters) => [...integracoesKeys.all, 'logs', filters] as const,
};

export function useIntegracoesStatus(filters: IntegracaoStatusFilters) {
  return useQuery({
    queryKey: integracoesKeys.status(filters),
    queryFn: ({ signal }) => integracoesApi.listarStatus(filters, signal),
  });
}

export function useIntegracoesLogs(filters: IntegracaoLogsFilters) {
  return useQuery({
    queryKey: integracoesKeys.logs(filters),
    queryFn: ({ signal }) => integracoesApi.listarLogs(filters, signal),
  });
}

export function useSincronizarIntegracoes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => integracoesApi.sincronizar(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: integracoesKeys.all });
    },
  });
}
