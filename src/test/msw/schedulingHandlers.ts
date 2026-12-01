import { http, HttpResponse } from 'msw';
import type {
  Agendamento,
  AprovarAgendamentoRequest,
  CancelarAgendamentoRequest,
  Certificado,
  CreateAgendamentoRequest,
  PainelVencimentoItem,
  UpdateCronogramaRequest,
  ValidarCertificadoRequest,
} from '../../modules/agendamentos/types/scheduling.types';
import { GLOBAL_FILIAL_ID } from '../../modules/iam/types/iam.types';
import { getMockUsers } from './handlers';

const API_BASE = 'http://localhost:8080';

const INITIAL_PAINEL: PainelVencimentoItem[] = [
  {
    instrumentoId: 'inst-pt-001',
    filialId: 'filial-neropolis',
    departamentoId: 'dept-envase-01',
    departamentoNome: 'Linha de Envase 01',
    terceirizadaPadraoId: 'terc-metrika-01',
    terceirizadaPadraoNome: 'Metrika Calibrações Ltda',
    tag: 'TT-ENV-001',
    nome: 'Transmissor de Temperatura Pasteurizador',
    classificacao: 'PCC',
    equipamentoCritico: true,
    periodicidadeDias: 180,
    agendamentoAutomatico: true,
    dataUltimaCalibracao: '2026-05-01',
    dataProximaCalibracao: '2026-11-15',
    ultimoNumeroCertificado: 'CERT-2026-0010',
    diasParaVencimento: -16,
    situacaoPrazo: 'ATRASADO',
    possuiAgendamentoAberto: true,
  },
  {
    instrumentoId: 'inst-pt-002',
    filialId: 'filial-anapolis',
    departamentoId: 'dept-utilidades-01',
    departamentoNome: 'Caldeira e Utilidades',
    terceirizadaPadraoId: 'terc-metrika-01',
    terceirizadaPadraoNome: 'Metrika Calibrações Ltda',
    tag: 'PI-UTL-010',
    nome: 'Manômetro Linha de Vapor',
    classificacao: 'NORMA',
    equipamentoCritico: false,
    periodicidadeDias: 365,
    agendamentoAutomatico: false,
    dataUltimaCalibracao: '2025-12-20',
    dataProximaCalibracao: '2026-12-20',
    ultimoNumeroCertificado: 'CERT-2025-0900',
    diasParaVencimento: 19,
    situacaoPrazo: 'CALIBRAR',
    possuiAgendamentoAberto: false,
  },
];

const INITIAL_AGENDAMENTOS: Agendamento[] = [
  {
    id: 'ag-001',
    filialId: 'filial-neropolis',
    instrumentoId: 'inst-pt-001',
    instrumentoTag: 'TT-ENV-001',
    instrumentoNome: 'Transmissor de Temperatura Pasteurizador',
    terceirizadaId: 'terc-metrika-01',
    terceirizadaNome: 'Metrika Calibrações Ltda',
    tipoOrigem: 'AUTOMATICO',
    status: 'PENDENTE_APROVACAO',
    dataPrevista: '2026-12-10',
    aprovadoPorInstrumentadorId: null,
    aprovadoEm: null,
    externalCalibrationId: null,
    externalEquipmentId: null,
    motivoFalha: null,
    motivoCancelamento: null,
    observacao: 'Gerado pelo monitoramento',
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'ag-002',
    filialId: 'filial-neropolis',
    instrumentoId: 'inst-pt-001',
    instrumentoTag: 'TT-ENV-001',
    instrumentoNome: 'Transmissor de Temperatura Pasteurizador',
    terceirizadaId: 'terc-metrika-01',
    terceirizadaNome: 'Metrika Calibrações Ltda',
    tipoOrigem: 'MANUAL',
    status: 'FALHA_INTEGRACAO',
    dataPrevista: '2026-12-05',
    aprovadoPorInstrumentadorId: '11111111-1111-4111-8111-111111111111',
    aprovadoEm: '2026-12-01T09:00:00Z',
    externalCalibrationId: null,
    externalEquipmentId: null,
    motivoFalha: 'Timeout na comunicação com API Metrika',
    motivoCancelamento: null,
    observacao: null,
    createdAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-01T09:05:00Z',
  },
];

