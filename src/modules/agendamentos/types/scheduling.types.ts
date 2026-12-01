import type { PageMeta } from '../../iam/types/iam.types';

export type SituacaoPrazo = 'NO_PRAZO' | 'CALIBRAR' | 'ATRASADO' | 'SEM_CRONOGRAMA';
export type TipoOrigemAgendamento = 'AUTOMATICO' | 'MANUAL';
export type StatusAgendamento =
  | 'PENDENTE_APROVACAO'
  | 'SOLICITACAO_ENVIADA'
  | 'AGENDADO_TERCEIRIZADA'
  | 'AGUARDANDO_CERTIFICADO'
  | 'AGUARDANDO_VALIDACAO'
  | 'CONCLUIDO'
  | 'FALHA_INTEGRACAO'
  | 'CANCELADO';
export type StatusValidacaoCertificado = 'AGUARDANDO_VALIDACAO' | 'APROVADO' | 'REPROVADO';

export interface PageResponse<T> {
  data: T[];
  meta: PageMeta;
}

export interface PainelVencimentoItem {
  instrumentoId: string;
  filialId: string;
  departamentoId: string;
  departamentoNome: string | null;
  terceirizadaPadraoId: string | null;
  terceirizadaPadraoNome: string | null;
  tag: string;
  nome: string;
  classificacao: string | null;
  equipamentoCritico: boolean;
  periodicidadeDias: number;
  agendamentoAutomatico: boolean;
  dataUltimaCalibracao: string | null;
  dataProximaCalibracao: string | null;
  ultimoNumeroCertificado: string | null;
  diasParaVencimento: number | null;
  situacaoPrazo: SituacaoPrazo;
  possuiAgendamentoAberto: boolean;
}

export interface PainelListParams {
  filialId?: string;
  departamentoId?: string;
  situacaoPrazo?: SituacaoPrazo;
  equipamentoCritico?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export interface UpdateCronogramaRequest {
  dataUltimaCalibracao: string | null;
  dataProximaCalibracao: string | null;
  ultimoNumeroCertificado: string | null;
}

export interface MonitoramentoExecucaoResponse {
  instrumentosAnalisados: number;
  agendamentosCriadosAutomaticos: number;
  agendamentosCriadosPendentes: number;
  ignoradosJaAbertos: number;
  executadoEm: string;
}

export interface Agendamento {
  id: string;
  filialId: string;
  instrumentoId: string;
  instrumentoTag: string | null;
  instrumentoNome: string | null;
  terceirizadaId: string | null;
  terceirizadaNome: string | null;
  tipoOrigem: TipoOrigemAgendamento;
  status: StatusAgendamento;
  dataPrevista: string;
  aprovadoPorInstrumentadorId: string | null;
  aprovadoEm: string | null;
  externalCalibrationId: string | null;
  externalEquipmentId: string | null;
  motivoFalha: string | null;
  motivoCancelamento: string | null;
  observacao: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgendamentoListParams {
  filialId?: string;
  instrumentoId?: string;
  status?: StatusAgendamento;
  page?: number;
  size?: number;
}

export interface CreateAgendamentoRequest {
  instrumentoId: string;
  terceirizadaId?: string | null;
  dataPrevista: string;
  enviarImediatamente?: boolean;
  observacao?: string | null;
}

export interface AprovarAgendamentoRequest {
  terceirizadaId?: string | null;
  dataPrevista?: string | null;
  observacao?: string | null;
}

export interface CancelarAgendamentoRequest {
  motivo: string;
}

export interface Certificado {
  id: string;
  filialId: string;
  agendamentoId: string;
  instrumentoId: string;
  instrumentoTag: string | null;
  numeroCertificado: string;
  numeroCertificadoAnterior: string | null;
  dataCalibracao: string;
  dataEmissaoCertificado: string | null;
  conformidadeExterna: string | null;
  urlPdfExterno: string | null;
  downloadPdfPath?: string | null;
  agendamentoCorretivoId?: string | null;
  erroMaximoEncontrado: number | null;
  pontoMaiorErro: string | null;
  erro: number | null;
  erroMaximoAceitavel: number | null;
  unidadeMedida: string | null;
  requerCorrecao: boolean | null;
  statusValidacao: StatusValidacaoCertificado;
  validadoPorInstrumentadorId: string | null;
  validadoPorNome: string | null;
  validadoEm: string | null;
  observacao: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CertificadoListParams {
  filialId?: string;
  instrumentoId?: string;
  statusValidacao?: StatusValidacaoCertificado;
  q?: string;
  page?: number;
  size?: number;
}

export interface ValidarCertificadoRequest {
  statusValidacao: 'APROVADO' | 'REPROVADO';
  erroMaximoEncontrado?: number | null;
  pontoMaiorErro?: string | null;
  erro?: number | null;
  erroMaximoAceitavel?: number | null;
  unidadeMedida?: string | null;
  requerCorrecao?: boolean | null;
  reagendarCorretiva?: boolean;
  observacao?: string | null;
}
