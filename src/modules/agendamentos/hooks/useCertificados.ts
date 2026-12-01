import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { certificadosApi } from '../api/certificadosApi';
import type {
  CertificadoListParams,
  ValidarCertificadoRequest,
} from '../types/scheduling.types';
import { AGENDAMENTOS_KEYS } from './useAgendamentos';
import { PAINEL_KEYS } from './usePainel';

export const CERTIFICADOS_KEYS = {
  all: ['scheduling', 'certificados'] as const,
  list: (params: CertificadoListParams) => ['scheduling', 'certificados', 'list', params] as const,
  detail: (id: string) => ['scheduling', 'certificados', 'detail', id] as const,
};

export function useCertificadosList(params: CertificadoListParams) {
  return useQuery({
    queryKey: CERTIFICADOS_KEYS.list(params),
    queryFn: ({ signal }) => certificadosApi.list(params, signal),
  });
}

export function useCertificadoDetail(id: string | null) {
  return useQuery({
    queryKey: CERTIFICADOS_KEYS.detail(id ?? ''),
    queryFn: ({ signal }) => certificadosApi.getById(id!, signal),
    enabled: Boolean(id),
  });
}

export function useValidarCertificado() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ValidarCertificadoRequest }) =>
      certificadosApi.validar(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CERTIFICADOS_KEYS.all });
      void qc.invalidateQueries({ queryKey: AGENDAMENTOS_KEYS.all });
      void qc.invalidateQueries({ queryKey: PAINEL_KEYS.all });
    },
  });
}
