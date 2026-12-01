import { http, HttpResponse } from 'msw';
import {
  GLOBAL_FILIAL_ID,
  type AuthTokens,
  type CreateInstrumentadorRequest,
  type Instrumentador,
  type LoginRequest,
  type RefreshTokenRequest,
  type UpdateInstrumentadorRequest,
} from '../../modules/iam/types/iam.types';

const API_BASE = 'http://localhost:8080';

interface MockUserRecord extends Instrumentador {
  senha: string;
}

const INITIAL_USERS: MockUserRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    nome: 'Administrador Global',
    matricula: 'ADM-0001',
    email: 'admin@fabrica.com.br',
    telefone: '(62) 99999-0001',
    login: 'admin',
    senha: 'admin123',
    role: 'ADMINISTRADOR',
    filialId: GLOBAL_FILIAL_ID,
    ativo: true,
    createdAt: '2026-11-29T10:00:00Z',
    updatedAt: '2026-11-29T10:00:00Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    nome: 'Fernanda Gestora Local',
    matricula: 'ADM-0002',
    email: 'fernanda.local@fabrica.com.br',
    telefone: '(62) 99999-0002',
    login: 'admin.local',
    senha: 'admin123',
    role: 'ADMINISTRADOR',
    filialId: 'filial-neropolis',
    ativo: true,
    createdAt: '2026-11-29T11:00:00Z',
    updatedAt: '2026-11-29T11:00:00Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    nome: 'Carlos Eduardo Silva',
    matricula: 'INST-0042',
    email: 'carlos.silva@fabrica.com.br',
    telefone: '(62) 99999-1234',
    login: 'carlos.silva',
    senha: 'senha123',
    role: 'INSTRUMENTADOR',
    filialId: 'filial-neropolis',
    ativo: true,
    createdAt: '2026-11-30T09:00:00Z',
    updatedAt: '2026-11-30T09:00:00Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    nome: 'Ana Paula Souza',
    matricula: 'INST-0099',
    email: 'ana.souza@fabrica.com.br',
    telefone: '(62) 98888-4444',
    login: 'ana.souza',
    senha: 'senha123',
    role: 'INSTRUMENTADOR',
    filialId: 'filial-anapolis',
    ativo: true,
    createdAt: '2026-11-30T10:00:00Z',
    updatedAt: '2026-11-30T10:00:00Z',
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    nome: 'Marcos Inativo',
    matricula: 'INST-0077',
    email: 'marcos.inativo@fabrica.com.br',
    telefone: null,
    login: 'marcos.inativo',
    senha: 'senha123',
    role: 'INSTRUMENTADOR',
    filialId: 'filial-neropolis',
    ativo: false,
    createdAt: '2026-11-28T08:00:00Z',
    updatedAt: '2026-11-30T15:00:00Z',
  },
];

let usersDb: MockUserRecord[] = structuredClone(INITIAL_USERS);

export function resetMockIamDb(): void {
  usersDb = structuredClone(INITIAL_USERS);
}

export function getMockUsers(): MockUserRecord[] {
  return usersDb;
}

function toPublicUser(user: MockUserRecord): Instrumentador {
  const { senha: _senha, ...pub } = user;
  void _senha;
  return pub;
}

function correlationHeaders(request: Request, extra?: Record<string, string>): Record<string, string> {
  const correlationId = request.headers.get('X-Correlation-Id') ?? 'corr-mock-0001';
  return {
    'X-Correlation-Id': correlationId,
    ...extra,
  };
}

function problemResponse(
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
    {
      status,
      headers: correlationHeaders(request, { 'Content-Type': 'application/problem+json' }),
    }
  );
}

function authenticateRequest(request: Request): MockUserRecord | null {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice('Bearer '.length).trim();
  if (!token.startsWith('access-')) return null;
  const login = token.slice('access-'.length);
  const user = usersDb.find((u) => u.login.toLowerCase() === login.toLowerCase());
  if (!user || !user.ativo) return null;
  return user;
}

