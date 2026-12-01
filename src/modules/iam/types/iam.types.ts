export type Role = 'ADMINISTRADOR' | 'INSTRUMENTADOR';

export const GLOBAL_FILIAL_ID = '-1';

export interface HealthStatus {
  status: 'UP' | 'DOWN';
  service: string;
  timestamp: string;
}

export interface LoginRequest {
  login: string;
  senha: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresInSeconds: number;
}

export interface Instrumentador {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  telefone: string | null;
  login: string;
  role: Role;
  filialId: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInstrumentadorRequest {
  nome: string;
  matricula: string;
  email: string;
  telefone: string | null;
  login: string;
  senha: string;
  role: Role;
  filialId: string;
}

export interface UpdateInstrumentadorRequest {
  nome?: string;
  matricula?: string;
  email?: string;
  telefone?: string | null;
  senha?: string;
  role?: Role;
  filialId?: string;
  ativo?: boolean;
}

export interface PageMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface InstrumentadorPageResponse {
  data: Instrumentador[];
  meta: PageMeta;
}

export interface InstrumentadorListParams {
  filialId?: string;
  ativo?: boolean;
  role?: Role;
  q?: string;
  page?: number;
  size?: number;
}

export function isGlobalAdmin(user: Pick<Instrumentador, 'role' | 'filialId'> | null | undefined): boolean {
  return Boolean(user && user.role === 'ADMINISTRADOR' && user.filialId === GLOBAL_FILIAL_ID);
}

export function isAdmin(user: Pick<Instrumentador, 'role'> | null | undefined): boolean {
  return Boolean(user && user.role === 'ADMINISTRADOR');
}
