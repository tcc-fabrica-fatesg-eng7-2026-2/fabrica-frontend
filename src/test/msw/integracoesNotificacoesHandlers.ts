import { http, HttpResponse } from 'msw';
import type {
  IntegracaoCalibracao,
  LogIntegracao,
  SincronizacaoResumo,
} from '../../modules/integracoes/types/integracoes.types';
import type {
  CanalNotificacao,
  CanalNotificacaoPayload,
  Notificacao,
} from '../../modules/notificacoes/types/notificacoes.types';
import { getMockUsers } from './handlers';

const BASE = 'http://localhost:8080';

function getAuthenticatedMockUser(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length);
  const login = token.replace(/^access-/, '').replace(/-refreshed$/, '');
  return getMockUsers().find((u) => u.login === login && u.ativo) ?? null;
}

function paginate<T>(items: T[], page: number, size: number) {
  const start = page * size;
  const data = items.slice(start, start + size);
  return {
    data,
    meta: {
      page,
      size,
      totalElements: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / size)),
    },
  };
}

function problem(status: number, title: string, detail: string) {
  return HttpResponse.json(
    {
      type: `https://fabrica.local/errors/${status}`,
      title,
      status,
      detail,
      correlationId: `corr-mock-${status}`,
    },
    { status }
  );
}

function sanitizeDestination(raw: string): string {
  const qIdx = raw.indexOf('?');
  return qIdx >= 0 ? `${raw.substring(0, qIdx)}?***` : raw;
}

const initialIntegracoes: IntegracaoCalibracao[] = [
  {
    id: 'int-001',
    agendamentoId: 'ag-001',
    filialId: 'filial-neropolis',
    instrumentoId: 'inst-pt-001',
    instrumentoTag: 'PT-ENV-001',
    externalEquipmentId: 'MTK-EQ-401',
    externalCalibrationId: 'MTK-CAL-8810',
    status: 'AGENDADA',
    tentativas: 1,
    ultimoErro: null,
    numeroCertificadoColetado: null,
    ultimaConsultaEm: '2026-12-01T14:00:00Z',
    coletadoEm: null,
    createdAt: '2026-11-30T10:00:00Z',
    updatedAt: '2026-12-01T14:00:00Z',
  },
  {
    id: 'int-002',
    agendamentoId: 'ag-002',
    filialId: 'filial-neropolis',
    instrumentoId: 'inst-tt-001',
    instrumentoTag: 'TT-CAL-014',
    externalEquipmentId: 'MTK-EQ-402',
    externalCalibrationId: null,
    status: 'FALHA_ENVIO',
    tentativas: 3,
    ultimoErro: 'Timeout 504 ao enviar agendamento para Metrika API',
    numeroCertificadoColetado: null,
    ultimaConsultaEm: '2026-12-01T15:10:00Z',
    coletadoEm: null,
    createdAt: '2026-11-29T09:00:00Z',
    updatedAt: '2026-12-01T15:10:00Z',
  },
  {
    id: 'int-003',
    agendamentoId: 'ag-003',
    filialId: 'filial-anapolis',
    instrumentoId: 'inst-anp-001',
    instrumentoTag: 'PI-ANP-009',
    externalEquipmentId: 'MTK-EQ-901',
    externalCalibrationId: 'MTK-CAL-9901',
    status: 'CERTIFICADO_COLETADO',
    tentativas: 1,
    ultimoErro: null,
    numeroCertificadoColetado: 'CERT-2026-09994',
    ultimaConsultaEm: '2026-12-01T12:00:00Z',
    coletadoEm: '2026-12-01T12:00:00Z',
    createdAt: '2026-11-20T08:00:00Z',
    updatedAt: '2026-12-01T12:00:00Z',
  },
];

