import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { instrumentosApi } from '../api/instrumentosApi';
import type {
  CreateInstrumentoRequest,
  InstrumentoListParams,
  UpdateInstrumentoRequest,
} from '../types/cadastros.types';

export const INSTRUMENTOS_KEYS = {
  all: ['cadastros', 'instrumentos'] as const,
  list: (params: InstrumentoListParams) => ['cadastros', 'instrumentos', 'list', params] as const,
  detail: (id: string) => ['cadastros', 'instrumentos', 'detail', id] as const,
};

export function useInstrumentosList(params: InstrumentoListParams) {
  return useQuery({
    queryKey: INSTRUMENTOS_KEYS.list(params),
    queryFn: ({ signal }) => instrumentosApi.list(params, signal),
  });
}

export function useInstrumentoDetail(id: string | null) {
  return useQuery({
    queryKey: INSTRUMENTOS_KEYS.detail(id ?? ''),
    queryFn: ({ signal }) => instrumentosApi.getById(id!, signal),
    enabled: Boolean(id),
  });
}

export function useCreateInstrumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInstrumentoRequest) => instrumentosApi.create(payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: INSTRUMENTOS_KEYS.all }),
  });
}

export function useUpdateInstrumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateInstrumentoRequest }) =>
      instrumentosApi.update(id, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: INSTRUMENTOS_KEYS.all }),
  });
}

export function useDeactivateInstrumento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => instrumentosApi.deactivate(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: INSTRUMENTOS_KEYS.all }),
  });
}

export function useImportInstrumentos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, filialId }: { file: File; filialId?: string }) =>
      instrumentosApi.importFile(file, filialId),
    onSuccess: () => void qc.invalidateQueries({ queryKey: INSTRUMENTOS_KEYS.all }),
  });
}
