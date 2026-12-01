import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { painelApi } from '../api/painelApi';
import type { PainelListParams, UpdateCronogramaRequest } from '../types/scheduling.types';
import { AGENDAMENTOS_KEYS } from './useAgendamentos';

export const PAINEL_KEYS = {
  all: ['scheduling', 'painel'] as const,
  list: (params: PainelListParams) => ['scheduling', 'painel', 'list', params] as const,
};

export function usePainelVencimentos(params: PainelListParams) {
  return useQuery({
    queryKey: PAINEL_KEYS.list(params),
    queryFn: ({ signal }) => painelApi.listVencimentos(params, signal),
  });
}

export function useUpdateCronograma() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      instrumentoId,
      payload,
    }: {
      instrumentoId: string;
      payload: UpdateCronogramaRequest;
    }) => painelApi.updateCronograma(instrumentoId, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: PAINEL_KEYS.all }),
  });
}

export function useExecutarMonitoramento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => painelApi.executarMonitoramento(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: PAINEL_KEYS.all });
      void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all });
    },
  });
}