const initialLogs: LogIntegracao[] = [
  {
    id: 'log-001',
    filialId: 'filial-neropolis',
    agendamentoId: 'ag-002',
    tipoOperacao: 'BOOKING_FAILED',
    sucesso: false,
    codigoStatusExterno: 504,
    mensagem: 'Gateway Timeout ao criar calibração na Metrika',
    ocorridoEm: '2026-12-01T15:10:00Z',
  },
  {
    id: 'log-002',
    filialId: 'filial-neropolis',
    agendamentoId: 'ag-001',
    tipoOperacao: 'BOOKING_SENT',
    sucesso: true,
    codigoStatusExterno: 201,
    mensagem: 'Agendamento enviado à terceirizada com externalCalibrationId MTK-CAL-8810',
    ocorridoEm: '2026-11-30T10:00:05Z',
  },
  {
    id: 'log-003',
    filialId: 'filial-anapolis',
    agendamentoId: 'ag-003',
    tipoOperacao: 'CERTIFICATE_COLLECTED',
    sucesso: true,
    codigoStatusExterno: 200,
    mensagem: 'Certificado CERT-2026-09994 coletado com sucesso',
    ocorridoEm: '2026-12-01T12:00:00Z',
  },
  {
    id: 'log-004',
    filialId: 'filial-neropolis',
    agendamentoId: null,
    tipoOperacao: 'ERP_EXPORT_AUDIT',
    sucesso: true,
    codigoStatusExterno: 200,
    mensagem: 'Exportação de auditoria ERP concluída para filial-neropolis',
    ocorridoEm: '2026-12-01T07:00:00Z',
  },
];

const initialNotificacoes: Notificacao[] = [
  {
    id: 'not-001',
    filialId: 'filial-neropolis',
    eventoOrigemId: 'ag-001',
    tipoEvento: 'AGENDAMENTO_CRIADO',
    canal: 'EMAIL',
    destinatario: 'carlos.silva@fabrica.com.br',
    assunto: 'Novo agendamento pendente — PT-ENV-001',
    corpoResumo: 'Agendamento ag-001 criado para PT-ENV-001 aguardando aprovação.',
    status: 'ENVIADA',
    tentativas: 1,
    ultimoErro: null,
    enviadoEm: '2026-12-01T10:05:00Z',
    createdAt: '2026-12-01T10:05:00Z',
  },
  {
    id: 'not-002',
    filialId: 'filial-neropolis',
    eventoOrigemId: 'ag-002',
    tipoEvento: 'CALIBRACAO_VENCIDA',
    canal: 'WEBHOOK',
    destinatario: 'https://hooks.fabrica.com.br/calibracao?***',
    assunto: 'Alerta de calibração vencida — TT-CAL-014',
    corpoResumo: 'Instrumento TT-CAL-014 vencido há 5 dias.',
    status: 'FALHA',
    tentativas: 2,
    ultimoErro: 'HTTP 503 Service Unavailable no endpoint webhook',
    enviadoEm: null,
    createdAt: '2026-12-01T11:30:00Z',
  },
  {
    id: 'not-003',
    filialId: 'filial-anapolis',
    eventoOrigemId: 'cert-001',
    tipoEvento: 'CERTIFICADO_RECEBIDO',
    canal: 'EMAIL',
    destinatario: 'ana.souza@fabrica.com.br',
    assunto: 'Certificado CERT-2026-09994 disponível para validação',
    corpoResumo: 'Certificado recebido da terceirizada para PI-ANP-009.',
    status: 'PENDENTE',
    tentativas: 0,
    ultimoErro: null,
    enviadoEm: null,
    createdAt: '2026-12-01T12:02:00Z',
  },
];

interface StoredCanal extends CanalNotificacao {
  rawSegredo: string | null;
}

const initialCanais: StoredCanal[] = [
  {
    id: 'canal-001',
    filialId: 'filial-neropolis',
    tipo: 'WEBHOOK',
    nome: 'Webhook Teams Manutenção',
    destinoSanitizado: 'https://hooks.fabrica.com.br/calibracao?***',
    possuiSegredo: true,
    segredoMascarado: '***',
    rawSegredo: 'segredo-inicial-nao-vazar',
    eventosHabilitados: 'ALL',
    ativo: true,
    createdAt: '2026-11-10T10:00:00Z',
    updatedAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'canal-002',
    filialId: 'filial-anapolis',
    tipo: 'EMAIL_EXTRA',
    nome: 'Qualidade Anápolis',
    destinoSanitizado: 'qualidade.anapolis@fabrica.com.br',
    possuiSegredo: false,
    segredoMascarado: null,
    rawSegredo: null,
    eventosHabilitados: 'CERTIFICADO_RECEBIDO,CALIBRACAO_VENCIDA',
    ativo: true,
    createdAt: '2026-11-12T10:00:00Z',
    updatedAt: '2026-11-12T10:00:00Z',
  },
];

let integracoesDb: IntegracaoCalibracao[] = [];
let logsDb: LogIntegracao[] = [];
let notificacoesDb: Notificacao[] = [];
let canaisDb: StoredCanal[] = [];