const INITIAL_CERTIFICADOS: Certificado[] = [
  {
    id: 'cert-001',
    filialId: 'filial-neropolis',
    agendamentoId: 'ag-001',
    instrumentoId: 'inst-pt-001',
    instrumentoTag: 'TT-ENV-001',
    numeroCertificado: 'CERT-2026-09994',
    numeroCertificadoAnterior: 'CERT-2026-0010',
    dataCalibracao: '2026-11-30',
    dataEmissaoCertificado: '2026-12-01',
    conformidadeExterna: 'CONFORME',
    urlPdfExterno: 'https://metrika.local/files/cert-09994.pdf',
    downloadPdfPath: '/api/v1/integracoes/ag-001/certificado/pdf',
    agendamentoCorretivoId: null,
    erroMaximoEncontrado: null,
    pontoMaiorErro: null,
    erro: null,
    erroMaximoAceitavel: null,
    unidadeMedida: '°C',
    requerCorrecao: null,
    statusValidacao: 'AGUARDANDO_VALIDACAO',
    validadoPorInstrumentadorId: null,
    validadoPorNome: null,
    validadoEm: null,
    observacao: null,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'cert-002',
    filialId: 'filial-neropolis',
    agendamentoId: 'ag-002',
    instrumentoId: 'inst-pt-001',
    instrumentoTag: 'TT-ENV-001',
    numeroCertificado: 'CERT-2026-09995',
    numeroCertificadoAnterior: 'CERT-2026-0010',
    dataCalibracao: '2026-11-29',
    dataEmissaoCertificado: '2026-12-01',
    conformidadeExterna: 'NAO_CONFORME',
    urlPdfExterno: 'https://metrika.local/files/cert-09995.pdf',
    downloadPdfPath: '/api/v1/integracoes/ag-002/certificado/pdf',
    agendamentoCorretivoId: null,
    erroMaximoEncontrado: null,
    pontoMaiorErro: null,
    erro: null,
    erroMaximoAceitavel: null,
    unidadeMedida: '°C',
    requerCorrecao: null,
    statusValidacao: 'AGUARDANDO_VALIDACAO',
    validadoPorInstrumentadorId: null,
    validadoPorNome: null,
    validadoEm: null,
    observacao: null,
    createdAt: '2026-12-01T10:30:00Z',
    updatedAt: '2026-12-01T10:30:00Z',
  },
];

let painelDb: PainelVencimentoItem[] = structuredClone(INITIAL_PAINEL);
let agendamentosDb: Agendamento[] = structuredClone(INITIAL_AGENDAMENTOS);
let certificadosDb: Certificado[] = structuredClone(INITIAL_CERTIFICADOS);

export function resetMockSchedulingDb(): void {
  painelDb = structuredClone(INITIAL_PAINEL);
  agendamentosDb = structuredClone(INITIAL_AGENDAMENTOS);
  certificadosDb = structuredClone(INITIAL_CERTIFICADOS);
}

function getActor(request: Request) {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice('Bearer '.length).trim();
  if (!token.startsWith('access-')) return null;
  const login = token.slice('access-'.length);
  const found = getMockUsers().find((u) => u.login.toLowerCase() === login.toLowerCase());
  return found && found.ativo ? found : null;
}

function headersWithCorr(request: Request, extra?: Record<string, string>) {
  return {
    'X-Correlation-Id': request.headers.get('X-Correlation-Id') ?? 'corr-sched-001',
    ...extra,
  };
}

function problem(request: Request, status: number, title: string, detail: string) {
  return HttpResponse.json(
    {
      type: `https://fabrica.local/problems/${status}`,
      title,
      status,
      detail,
      instance: new URL(request.url).pathname,
    },
    { status, headers: headersWithCorr(request, { 'Content-Type': 'application/problem+json' }) }
  );
}

function paginate<T>(items: T[], url: URL) {
  const page = Number(url.searchParams.get('page') ?? '0');
  const size = Number(url.searchParams.get('size') ?? '20');
  const totalElements = items.length;
  const totalPages = totalElements === 0 ? 0 : Math.ceil(totalElements / size);
  const data = items.slice(page * size, page * size + size);
  return { data, meta: { page, size, totalElements, totalPages } };
}