export const handlers = [
  http.get(`${API_BASE}/api/v1/health`, ({ request }) => {
    return HttpResponse.json(
      {
        status: 'UP',
        service: 'api-gateway',
        timestamp: '2026-12-01T15:00:00Z',
      },
      { headers: correlationHeaders(request) }
    );
  }),

  http.post(`${API_BASE}/api/v1/auth/login`, async ({ request }) => {
    const body = (await request.json()) as LoginRequest;
    const login = (body.login ?? '').trim().toLowerCase();
    const user = usersDb.find((u) => u.login.toLowerCase() === login);

    if (!user || user.senha !== body.senha || !user.ativo) {
      return problemResponse(
        request,
        401,
        'Falha de autenticação',
        'Credenciais inválidas ou usuário inativo.'
      );
    }

    const tokens: AuthTokens = {
      accessToken: `access-${user.login}`,
      refreshToken: `refresh-${user.login}`,
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    };

    return HttpResponse.json(tokens, { headers: correlationHeaders(request) });
  }),

  http.post(`${API_BASE}/api/v1/auth/refresh`, async ({ request }) => {
    const body = (await request.json()) as RefreshTokenRequest;
    const token = body.refreshToken ?? '';
    if (!token.startsWith('refresh-')) {
      return problemResponse(request, 401, 'Sessão inválida', 'Refresh token inválido ou expirado.');
    }
    const login = token.slice('refresh-'.length);
    const user = usersDb.find((u) => u.login.toLowerCase() === login.toLowerCase());
    if (!user || !user.ativo) {
      return problemResponse(
        request,
        401,
        'Sessão inválida',
        'Usuário inativo ou não autorizado para renovação.'
      );
    }

    const tokens: AuthTokens = {
      accessToken: `access-${user.login}`,
      refreshToken: `refresh-${user.login}`,
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    };

    return HttpResponse.json(tokens, { headers: correlationHeaders(request) });
  }),

  http.get(`${API_BASE}/api/v1/auth/me`, ({ request }) => {
    const user = authenticateRequest(request);
    if (!user) {
      return problemResponse(request, 401, 'Não autenticado', 'Token ausente, expirado ou inválido.');
    }
    return HttpResponse.json(toPublicUser(user), { headers: correlationHeaders(request) });
  }),

  http.get(`${API_BASE}/api/v1/instrumentadores`, ({ request }) => {
    const actor = authenticateRequest(request);
    if (!actor) {
      return problemResponse(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    }

    const url = new URL(request.url);
    const filialParam = url.searchParams.get('filialId');
    const ativoParam = url.searchParams.get('ativo');
    const roleParam = url.searchParams.get('role');
    const qParam = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');

    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && filialParam && filialParam !== actor.filialId) {
      return problemResponse(
        request,
        403,
        'Acesso negado',
        'Você não tem permissão para consultar outra filial.'
      );
    }

    let list = [...usersDb];
    if (!isGlobal) {
      list = list.filter((u) => u.filialId === actor.filialId);
    } else if (filialParam) {
      list = list.filter((u) => u.filialId === filialParam);
    }

    if (actor.role === 'INSTRUMENTADOR') {
      list = list.filter((u) => u.ativo);
    } else if (ativoParam === 'true' || ativoParam === 'false') {
      const expected = ativoParam === 'true';
      list = list.filter((u) => u.ativo === expected);
    }

    if (roleParam) {
      list = list.filter((u) => u.role === roleParam);
    }

    if (qParam) {
      list = list.filter(
        (u) =>
          u.nome.toLowerCase().includes(qParam) ||
          u.matricula.toLowerCase().includes(qParam) ||
          u.email.toLowerCase().includes(qParam)
      );
    }

    const totalElements = list.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const start = page * size;
    const sliced = list.slice(start, start + size).map(toPublicUser);

    return HttpResponse.json(
      {
        data: sliced,
        meta: {
          page,
          size,
          totalElements,
          totalPages: totalElements === 0 ? 0 : totalPages,
        },
      },
      { headers: correlationHeaders(request) }
    );
  }),

  http.get(`${API_BASE}/api/v1/instrumentadores/:id`, ({ request, params }) => {
    const actor = authenticateRequest(request);
    if (!actor) {
      return problemResponse(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    }

    const found = usersDb.find((u) => u.id === params.id);
    if (!found) {
      return problemResponse(request, 404, 'Não encontrado', 'Instrumentador não encontrado.');
    }

    const isGlobal = actor.role === 'ADMINISTRADOR' && actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && found.filialId !== actor.filialId) {
      return problemResponse(
        request,
        403,
        'Acesso negado',
        'Instrumentador pertence a outra filial.'
      );
    }

    return HttpResponse.json(toPublicUser(found), { headers: correlationHeaders(request) });
  }),

  http.post(`${API_BASE}/api/v1/instrumentadores`, async ({ request }) => {
    const actor = authenticateRequest(request);
    if (!actor) {
      return problemResponse(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    }
    if (actor.role !== 'ADMINISTRADOR') {
      return problemResponse(request, 403, 'Acesso negado', 'Operação restrita a administradores.');
    }

    const body = (await request.json()) as CreateInstrumentadorRequest;
    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && body.filialId !== actor.filialId) {
      return problemResponse(
        request,
        403,
        'Acesso negado',
        'Administrador local só pode cadastrar na própria filial.'
      );
    }

    if (usersDb.some((u) => u.login.toLowerCase() === body.login.trim().toLowerCase())) {
      return problemResponse(request, 409, 'Conflito de unicidade', 'Já existe um usuário com este login.', [
        { field: 'login', code: 'DUPLICATE', message: 'Este login já está em uso.' },
      ]);
    }
    if (usersDb.some((u) => u.email.toLowerCase() === body.email.trim().toLowerCase())) {
      return problemResponse(request, 409, 'Conflito de unicidade', 'Já existe um usuário com este e-mail.', [
        { field: 'email', code: 'DUPLICATE', message: 'Este e-mail já está em uso.' },
      ]);
    }
    if (usersDb.some((u) => u.matricula.toLowerCase() === body.matricula.trim().toLowerCase())) {
      return problemResponse(request, 409, 'Conflito de unicidade', 'Já existe um usuário com esta matrícula.', [
        { field: 'matricula', code: 'DUPLICATE', message: 'Esta matrícula já está em uso.' },
      ]);
    }

    const now = new Date().toISOString();
    const created: MockUserRecord = {
      id: `99999999-9999-4999-8999-${String(usersDb.length + 1).padStart(12, '0')}`,
      nome: body.nome.trim(),
      matricula: body.matricula.trim(),
      email: body.email.trim(),
      telefone: body.telefone ? body.telefone.trim() : null,
      login: body.login.trim(),
      senha: body.senha,
      role: body.role,
      filialId: body.filialId.trim(),
      ativo: true,
      createdAt: now,
      updatedAt: now,
    };

    usersDb.push(created);
    return HttpResponse.json(toPublicUser(created), {
      status: 201,
      headers: correlationHeaders(request),
    });
  }),

  http.patch(`${API_BASE}/api/v1/instrumentadores/:id`, async ({ request, params }) => {
    const actor = authenticateRequest(request);
    if (!actor) {
      return problemResponse(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    }
    if (actor.role !== 'ADMINISTRADOR') {
      return problemResponse(request, 403, 'Acesso negado', 'Operação restrita a administradores.');
    }

    const found = usersDb.find((u) => u.id === params.id);
    if (!found) {
      return problemResponse(request, 404, 'Não encontrado', 'Instrumentador não encontrado.');
    }

    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && found.filialId !== actor.filialId) {
      return problemResponse(request, 403, 'Acesso negado', 'Fora da filial autorizada.');
    }

    const body = (await request.json()) as UpdateInstrumentadorRequest;

    if (
      body.email &&
      usersDb.some(
        (u) => u.id !== found.id && u.email.toLowerCase() === body.email!.trim().toLowerCase()
      )
    ) {
      return problemResponse(request, 409, 'Conflito de unicidade', 'E-mail já cadastrado.', [
        { field: 'email', code: 'DUPLICATE', message: 'Este e-mail já está em uso.' },
      ]);
    }
    if (
      body.matricula &&
      usersDb.some(
        (u) =>
          u.id !== found.id && u.matricula.toLowerCase() === body.matricula!.trim().toLowerCase()
      )
    ) {
      return problemResponse(request, 409, 'Conflito de unicidade', 'Matrícula já cadastrada.', [
        { field: 'matricula', code: 'DUPLICATE', message: 'Esta matrícula já está em uso.' },
      ]);
    }

    if (body.nome !== undefined) found.nome = body.nome.trim();
    if (body.matricula !== undefined) found.matricula = body.matricula.trim();
    if (body.email !== undefined) found.email = body.email.trim();
    if (body.telefone !== undefined) found.telefone = body.telefone ? body.telefone.trim() : null;
    if (body.senha !== undefined && body.senha.length > 0) found.senha = body.senha;
    if (body.role !== undefined) found.role = body.role;
    if (body.filialId !== undefined) found.filialId = body.filialId.trim();
    if (body.ativo !== undefined) found.ativo = body.ativo;
    found.updatedAt = new Date().toISOString();

    return HttpResponse.json(toPublicUser(found), { headers: correlationHeaders(request) });
  }),

  http.delete(`${API_BASE}/api/v1/instrumentadores/:id`, ({ request, params }) => {
    const actor = authenticateRequest(request);
    if (!actor) {
      return problemResponse(request, 401, 'Não autenticado', 'Autenticação obrigatória.');
    }
    if (actor.role !== 'ADMINISTRADOR') {
      return problemResponse(request, 403, 'Acesso negado', 'Operação restrita a administradores.');
    }

    const found = usersDb.find((u) => u.id === params.id);
    if (!found) {
      return problemResponse(request, 404, 'Não encontrado', 'Instrumentador não encontrado.');
    }

    const isGlobal = actor.filialId === GLOBAL_FILIAL_ID;
    if (!isGlobal && found.filialId !== actor.filialId) {
      return problemResponse(request, 403, 'Acesso negado', 'Fora da filial autorizada.');
    }

    if (found.id === actor.id) {
      return problemResponse(
        request,
        409,
        'Operação não permitida',
        'Não é permitido inativar a própria conta autenticada.'
      );
    }

    const activeAdmins = usersDb.filter((u) => u.role === 'ADMINISTRADOR' && u.ativo);
    if (found.role === 'ADMINISTRADOR' && activeAdmins.length <= 1) {
      return problemResponse(
        request,
        409,
        'Operação não permitida',
        'Não é possível inativar o último administrador ativo do sistema.'
      );
    }

    found.ativo = false;
    found.updatedAt = new Date().toISOString();
    return new HttpResponse(null, { status: 204, headers: correlationHeaders(request) });
  }),
];
