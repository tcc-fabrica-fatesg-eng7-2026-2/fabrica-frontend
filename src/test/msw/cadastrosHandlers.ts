import { http, HttpResponse } from 'msw';
import type {
  CreateDepartamentoRequest,
  CreateFilialRequest,
  CreateInstrumentoRequest,
  CreateTerceirizadaRequest,
  Departamento,
  Filial,
  Instrumento,
  ParametroResolved,
  Terceirizada,
  UpdateDepartamentoRequest,
  UpdateFilialRequest,
  UpdateInstrumentoRequest,
  UpdateTerceirizadaRequest,
  UpsertParametroValorRequest,
} from '../../modules/cadastros/types/cadastros.types';
import { GLOBAL_FILIAL_ID } from '../../modules/iam/types/iam.types';
import { getMockUsers } from './handlers';

const API_BASE = 'http://localhost:8080';

const INITIAL_FILIAIS: Filial[] = [
  {
    id: 'filial-neropolis',
    nome: 'Unidade Nerópolis',
    cnpj: '12.345.678/0001-90',
    endereco: 'Rod. GO-080, Km 24 - Nerópolis/GO',
    ativo: true,
    createdAt: '2026-11-29T10:00:00Z',
    updatedAt: '2026-11-29T10:00:00Z',
  },
  {
    id: 'filial-anapolis',
    nome: 'Unidade Anápolis',
    cnpj: '98.765.432/0001-10',
    endereco: 'DAIA Quadra 05 - Anápolis/GO',
    ativo: true,
    createdAt: '2026-11-29T10:30:00Z',
    updatedAt: '2026-11-29T10:30:00Z',
  },
];

const INITIAL_DEPARTAMENTOS: Departamento[] = [
  {
    id: 'dept-envase-01',
    filialId: 'filial-neropolis',
    nome: 'Linha de Envase 01',
    codigo: 'ENV-01',
    descricao: 'Área crítica de envase asséptico',
    ativo: true,
    createdAt: '2026-11-29T11:00:00Z',
    updatedAt: '2026-11-29T11:00:00Z',
  },
  {
    id: 'dept-utilidades-01',
    filialId: 'filial-anapolis',
    nome: 'Caldeira e Utilidades',
    codigo: 'UTL-01',
    descricao: 'Vapor e pressão industrial',
    ativo: true,
    createdAt: '2026-11-29T11:30:00Z',
    updatedAt: '2026-11-29T11:30:00Z',
  },
];

const INITIAL_TERCEIRIZADAS: Terceirizada[] = [
  {
    id: 'terc-metrika-01',
    nome: 'Metrika Calibrações Ltda',
    cnpj: '11.222.333/0001-81',
    emailContato: 'calibracao@metrika.com.br',
    telefoneContato: '(62) 3333-4444',
    codigoExterno: 'METRIKA-BR',
    ativo: true,
    createdAt: '2026-11-29T12:00:00Z',
    updatedAt: '2026-11-29T12:00:00Z',
  },
  {
    id: 'terc-avulsa-02',
    nome: 'LabPrecision Metrologia',
    cnpj: '22.333.444/0001-92',
    emailContato: 'contato@labprecision.com.br',
    telefoneContato: '(62) 3222-1111',
    codigoExterno: 'LAB-02',
    ativo: true,
    createdAt: '2026-11-29T12:15:00Z',
    updatedAt: '2026-11-29T12:15:00Z',
  },
];