export const schedulingHandlers = [
  http.get(`${API_BASE}/api/v1/painel/vencimentos`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    let list = isGlobal ? [...painelDb] : painelDb.filter((i) => i.filialId === actor.filialId);

    const filialId = url.searchParams.get('filialId');
    const situacaoPrazo = url.searchParams.get('situacaoPrazo');
    const equipamentoCritico = url.searchParams.get('equipamentoCritico');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();

    if (isGlobal && filialId) list = list.filter((i) => i.filialId === filialId);
    if (situacaoPrazo) list = list.filter((i) => i.situacaoPrazo === situacaoPrazo);
    if (equipamentoCritico === 'true' || equipamentoCritico === 'false') {
      list = list.filter((i) => i.equipamentoCritico === (equipamentoCritico === 'true'));
    }
    if (q) {
      list = list.filter(
        (i) => i.tag.toLowerCase().includes(q) || i.nome.toLowerCase().includes(q)
      );
    }

    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.put(`${API_BASE}/api/v1/instrumentos/:instrumentoId/cronograma`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = painelDb.find((i) => i.instrumentoId === params.instrumentoId);
    if (!found) return problem(request, 404, 'Não encontrado', 'Instrumento não encontrado no painel.');
    const body = (await request.json()) as UpdateCronogramaRequest;
    found.dataUltimaCalibracao = body.dataUltimaCalibracao;
    found.dataProximaCalibracao = body.dataProximaCalibracao;
    found.ultimoNumeroCertificado = body.ultimoNumeroCertificado;
    if (body.dataProximaCalibracao) {
      found.situacaoPrazo = 'NO_PRAZO';
      found.diasParaVencimento = 120;
    }
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/monitoramento/executar`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    return HttpResponse.json(
      {
        instrumentosAnalisados: painelDb.length,
        agendamentosCriadosAutomaticos: 1,
        agendamentosCriadosPendentes: 1,
        ignoradosJaAbertos: 1,
        executadoEm: '2026-12-01T17:15:00Z',
      },
      { headers: headersWithCorr(request) }
    );
  }),

  http.get(`${API_BASE}/api/v1/agendamentos`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    let list = isGlobal
      ? [...agendamentosDb]
      : agendamentosDb.filter((a) => a.filialId === actor.filialId);

    const status = url.searchParams.get('status');
    const filialId = url.searchParams.get('filialId');
    if (isGlobal && filialId) list = list.filter((a) => a.filialId === filialId);
    if (status) list = list.filter((a) => a.status === status);

    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.get(`${API_BASE}/api/v1/agendamentos/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = agendamentosDb.find((a) => a.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Agendamento não encontrado.');
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/agendamentos`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const body = (await request.json()) as CreateAgendamentoRequest;
    const panelItem = painelDb.find((p) => p.instrumentoId === body.instrumentoId);
    const hasOpen = agendamentosDb.some(
      (a) =>
        a.instrumentoId === body.instrumentoId &&
        a.status !== 'CONCLUIDO' &&
        a.status !== 'CANCELADO'
    );
    if (hasOpen) {
      return problem(
        request,
        409,
        'Agendamento já aberto',
        'Já existe um agendamento em andamento para este instrumento.'
      );
    }
    const now = new Date().toISOString();
    const created: Agendamento = {
      id: `ag-${agendamentosDb.length + 1}`,
      filialId: panelItem?.filialId ?? (actor.filialId === GLOBAL_FILIAL_ID ? 'filial-anapolis' : actor.filialId),
      instrumentoId: body.instrumentoId,
      instrumentoTag: panelItem?.tag ?? 'TAG-MANUAL',
      instrumentoNome: panelItem?.nome ?? 'Instrumento Manual',
      terceirizadaId: body.terceirizadaId ?? panelItem?.terceirizadaPadraoId ?? null,
      terceirizadaNome: panelItem?.terceirizadaPadraoNome ?? 'Metrika Calibrações Ltda',
      tipoOrigem: 'MANUAL',
      status: body.enviarImediatamente ? 'SOLICITACAO_ENVIADA' : 'PENDENTE_APROVACAO',
      dataPrevista: body.dataPrevista,
      aprovadoPorInstrumentadorId: body.enviarImediatamente ? actor.id : null,
      aprovadoEm: body.enviarImediatamente ? now : null,
      externalCalibrationId: null,
      externalEquipmentId: null,
      motivoFalha: null,
      motivoCancelamento: null,
      observacao: body.observacao ?? null,
      createdAt: now,
      updatedAt: now,
    };
    agendamentosDb.unshift(created);
    return HttpResponse.json(created, { status: 201, headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/agendamentos/:id/aprovar`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = agendamentosDb.find((a) => a.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Agendamento não encontrado.');
    if (found.status !== 'PENDENTE_APROVACAO') {
      return problem(request, 409, 'Transição inválida', 'Somente agendamentos pendentes podem ser aprovados.');
    }
    const body = (await request.json().catch(() => ({}))) as AprovarAgendamentoRequest;
    if (body.dataPrevista) found.dataPrevista = body.dataPrevista;
    if (body.observacao !== undefined) found.observacao = body.observacao;
    found.status = 'SOLICITACAO_ENVIADA';
    found.aprovadoPorInstrumentadorId = actor.id;
    found.aprovadoEm = new Date().toISOString();
    found.updatedAt = found.aprovadoEm;
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/agendamentos/:id/reenviar`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = agendamentosDb.find((a) => a.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Agendamento não encontrado.');
    if (found.status !== 'FALHA_INTEGRACAO') {
      return problem(request, 409, 'Transição inválida', 'Agendamento não está em FALHA_INTEGRACAO.');
    }
    found.status = 'SOLICITACAO_ENVIADA';
    found.motivoFalha = null;
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/agendamentos/:id/cancelar`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = agendamentosDb.find((a) => a.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Agendamento não encontrado.');
    if (found.status === 'CONCLUIDO' || found.status === 'CANCELADO') {
      return problem(request, 409, 'Transição inválida', 'Agendamento já finalizado.');
    }
    const body = (await request.json()) as CancelarAgendamentoRequest;
    found.status = 'CANCELADO';
    found.motivoCancelamento = body.motivo;
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.get(`${API_BASE}/api/v1/certificados`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    let list = isGlobal
      ? [...certificadosDb]
      : certificadosDb.filter((c) => c.filialId === actor.filialId);

    const statusValidacao = url.searchParams.get('statusValidacao');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (statusValidacao) list = list.filter((c) => c.statusValidacao === statusValidacao);
    if (q) {
      list = list.filter(
        (c) =>
          c.numeroCertificado.toLowerCase().includes(q) ||
          (c.instrumentoTag ?? '').toLowerCase().includes(q)
      );
    }

    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.get(`${API_BASE}/api/v1/certificados/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = certificadosDb.find((c) => c.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Certificado não encontrado.');
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/certificados/:id/validar`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = certificadosDb.find((c) => c.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Certificado não encontrado.');
    if (found.statusValidacao !== 'AGUARDANDO_VALIDACAO') {
      return problem(request, 409, 'Certificado imutável', 'Este certificado já foi validado.');
    }
    const body = (await request.json()) as ValidarCertificadoRequest;
    found.statusValidacao = body.statusValidacao;
    found.erroMaximoEncontrado = body.erroMaximoEncontrado ?? null;
    found.pontoMaiorErro = body.pontoMaiorErro ?? null;
    found.erro = body.erro ?? null;
    found.erroMaximoAceitavel = body.erroMaximoAceitavel ?? null;
    found.unidadeMedida = body.unidadeMedida ?? found.unidadeMedida;
    found.requerCorrecao = body.requerCorrecao ?? null;
    found.observacao = body.observacao ?? null;
    found.validadoPorInstrumentadorId = actor.id;
    found.validadoPorNome = actor.nome;
    found.validadoEm = new Date().toISOString();
    found.updatedAt = found.validadoEm;

    if (body.statusValidacao === 'REPROVADO' && body.reagendarCorretiva) {
      found.agendamentoCorretivoId = 'ag-corretivo-999';
    }

    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.get(`${API_BASE}/api/v1/integracoes/:agendamentoId/certificado/pdf`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    return new HttpResponse(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), {
      status: 200,
      headers: headersWithCorr(request, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificado-${String(params.agendamentoId)}.pdf"`,
      }),
    });
  }),
];
