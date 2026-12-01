import { httpClient, type BlobResponse } from '../../../shared/http/httpClient';
import type {
  Certificado,
  CertificadoListParams,
  PageResponse,
  ValidarCertificadoRequest,
} from '../types/scheduling.types';

export const certificadosApi = {
  list(params: CertificadoListParams, signal?: AbortSignal): Promise<PageResponse<Certificado>> {
    return httpClient.request<PageResponse<Certificado>>('/api/v1/certificados', {
      method: 'GET',
      query: { ...params, page: params.page ?? 0, size: params.size ?? 20 },
      signal,
    });
  },
  getById(id: string, signal?: AbortSignal): Promise<Certificado> {
    return httpClient.request<Certificado>(`/api/v1/certificados/${encodeURIComponent(id)}`, {
      signal,
    });
  },
  validar(id: string, payload: ValidarCertificadoRequest): Promise<Certificado> {
    return httpClient.request<Certificado>(
      `/api/v1/certificados/${encodeURIComponent(id)}/validar`,
      { method: 'POST', body: payload }
    );
  },
  downloadPdf(agendamentoId: string): Promise<BlobResponse> {
    return httpClient.requestBlob(
      `/api/v1/integracoes/${encodeURIComponent(agendamentoId)}/certificado/pdf`
    );
  },
};
