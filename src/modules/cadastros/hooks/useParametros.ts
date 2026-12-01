import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { parametrosApi } from '../api/parametrosApi';
import type { UpsertParametroValorRequest } from '../types/cadastros.types';

export const PARAMETROS_KEYS = {
  all: ['cadastros', 'parametros'] as const,
  list: (filialId?: string) => ['cadastros', 'parametros', 'list', filialId ?? 'default'] as const,
};

export function useParametrosList(filialId?: string) {
  return useQuery({
    queryKey: PARAMETROS_KEYS.list(filialId),
    queryFn: ({ signal }) => parametrosApi.list(filialId, signal),
  });
}

export function useUpsertParametro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ chave, payload }: { chave: string; payload: UpsertParametroValorRequest }) =>
      parametrosApi.upsert(chave, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: PARAMETROS_KEYS.all }),
  });
}