const INITIAL_INSTRUMENTOS: Instrumento[] = [
  {
    id: 'inst-pt-001',
    filialId: 'filial-neropolis',
    departamentoId: 'dept-envase-01',
    departamentoNome: 'Linha de Envase 01',
    terceirizadaPadraoId: 'terc-metrika-01',
    terceirizadaPadraoNome: 'Metrika Calibrações Ltda',
    tag: 'TT-ENV-001',
    tagAnterior: 'TT-OLD-01',
    corEtiqueta: 'VERMELHA',
    nome: 'Transmissor de Temperatura Pasteurizador',
    localizacao: 'Pasteurizador 01 - Saída',
    equipamentoAssociado: 'Pasteurizador Tetra Pak',
    descricao: 'Controle térmico PCC',
    rangeInicial: 0,
    rangeFinal: 150,
    faixaUsoInicial: 60,
    faixaUsoFinal: 95,
    unidadeMedida: '°C',
    classificacao: 'PCC',
    equipamentoCritico: true,
    frequencia: 'SEMESTRAL',
    periodicidadeDias: 180,
    numeroSap: 'SAP-9001',
    numeroPlano: 'PLN-1001',
    agendamentoAutomatico: true,
    ativo: true,
    createdAt: '2026-11-30T08:00:00Z',
    updatedAt: '2026-11-30T08:00:00Z',
  },
  {
    id: 'inst-pt-002',
    filialId: 'filial-anapolis',
    departamentoId: 'dept-utilidades-01',
    departamentoNome: 'Caldeira e Utilidades',
    terceirizadaPadraoId: 'terc-metrika-01',
    terceirizadaPadraoNome: 'Metrika Calibrações Ltda',
    tag: 'PI-UTL-010',
    tagAnterior: null,
    corEtiqueta: 'AZUL',
    nome: 'Manômetro Linha de Vapor',
    localizacao: 'Caldeira Principal',
    equipamentoAssociado: 'Caldeira 01',
    descricao: null,
    rangeInicial: 0,
    rangeFinal: 20,
    faixaUsoInicial: 4,
    faixaUsoFinal: 12,
    unidadeMedida: 'bar',
    classificacao: 'NORMA',
    equipamentoCritico: false,
    frequencia: 'ANUAL',
    periodicidadeDias: 365,
    numeroSap: 'SAP-9010',
    numeroPlano: 'PLN-1010',
    agendamentoAutomatico: false,
    ativo: true,
    createdAt: '2026-11-30T08:30:00Z',
    updatedAt: '2026-11-30T08:30:00Z',
  },
];

interface ParametroDef {
  chave: string;
  descricao: string;
  tipoValor: ParametroResolved['tipoValor'];
  porFilial: boolean;
  valoresPermitidos?: string[];
  valores: Record<string, string>;
}

const INITIAL_PARAMETROS: ParametroDef[] = [
  {
    chave: 'DIAS_ANTECEDENCIA_AVISO',
    descricao: 'Dias de antecedência para alertar vencimento e abrir agendamento',
    tipoValor: 'NUMERO',
    porFilial: true,
    valores: { [GLOBAL_FILIAL_ID]: '30', 'filial-neropolis': '45' },
  },
  {
    chave: 'MODO_APROVACAO_PADRAO',
    descricao: 'Política padrão de aprovação de agendamentos automáticos',
    tipoValor: 'LISTA',
    porFilial: true,
    valoresPermitidos: ['MANUAL', 'AUTOMATICA'],
    valores: { [GLOBAL_FILIAL_ID]: 'MANUAL' },
  },
  {
    chave: 'NOTIFICAR_CRITICOS_IMEDIATO',
    descricao: 'Disparar alerta imediato para equipamentos PCC/PPRO',
    tipoValor: 'BOOLEAN',
    porFilial: false,
    valores: { [GLOBAL_FILIAL_ID]: 'true' },
  },
];

let filiaisDb: Filial[] = structuredClone(INITIAL_FILIAIS);
let departamentosDb: Departamento[] = structuredClone(INITIAL_DEPARTAMENTOS);
let terceirizadasDb: Terceirizada[] = structuredClone(INITIAL_TERCEIRIZADAS);
let instrumentosDb: Instrumento[] = structuredClone(INITIAL_INSTRUMENTOS);
let parametrosDb: ParametroDef[] = structuredClone(INITIAL_PARAMETROS);

