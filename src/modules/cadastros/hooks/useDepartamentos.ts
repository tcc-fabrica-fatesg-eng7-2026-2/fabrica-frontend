import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { departamentosApi } from '../api/departamentosApi';
import type {
  CreateDepartamentoRequest,
  DepartamentoListParams,
  UpdateDepartamentoRequest,
} from '../types/cadastros.types';

export const DEPARTAMENTOS_KEYS = {
  all: ['cadastros', 'departamentos'] as const,
  list: (params: DepartamentoListParams) =>
    ['cadastros', 'departamentos', 'list', params] as const,
};

export function useDepartamentosList(params: DepartamentoListParams, enabled = true) {
  return useQuery({
    queryKey: DEPARTAMENTOS_KEYS.list(params),
    queryFn: ({ signal }) => departamentosApi.list(params, signal),
    enabled,
  });
}

export function useCreateDepartamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDepartamentoRequest) => departamentosApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DEPARTAMENTOS_KEYS.all }),
  });
}

export function useUpdateDepartamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateDepartamentoRequest }) =>
      departamentosApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DEPARTAMENTOS_KEYS.all }),
  });
}

export function useDeactivateDepartamento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => departamentosApi.deactivate(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DEPARTAMENTOS_KEYS.all }),
  });
}
