import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { filiaisApi } from '../api/filiaisApi';
import type {
  CreateFilialRequest,
  FilialListParams,
  UpdateFilialRequest,
} from '../types/cadastros.types';

export const FILIAIS_KEYS = {
  all: ['cadastros', 'filiais'] as const,
  list: (params: FilialListParams) => ['cadastros', 'filiais', 'list', params] as const,
};

export function useFiliaisList(params: FilialListParams) {
  return useQuery({
    queryKey: FILIAIS_KEYS.list(params),
    queryFn: ({ signal }) => filiaisApi.list(params, signal),
  });
}

export function useCreateFilial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFilialRequest) => filiaisApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: FILIAIS_KEYS.all }),
  });
}

export function useUpdateFilial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateFilialRequest }) =>
      filiaisApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: FILIAIS_KEYS.all }),
  });
}

export function useDeactivateFilial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => filiaisApi.deactivate(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: FILIAIS_KEYS.all }),
  });
}