export function resetMockCadastrosDb(): void {
  filiaisDb = structuredClone(INITIAL_FILIAIS);
  departamentosDb = structuredClone(INITIAL_DEPARTAMENTOS);
  terceirizadasDb = structuredClone(INITIAL_TERCEIRIZADAS);
  instrumentosDb = structuredClone(INITIAL_INSTRUMENTOS);
  parametrosDb = structuredClone(INITIAL_PARAMETROS);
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
    'X-Correlation-Id': request.headers.get('X-Correlation-Id') ?? 'corr-cad-001',
    ...extra,
  };
}

function problem(
  request: Request,
  status: number,
  title: string,
  detail: string,
  errors?: Array<{ field: string; code: string; message: string }>
) {
  return HttpResponse.json(
    {
      type: `https://fabrica.local/problems/${status}`,
      title,
      status,
      detail,
      instance: new URL(request.url).pathname,
      ...(errors ? { errors } : {}),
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

function calcPeriodicidade(freq: Instrumento['frequencia'], custom: number | null | undefined) {
  if (freq === 'SEMESTRAL') return 180;
  if (freq === 'ANUAL') return 365;
  return custom ?? 90;
}

export const cadastrosHandlers = [
  // ================= FILIAIS =================
  http.get(`${API_BASE}/api/v1/filiais`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    let list = isGlobal ? [...filiaisDb] : filiaisDb.filter((f) => f.id === actor.filialId);

    const ativo = url.searchParams.get('ativo');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (ativo === 'true' || ativo === 'false') {
      list = list.filter((f) => f.ativo === (ativo === 'true'));
    }
    if (q) {
      list = list.filter(
        (f) => f.nome.toLowerCase().includes(q) || f.cnpj.toLowerCase().includes(q)
      );
    }

    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/filiais`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR' || actor.filialId !== GLOBAL_FILIAL_ID) {
      return problem(request, 403, 'Acesso negado', 'Apenas administrador global pode cadastrar filiais.');
    }
    const body = (await request.json()) as CreateFilialRequest;
    if (filiaisDb.some((f) => f.cnpj === body.cnpj.trim())) {
      return problem(request, 409, 'Conflito de unicidade', 'CNPJ já cadastrado.', [
        { field: 'cnpj', code: 'DUPLICATE', message: 'Este CNPJ já está cadastrado.' },
      ]);
    }
    const now = new Date().toISOString();
    const created: Filial = {
      id: `filial-${filiaisDb.length + 1}`,
      nome: body.nome.trim(),
      cnpj: body.cnpj.trim(),
      endereco: body.endereco ? body.endereco.trim() : null,
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };
    filiaisDb.push(created);
    return HttpResponse.json(created, { status: 201, headers: headersWithCorr(request) });
  }),

  http.patch(`${API_BASE}/api/v1/filiais/:id`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR' || actor.filialId !== GLOBAL_FILIAL_ID) {
      return problem(request, 403, 'Acesso negado', 'Apenas administrador global pode editar filiais.');
    }
    const found = filiaisDb.find((f) => f.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrada', 'Filial não encontrada.');
    const body = (await request.json()) as UpdateFilialRequest;
    if (body.nome !== undefined) found.nome = body.nome.trim();
    if (body.cnpj !== undefined) found.cnpj = body.cnpj.trim();
    if (body.endereco !== undefined) found.endereco = body.endereco ? body.endereco.trim() : null;
    if (body.ativo !== undefined) found.ativo = body.ativo;
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.delete(`${API_BASE}/api/v1/filiais/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR' || actor.filialId !== GLOBAL_FILIAL_ID) {
      return problem(request, 403, 'Acesso negado', 'Apenas administrador global pode inativar filiais.');
    }
    const found = filiaisDb.find((f) => f.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrada', 'Filial não encontrada.');
    const hasDepts = departamentosDb.some((d) => d.filialId === found.id && d.ativo);
    const hasInst = instrumentosDb.some((i) => i.filialId === found.id && i.ativo);
    if (hasDepts || hasInst) {
      return problem(
        request,
        409,
        'Dependência ativa',
        'Não é possível inativar filial com departamentos ou instrumentos ativos vinculados.'
      );
    }
    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204, headers: headersWithCorr(request) });
  }),

  // ================= DEPARTAMENTOS =================
  http.get(`${API_BASE}/api/v1/departamentos`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    const filialParam = url.searchParams.get('filialId');
    let list = isGlobal
      ? [...departamentosDb]
      : departamentosDb.filter((d) => d.filialId === actor.filialId);

    if (isGlobal && filialParam) list = list.filter((d) => d.filialId === filialParam);
    const ativo = url.searchParams.get('ativo');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (ativo === 'true' || ativo === 'false') list = list.filter((d) => d.ativo === (ativo === 'true'));
    if (q) {
      list = list.filter(
        (d) => d.nome.toLowerCase().includes(q) || (d.codigo ?? '').toLowerCase().includes(q)
      );
    }
    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/departamentos`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const body = (await request.json()) as CreateDepartamentoRequest;
    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && body.filialId !== actor.filialId) {
      return problem(request, 403, 'Acesso negado', 'Fora da filial autorizada.');
    }
    if (
      departamentosDb.some(
        (d) => d.filialId === body.filialId && d.nome.toLowerCase() === body.nome.trim().toLowerCase()
      )
    ) {
      return problem(request, 409, 'Conflito', 'Departamento já cadastrado nesta filial.', [
        { field: 'nome', code: 'DUPLICATE', message: 'Já existe um departamento com este nome na filial.' },
      ]);
    }
    const now = new Date().toISOString();
    const created: Departamento = {
      id: `dept-${departamentosDb.length + 1}`,
      filialId: body.filialId,
      nome: body.nome.trim(),
      codigo: body.codigo ? body.codigo.trim() : null,
      descricao: body.descricao ? body.descricao.trim() : null,
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };
    departamentosDb.push(created);
    return HttpResponse.json(created, { status: 201, headers: headersWithCorr(request) });
  }),

  http.patch(`${API_BASE}/api/v1/departamentos/:id`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const found = departamentosDb.find((d) => d.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Departamento não encontrado.');
    const body = (await request.json()) as UpdateDepartamentoRequest;
    if (body.nome !== undefined) found.nome = body.nome.trim();
    if (body.codigo !== undefined) found.codigo = body.codigo ? body.codigo.trim() : null;
    if (body.descricao !== undefined) found.descricao = body.descricao ? body.descricao.trim() : null;
    if (body.ativo !== undefined) found.ativo = body.ativo;
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.delete(`${API_BASE}/api/v1/departamentos/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const found = departamentosDb.find((d) => d.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Departamento não encontrado.');
    if (instrumentosDb.some((i) => i.departamentoId === found.id && i.ativo)) {
      return problem(request, 409, 'Dependência ativa', 'Existem instrumentos ativos vinculados a este departamento.');
    }
    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204, headers: headersWithCorr(request) });
  }),

  // ================= TERCEIRIZADAS =================
  http.get(`${API_BASE}/api/v1/terceirizadas`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    let list = [...terceirizadasDb];
    const ativo = url.searchParams.get('ativo');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (ativo === 'true' || ativo === 'false') list = list.filter((t) => t.ativo === (ativo === 'true'));
    if (q) list = list.filter((t) => t.nome.toLowerCase().includes(q) || t.cnpj.toLowerCase().includes(q));
    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/terceirizadas`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const body = (await request.json()) as CreateTerceirizadaRequest;
    if (terceirizadasDb.some((t) => t.cnpj === body.cnpj.trim())) {
      return problem(request, 409, 'Conflito', 'CNPJ já cadastrado.', [
        { field: 'cnpj', code: 'DUPLICATE', message: 'Este CNPJ já está em uso.' },
      ]);
    }
    const now = new Date().toISOString();
    const created: Terceirizada = {
      id: `terc-${terceirizadasDb.length + 1}`,
      nome: body.nome.trim(),
      cnpj: body.cnpj.trim(),
      emailContato: body.emailContato ? body.emailContato.trim() : null,
      telefoneContato: body.telefoneContato ? body.telefoneContato.trim() : null,
      codigoExterno: body.codigoExterno ? body.codigoExterno.trim() : null,
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };
    terceirizadasDb.push(created);
    return HttpResponse.json(created, { status: 201, headers: headersWithCorr(request) });
  }),

  http.patch(`${API_BASE}/api/v1/terceirizadas/:id`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const found = terceirizadasDb.find((t) => t.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrada', 'Empresa terceirizada não encontrada.');
    const body = (await request.json()) as UpdateTerceirizadaRequest;
    if (body.nome !== undefined) found.nome = body.nome.trim();
    if (body.cnpj !== undefined) found.cnpj = body.cnpj.trim();
    if (body.emailContato !== undefined) found.emailContato = body.emailContato ? body.emailContato.trim() : null;
    if (body.telefoneContato !== undefined) found.telefoneContato = body.telefoneContato ? body.telefoneContato.trim() : null;
    if (body.codigoExterno !== undefined) found.codigoExterno = body.codigoExterno ? body.codigoExterno.trim() : null;
    if (body.ativo !== undefined) found.ativo = body.ativo;
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.delete(`${API_BASE}/api/v1/terceirizadas/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') return problem(request, 403, 'Acesso negado', 'Restrito a administradores.');
    const found = terceirizadasDb.find((t) => t.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrada', 'Empresa terceirizada não encontrada.');
    if (instrumentosDb.some((i) => i.terceirizadaPadraoId === found.id && i.ativo)) {
      return problem(request, 409, 'Dependência ativa', 'Existem instrumentos ativos vinculados a esta terceirizada.');
    }
    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204, headers: headersWithCorr(request) });
  }),

  // ================= INSTRUMENTOS =================
  http.get(`${API_BASE}/api/v1/instrumentos`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    let list = isGlobal ? [...instrumentosDb] : instrumentosDb.filter((i) => i.filialId === actor.filialId);

    const filialId = url.searchParams.get('filialId');
    const departamentoId = url.searchParams.get('departamentoId');
    const terceirizadaPadraoId = url.searchParams.get('terceirizadaPadraoId');
    const classificacao = url.searchParams.get('classificacao');
    const equipamentoCritico = url.searchParams.get('equipamentoCritico');
    const frequencia = url.searchParams.get('frequencia');
    const agendamentoAutomatico = url.searchParams.get('agendamentoAutomatico');
    const ativo = url.searchParams.get('ativo');
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();

    if (isGlobal && filialId) list = list.filter((i) => i.filialId === filialId);
    if (departamentoId) list = list.filter((i) => i.departamentoId === departamentoId);
    if (terceirizadaPadraoId) list = list.filter((i) => i.terceirizadaPadraoId === terceirizadaPadraoId);
    if (classificacao) list = list.filter((i) => i.classificacao === classificacao);
    if (equipamentoCritico === 'true' || equipamentoCritico === 'false') {
      list = list.filter((i) => i.equipamentoCritico === (equipamentoCritico === 'true'));
    }
    if (frequencia) list = list.filter((i) => i.frequencia === frequencia);
    if (agendamentoAutomatico === 'true' || agendamentoAutomatico === 'false') {
      list = list.filter((i) => i.agendamentoAutomatico === (agendamentoAutomatico === 'true'));
    }
    if (ativo === 'true' || ativo === 'false') list = list.filter((i) => i.ativo === (ativo === 'true'));
    if (q) {
      list = list.filter(
        (i) =>
          i.tag.toLowerCase().includes(q) ||
          i.nome.toLowerCase().includes(q) ||
          i.localizacao.toLowerCase().includes(q)
      );
    }

    return HttpResponse.json(paginate(list, url), { headers: headersWithCorr(request) });
  }),

  http.get(`${API_BASE}/api/v1/instrumentos/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = instrumentosDb.find((i) => i.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Instrumento não encontrado.');
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && found.filialId !== actor.filialId) {
      return problem(request, 403, 'Acesso negado', 'Instrumento pertence a outra filial.');
    }
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/instrumentos`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const body = (await request.json()) as CreateInstrumentoRequest;
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && body.filialId !== actor.filialId) {
      return problem(request, 403, 'Acesso negado', 'Operação permitida apenas na própria filial.');
    }
    if (
      instrumentosDb.some(
        (i) => i.filialId === body.filialId && i.tag.toLowerCase() === body.tag.trim().toLowerCase()
      )
    ) {
      return problem(request, 409, 'TAG duplicada', 'Já existe instrumento com esta TAG na filial.', [
        { field: 'tag', code: 'DUPLICATE', message: 'Esta TAG já está cadastrada nesta filial.' },
      ]);
    }
    const dept = departamentosDb.find((d) => d.id === body.departamentoId);
    const terc = body.terceirizadaPadraoId
      ? terceirizadasDb.find((t) => t.id === body.terceirizadaPadraoId)
      : null;
    const now = new Date().toISOString();
    const created: Instrumento = {
      id: `inst-${instrumentosDb.length + 1}`,
      filialId: body.filialId,
      departamentoId: body.departamentoId,
      departamentoNome: dept?.nome ?? 'Departamento',
      terceirizadaPadraoId: body.terceirizadaPadraoId ?? null,
      terceirizadaPadraoNome: terc?.nome ?? null,
      tag: body.tag.trim(),
      tagAnterior: body.tagAnterior ?? null,
      corEtiqueta: body.corEtiqueta ?? null,
      nome: body.nome.trim(),
      localizacao: body.localizacao.trim(),
      equipamentoAssociado: body.equipamentoAssociado ?? null,
      descricao: body.descricao ?? null,
      rangeInicial: body.rangeInicial ?? null,
      rangeFinal: body.rangeFinal ?? null,
      faixaUsoInicial: body.faixaUsoInicial ?? null,
      faixaUsoFinal: body.faixaUsoFinal ?? null,
      unidadeMedida: body.unidadeMedida.trim(),
      classificacao: body.classificacao,
      equipamentoCritico: body.equipamentoCritico,
      frequencia: body.frequencia,
      periodicidadeDias: calcPeriodicidade(body.frequencia, body.periodicidadeDias),
      numeroSap: body.numeroSap ?? null,
      numeroPlano: body.numeroPlano ?? null,
      agendamentoAutomatico: body.agendamentoAutomatico,
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };
    instrumentosDb.push(created);
    return HttpResponse.json(created, { status: 201, headers: headersWithCorr(request) });
  }),

  http.patch(`${API_BASE}/api/v1/instrumentos/:id`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const found = instrumentosDb.find((i) => i.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Instrumento não encontrado.');
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && found.filialId !== actor.filialId) {
      return problem(request, 403, 'Acesso negado', 'Instrumento pertence a outra filial.');
    }
    const body = (await request.json()) as UpdateInstrumentoRequest;
    Object.assign(found, body);
    if (body.departamentoId) {
      const dept = departamentosDb.find((d) => d.id === body.departamentoId);
      if (dept) found.departamentoNome = dept.nome;
    }
    if (body.terceirizadaPadraoId !== undefined) {
      const terc = body.terceirizadaPadraoId
        ? terceirizadasDb.find((t) => t.id === body.terceirizadaPadraoId)
        : null;
      found.terceirizadaPadraoNome = terc?.nome ?? null;
    }
    if (body.frequencia || body.periodicidadeDias !== undefined) {
      found.periodicidadeDias = calcPeriodicidade(found.frequencia, body.periodicidadeDias ?? found.periodicidadeDias);
    }
    found.updatedAt = new Date().toISOString();
    return HttpResponse.json(found, { headers: headersWithCorr(request) });
  }),

  http.delete(`${API_BASE}/api/v1/instrumentos/:id`, ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(request, 403, 'Acesso negado', 'Apenas administradores podem inativar instrumentos.');
    }
    const found = instrumentosDb.find((i) => i.id === params.id);
    if (!found) return problem(request, 404, 'Não encontrado', 'Instrumento não encontrado.');
    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204, headers: headersWithCorr(request) });
  }),

  http.post(`${API_BASE}/api/v1/instrumentos/importacao`, async ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(request, 403, 'Acesso negado', 'Importação restrita a administradores.');
    }
    const url = new URL(request.url);
    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    const filialId = isGlobal ? url.searchParams.get('filialId') : actor.filialId;
    if (!filialId) {
      return problem(request, 400, 'Filial obrigatória', 'Informe a filial de destino da importação.');
    }
    return HttpResponse.json(
      {
        totalLidas: 3,
        criados: 2,
        atualizados: 0,
        ignorados: 0,
        erros: [
          {
            aba: 'AN-NR-MAN-1001',
            linha: 4,
            tag: 'ERR-04',
            motivo: 'Departamento não encontrado na filial.',
          },
        ],
      },
      { headers: headersWithCorr(request) }
    );
  }),

  // ================= PARAMETROS =================
  http.get(`${API_BASE}/api/v1/parametros`, ({ request }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    const url = new URL(request.url);
    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    const targetFilial = isGlobal ? url.searchParams.get('filialId') ?? GLOBAL_FILIAL_ID : actor.filialId;

    const resolved: ParametroResolved[] = parametrosDb.map((p) => {
      const hasFilialOverride = p.porFilial && targetFilial !== GLOBAL_FILIAL_ID && p.valores[targetFilial] !== undefined;
      const filialIdEfetiva = hasFilialOverride ? targetFilial : GLOBAL_FILIAL_ID;
      return {
        chave: p.chave,
        descricao: p.descricao,
        tipoValor: p.tipoValor,
        porFilial: p.porFilial,
        filialIdEfetiva,
        valor: p.valores[filialIdEfetiva] ?? '',
        valoresPermitidos: p.valoresPermitidos,
      };
    });

    return HttpResponse.json(resolved, { headers: headersWithCorr(request) });
  }),

  http.put(`${API_BASE}/api/v1/parametros/:chave`, async ({ request, params }) => {
    const actor = getActor(request);
    if (!actor) return problem(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    if (actor.role !== 'ADMINISTRADOR') {
      return problem(request, 403, 'Acesso negado', 'Apenas administradores podem alterar parâmetros.');
    }
    const def = parametrosDb.find((p) => p.chave === params.chave);
    if (!def) return problem(request, 404, 'Não encontrado', 'Parâmetro não encontrado.');
    const body = (await request.json()) as UpsertParametroValorRequest;
    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && body.filialId !== actor.filialId) {
      return problem(request, 403, 'Acesso negado', 'Administrador local só pode alterar a própria filial.');
    }
    if (def.tipoValor === 'NUMERO' && Number.isNaN(Number(body.valor))) {
      return problem(request, 422, 'Valor inválido', 'O valor informado deve ser numérico.', [
        { field: 'valor', code: 'INVALID', message: 'Informe um número válido.' },
      ]);
    }
    if (def.tipoValor === 'LISTA' && def.valoresPermitidos && !def.valoresPermitidos.includes(body.valor)) {
      return problem(request, 422, 'Valor inválido', 'Valor não permitido para este parâmetro.', [
        { field: 'valor', code: 'INVALID', message: 'Selecione um valor permitido.' },
      ]);
    }
    def.valores[body.filialId] = body.valor.trim();
    const resolved: ParametroResolved = {
      chave: def.chave,
      descricao: def.descricao,
      tipoValor: def.tipoValor,
      porFilial: def.porFilial,
      filialIdEfetiva: body.filialId,
      valor: def.valores[body.filialId]!,
      valoresPermitidos: def.valoresPermitidos,
    };
    return HttpResponse.json(resolved, { headers: headersWithCorr(request) });
  }),
];
