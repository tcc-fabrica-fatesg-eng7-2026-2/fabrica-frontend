import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { instrumentadoresApi } from '../api/instrumentadoresApi';
import type {
  CreateInstrumentadorRequest,
  InstrumentadorListParams,
  UpdateInstrumentadorRequest,
} from '../types/iam.types';

export const INSTRUMENTADORES_KEYS = {
  all: ['iam', 'instrumentadores'] as const,
  list: (params: InstrumentadorListParams) => ['iam', 'instrumentadores', 'list', params] as const,
  detail: (id: string) => ['iam', 'instrumentadores', 'detail', id] as const,
};

export function useInstrumentadoresList(params: InstrumentadorListParams) {
  return useQuery({
    queryKey: INSTRUMENTADORES_KEYS.list(params),
    queryFn: ({ signal }) => instrumentadoresApi.list(params, signal),
  });
}

export function useInstrumentadorDetail(id: string | null) {
  return useQuery({
    queryKey: INSTRUMENTADORES_KEYS.detail(id ?? ''),
    queryFn: ({ signal }) => instrumentadoresApi.getById(id!, signal),
    enabled: Boolean(id),
  });
}

export function useCreateInstrumentador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInstrumentadorRequest) => instrumentadoresApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSTRUMENTADORES_KEYS.all });
    },
  });
}

export function useUpdateInstrumentador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateInstrumentadorRequest }) =>
      instrumentadoresApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSTRUMENTADORES_KEYS.all });
    },
  });
}

export function useDeactivateInstrumentador() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => instrumentadoresApi.deactivate(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: INSTRUMENTADORES_KEYS.all });
    },
  });
}
