// Tipos derivados de specs/004-integracoes-notificacoes/data-model.md e IntegracaoController.java

export type StatusIntegracao =
  | 'PENDENTE'
  | 'AGENDADA'
  | 'CERTIFICADO_COLETADO'
  | 'FALHA_ENVIO';

export type TipoOperacaoIntegracao =
  | 'BOOKING_SENT'
  | 'BOOKING_FAILED'
  | 'POLLING_CHECK'
  | 'CERTIFICATE_COLLECTED'
  | 'POLLING_ERROR'
  | 'ERP_EXPORT_AUDIT';

export interface IntegracaoCalibracao {
  id: string;
  agendamentoId: string;
  filialId: string;
  instrumentoId: string;
  instrumentoTag: string;
  externalEquipmentId: string | null;
  externalCalibrationId: string | null;
  status: StatusIntegracao;
  tentativas: number;
  ultimoErro: string | null;
  numeroCertificadoColetado: string | null;
  ultimaConsultaEm: string | null;
  coletadoEm: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LogIntegracao {
  id: string;
  filialId: string;
  agendamentoId: string | null;
  tipoOperacao: TipoOperacaoIntegracao;
  sucesso: boolean;
  codigoStatusExterno: number | null;
  mensagem: string;
  ocorridoEm: string;
}

export interface SincronizacaoResumo {
  consultadas: number;
  certificadosColetados: number;
  aindaPendentes: number;
  erros: number;
  executadoEm: string;
}

export interface IntegracaoStatusFilters {
  filialId?: string;
  agendamentoId?: string;
  status?: StatusIntegracao | '';
  page?: number;
  size?: number;
}

export interface IntegracaoLogsFilters {
  filialId?: string;
  agendamentoId?: string;
  tipoOperacao?: TipoOperacaoIntegracao | '';
  sucesso?: '' | 'true' | 'false';
  page?: number;
  size?: number;
}
