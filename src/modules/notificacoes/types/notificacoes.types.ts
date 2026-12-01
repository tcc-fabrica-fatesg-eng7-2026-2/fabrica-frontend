// Tipos derivados de specs/004-integracoes-notificacoes/data-model.md e notification-service DTOs

export type CanalEnvioNotificacao = 'EMAIL' | 'WEBHOOK';

export type StatusNotificacao = 'PENDENTE' | 'ENVIADA' | 'FALHA';

export type TipoCanalExterno = 'WEBHOOK' | 'EMAIL_EXTRA';

export interface Notificacao {
  id: string;
  filialId: string;
  eventoOrigemId: string | null;
  tipoEvento: string;
  canal: CanalEnvioNotificacao;
  destinatario: string;
  assunto: string | null;
  corpoResumo: string | null;
  status: StatusNotificacao;
  tentativas: number;
  ultimoErro: string | null;
  enviadoEm: string | null;
  createdAt: string;
}

export interface CanalNotificacao {
  id: string;
  filialId: string;
  tipo: TipoCanalExterno;
  nome: string;
  destinoSanitizado: string;
  possuiSegredo: boolean;
  segredoMascarado: string | null;
  eventosHabilitados: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CanalNotificacaoPayload {
  filialId: string;
  tipo: TipoCanalExterno;
  nome: string;
  destino: string;
  segredoHeader?: string;
  eventosHabilitados?: string;
}

export interface NotificacaoFilters {
  filialId?: string;
  canal?: CanalEnvioNotificacao | '';
  status?: StatusNotificacao | '';
  tipoEvento?: string;
  page?: number;
  size?: number;
}

export interface CanalNotificacaoFilters {
  filialId?: string;
  ativo?: '' | 'true' | 'false';
  page?: number;
  size?: number;
}
