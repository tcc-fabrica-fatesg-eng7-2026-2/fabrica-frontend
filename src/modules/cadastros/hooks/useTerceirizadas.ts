import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { terceirizadasApi } from '../api/terceirizadasApi';
import type {
  CreateTerceirizadaRequest,
  TerceirizadaListParams,
  UpdateTerceirizadaRequest,
} from '../types/cadastros.types';

export const TERCEIRIZADAS_KEYS = {
  all: ['cadastros', 'terceirizadas'] as const,
  list: (params: TerceirizadaListParams) =>
    ['cadastros', 'terceirizadas', 'list', params] as const,
};

export function useTerceirizadasList(params: TerceirizadaListParams) {
  return useQuery({
    queryKey: TERCEIRIZADAS_KEYS.list(params),
    queryFn: ({ signal }) => terceirizadasApi.list(params, signal),
  });
}

export function useCreateTerceirizada() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTerceirizadaRequest) => terceirizadasApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: TERCEIRIZADAS_KEYS.all }),
  });
}

export function useUpdateTerceirizada() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTerceirizadaRequest }) =>
      terceirizadasApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: TERCEIRIZADAS_KEYS.all }),
  });
}

export function useDeactivateTerceirizada() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => terceirizadasApi.deactivate(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: TERCEIRIZADAS_KEYS.all }),
  });
}
