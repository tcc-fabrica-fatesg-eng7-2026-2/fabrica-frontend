import type { PageMeta } from '../../iam/types/iam.types';

export type ClassificacaoInstrumento = 'PCC' | 'PPRO' | 'NORMA' | 'CONTROLE';
export type FrequenciaCalibracao = 'SEMESTRAL' | 'ANUAL' | 'PERSONALIZADA';
export type TipoValorParametro = 'NUMERO' | 'LISTA' | 'BOOLEAN' | 'TEXTO';

export interface PageResponse<T> {
  data: T[];
  meta: PageMeta;
}

export interface Filial {
  id: string;
  nome: string;
  cnpj: string;
  endereco: string | null;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFilialRequest {
  nome: string;
  cnpj: string;
  endereco: string | null;
}

export interface UpdateFilialRequest {
  nome?: string;
  cnpj?: string;
  endereco?: string | null;
  ativo?: boolean;
}

export interface FilialListParams {
  ativo?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export interface Departamento {
  id: string;
  filialId: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartamentoRequest {
  filialId: string;
  nome: string;
  codigo: string | null;
  descricao: string | null;
}

export interface UpdateDepartamentoRequest {
  nome?: string;
  codigo?: string | null;
  descricao?: string | null;
  ativo?: boolean;
}

export interface DepartamentoListParams {
  filialId?: string;
  ativo?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export interface Terceirizada {
  id: string;
  nome: string;
  cnpj: string;
  emailContato: string | null;
  telefoneContato: string | null;
  codigoExterno: string | null;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTerceirizadaRequest {
  nome: string;
  cnpj: string;
  emailContato: string | null;
  telefoneContato: string | null;
  codigoExterno: string | null;
}

export interface UpdateTerceirizadaRequest {
  nome?: string;
  cnpj?: string;
  emailContato?: string | null;
  telefoneContato?: string | null;
  codigoExterno?: string | null;
  ativo?: boolean;
}

export interface TerceirizadaListParams {
  ativo?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export interface Instrumento {
  id: string;
  filialId: string;
  departamentoId: string;
  departamentoNome: string;
  terceirizadaPadraoId: string | null;
  terceirizadaPadraoNome: string | null;
  tag: string;
  tagAnterior: string | null;
  corEtiqueta: string | null;
  nome: string;
  localizacao: string;
  equipamentoAssociado: string | null;
  descricao: string | null;
  rangeInicial: number | null;
  rangeFinal: number | null;
  faixaUsoInicial: number | null;
  faixaUsoFinal: number | null;
  unidadeMedida: string;
  classificacao: ClassificacaoInstrumento;
  equipamentoCritico: boolean;
  frequencia: FrequenciaCalibracao;
  periodicidadeDias: number;
  numeroSap: string | null;
  numeroPlano: string | null;
  agendamentoAutomatico: boolean;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInstrumentoRequest {
  filialId: string;
  departamentoId: string;
  terceirizadaPadraoId: string | null;
  tag: string;
  tagAnterior: string | null;
  corEtiqueta: string | null;
  nome: string;
  localizacao: string;
  equipamentoAssociado: string | null;
  descricao: string | null;
  rangeInicial: number | null;
  rangeFinal: number | null;
  faixaUsoInicial: number | null;
  faixaUsoFinal: number | null;
  unidadeMedida: string;
  classificacao: ClassificacaoInstrumento;
  equipamentoCritico: boolean;
  frequencia: FrequenciaCalibracao;
  periodicidadeDias: number | null;
  numeroSap: string | null;
  numeroPlano: string | null;
  agendamentoAutomatico: boolean;
}

export interface UpdateInstrumentoRequest {
  departamentoId?: string;
  terceirizadaPadraoId?: string | null;
  tag?: string;
  tagAnterior?: string | null;
  corEtiqueta?: string | null;
  nome?: string;
  localizacao?: string;
  equipamentoAssociado?: string | null;
  descricao?: string | null;
  rangeInicial?: number | null;
  rangeFinal?: number | null;
  faixaUsoInicial?: number | null;
  faixaUsoFinal?: number | null;
  unidadeMedida?: string;
  classificacao?: ClassificacaoInstrumento;
  equipamentoCritico?: boolean;
  frequencia?: FrequenciaCalibracao;
  periodicidadeDias?: number | null;
  numeroSap?: string | null;
  numeroPlano?: string | null;
  agendamentoAutomatico?: boolean;
  ativo?: boolean;
}

export interface InstrumentoListParams {
  filialId?: string;
  departamentoId?: string;
  terceirizadaPadraoId?: string;
  classificacao?: ClassificacaoInstrumento;
  equipamentoCritico?: boolean;
  frequencia?: FrequenciaCalibracao;
  agendamentoAutomatico?: boolean;
  ativo?: boolean;
  q?: string;
  page?: number;
  size?: number;
}

export interface ImportacaoErroItem {
  aba: string;
  linha: number;
  tag: string | null;
  motivo: string;
}

export interface ImportacaoRelatorio {
  totalLidas: number;
  criados: number;
  atualizados: number;
  ignorados: number;
  erros: ImportacaoErroItem[];
}

export interface ParametroResolved {
  chave: string;
  descricao: string;
  tipoValor: TipoValorParametro;
  porFilial: boolean;
  filialIdEfetiva: string;
  valor: string;
  valoresPermitidos?: string[];
}

export interface UpsertParametroValorRequest {
  filialId: string;
  valor: string;
}