export function resetMockIntegracoesNotificacoesDb(): void {
  integracoesDb = structuredClone(initialIntegracoes);
  logsDb = structuredClone(initialLogs);
  notificacoesDb = structuredClone(initialNotificacoes);
  canaisDb = structuredClone(initialCanais);
}

resetMockIntegracoesNotificacoesDb();

function toCanalResponse(canal: StoredCanal): CanalNotificacao {
  const { rawSegredo: _omit, ...publicFields } = canal;
  void _omit;
  return publicFields;
}

export const integracoesNotificacoesHandlers = [
  // GET /api/v1/integracoes/status
  http.get(`${BASE}/api/v1/integracoes/status`, ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');

    const url = new URL(request.url);
    const filialParam = url.searchParams.get('filialId');
    const agendamentoId = url.searchParams.get('agendamentoId');
    const status = url.searchParams.get('status');
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');

    const effectiveFilial = actor.filialId === '-1' ? filialParam : actor.filialId;
    const filtered = integracoesDb.filter((item) => {
      if (effectiveFilial && item.filialId !== effectiveFilial) return false;
      if (agendamentoId && !item.agendamentoId.includes(agendamentoId)) return false;
      if (status && item.status !== status) return false;
      return true;
    });

    return HttpResponse.json(paginate(filtered, page, size));
  }),

  // GET /api/v1/integracoes/logs
  http.get(`${BASE}/api/v1/integracoes/logs`, ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');

    const url = new URL(request.url);
    const filialParam = url.searchParams.get('filialId');
    const agendamentoId = url.searchParams.get('agendamentoId');
    const tipoOperacao = url.searchParams.get('tipoOperacao');
    const sucesso = url.searchParams.get('sucesso');
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');

    const effectiveFilial = actor.filialId === '-1' ? filialParam : actor.filialId;
    const filtered = logsDb.filter((item) => {
      if (effectiveFilial && item.filialId !== effectiveFilial) return false;
      if (agendamentoId && !(item.agendamentoId ?? '').includes(agendamentoId)) return false;
      if (tipoOperacao && item.tipoOperacao !== tipoOperacao) return false;
      if (sucesso === 'true' && !item.sucesso) return false;
      if (sucesso === 'false' && item.sucesso) return false;
      return true;
    });

    return HttpResponse.json(paginate(filtered, page, size));
  }),

  // POST /api/v1/integracoes/sincronizar
  http.post(`${BASE}/api/v1/integracoes/sincronizar`, ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');

    const now = new Date().toISOString();
    const target = integracoesDb.find((item) => item.id === 'int-001');
    if (target && target.status === 'AGENDADA') {
      target.status = 'CERTIFICADO_COLETADO';
      target.numeroCertificadoColetado = 'CERT-2026-10001';
      target.ultimaConsultaEm = now;
      target.coletadoEm = now;
      target.updatedAt = now;
    }

    logsDb.unshift({
      id: `log-sync-${logsDb.length + 1}`,
      filialId: 'filial-neropolis',
      agendamentoId: 'ag-001',
      tipoOperacao: 'POLLING_ERROR',
      sucesso: false,
      codigoStatusExterno: 502,
      mensagem: 'Erro intermitente ao consultar calibração secundária na Metrika',
      ocorridoEm: now,
    });

    const resumo: SincronizacaoResumo = {
      consultadas: 2,
      certificadosColetados: 1,
      aindaPendentes: 0,
      erros: 1,
      executadoEm: now,
    };

    return HttpResponse.json(resumo);
  }),

  // GET /api/v1/notificacoes
  http.get(`${BASE}/api/v1/notificacoes`, ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');

    const url = new URL(request.url);
    const filialParam = url.searchParams.get('filialId');
    const canal = url.searchParams.get('canal');
    const status = url.searchParams.get('status');
    const tipoEvento = url.searchParams.get('tipoEvento')?.toLowerCase() ?? '';
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');

    const effectiveFilial = actor.filialId === '-1' ? filialParam : actor.filialId;
    const filtered = notificacoesDb.filter((item) => {
      if (effectiveFilial && item.filialId !== effectiveFilial) return false;
      if (canal && item.canal !== canal) return false;
      if (status && item.status !== status) return false;
      if (tipoEvento && !item.tipoEvento.toLowerCase().includes(tipoEvento)) return false;
      return true;
    });

    return HttpResponse.json(paginate(filtered, page, size));
  }),

  // POST /api/v1/notificacoes/:id/reenviar
  http.post(`${BASE}/api/v1/notificacoes/:id/reenviar`, ({ request, params }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(403, 'Forbidden', 'Apenas administradores podem reenviar notificações.');
    }

    const found = notificacoesDb.find((n) => n.id === params.id);
    if (!found) return problem(404, 'Not Found', 'Notificação não encontrada.');
    if (actor.filialId !== '-1' && found.filialId !== actor.filialId) {
      return problem(403, 'Forbidden', 'Notificação fora do escopo da sua filial.');
    }
    if (found.status !== 'FALHA') {
      return problem(409, 'Conflict', 'Somente notificações com status FALHA podem ser reenviadas.');
    }

    found.status = 'ENVIADA';
    found.tentativas += 1;
    found.ultimoErro = null;
    found.enviadoEm = new Date().toISOString();

    return HttpResponse.json(found);
  }),

  // GET /api/v1/canais-notificacao
  http.get(`${BASE}/api/v1/canais-notificacao`, ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');

    const url = new URL(request.url);
    const filialParam = url.searchParams.get('filialId');
    const ativo = url.searchParams.get('ativo');
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');

    const effectiveFilial = actor.filialId === '-1' ? filialParam : actor.filialId;
    const filtered = canaisDb
      .filter((item) => {
        if (effectiveFilial && item.filialId !== effectiveFilial) return false;
        if (ativo === 'true' && !item.ativo) return false;
        if (ativo === 'false' && item.ativo) return false;
        return true;
      })
      .map(toCanalResponse);

    return HttpResponse.json(paginate(filtered, page, size));
  }),

  // POST /api/v1/canais-notificacao
  http.post(`${BASE}/api/v1/canais-notificacao`, async ({ request }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(403, 'Forbidden', 'Apenas administradores podem cadastrar canais externos.');
    }

    const body = (await request.json()) as CanalNotificacaoPayload;
    const filialId = actor.filialId === '-1' ? body.filialId : actor.filialId;
    const hasSecret = Boolean(body.segredoHeader && body.segredoHeader.trim().length > 0);
    const now = new Date().toISOString();

    const created: StoredCanal = {
      id: `canal-${canaisDb.length + 1}`,
      filialId,
      tipo: body.tipo,
      nome: body.nome.trim(),
      destinoSanitizado: sanitizeDestination(body.destino.trim()),
      possuiSegredo: hasSecret,
      segredoMascarado: hasSecret ? '***' : null,
      rawSegredo: hasSecret ? body.segredoHeader!.trim() : null,
      eventosHabilitados: body.eventosHabilitados?.trim() || 'ALL',
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };

    canaisDb.unshift(created);
    return HttpResponse.json(toCanalResponse(created), { status: 201 });
  }),

  // PATCH /api/v1/canais-notificacao/:id
  http.patch(`${BASE}/api/v1/canais-notificacao/:id`, async ({ request, params }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(403, 'Forbidden', 'Apenas administradores podem editar canais externos.');
    }

    const found = canaisDb.find((c) => c.id === params.id);
    if (!found) return problem(404, 'Not Found', 'Canal de notificação não encontrado.');
    if (actor.filialId !== '-1' && found.filialId !== actor.filialId) {
      return problem(403, 'Forbidden', 'Canal fora do escopo da sua filial.');
    }

    const body = (await request.json()) as CanalNotificacaoPayload;
    found.nome = body.nome.trim();
    found.tipo = body.tipo;
    found.destinoSanitizado = sanitizeDestination(body.destino.trim());
    found.eventosHabilitados = body.eventosHabilitados?.trim() || 'ALL';
    if (body.segredoHeader && body.segredoHeader.trim().length > 0) {
      found.rawSegredo = body.segredoHeader.trim();
      found.possuiSegredo = true;
      found.segredoMascarado = '***';
    }
    found.updatedAt = new Date().toISOString();

    return HttpResponse.json(toCanalResponse(found));
  }),

  // DELETE /api/v1/canais-notificacao/:id
  http.delete(`${BASE}/api/v1/canais-notificacao/:id`, ({ request, params }) => {
    const actor = getAuthenticatedMockUser(request);
    if (!actor) return problem(401, 'Unauthorized', 'Token ausente ou inválido.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(403, 'Forbidden', 'Apenas administradores podem inativar canais externos.');
    }

    const found = canaisDb.find((c) => c.id === params.id);
    if (!found) return problem(404, 'Not Found', 'Canal de notificação não encontrado.');
    if (actor.filialId !== '-1' && found.filialId !== actor.filialId) {
      return problem(403, 'Forbidden', 'Canal fora do escopo da sua filial.');
    }

    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204 });
  }),
];
