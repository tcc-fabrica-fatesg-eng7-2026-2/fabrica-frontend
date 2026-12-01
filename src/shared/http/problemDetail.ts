export interface FieldErrorItem {
  field: string;
  code: string;
  message: string;
}

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  errors?: FieldErrorItem[];
  correlationId?: string;
}

export class ApiProblemError extends Error {
  public readonly type: string;
  public readonly title: string;
  public readonly status: number;
  public readonly detail: string;
  public readonly instance?: string;
  public readonly errors: FieldErrorItem[];
  public readonly correlationId?: string;

  constructor(problem: ProblemDetail) {
    super(problem.detail || problem.title || 'Erro inesperado na comunicação com o servidor.');
    this.name = 'ApiProblemError';
    this.type = problem.type || 'about:blank';
    this.title = problem.title || 'Erro na operação';
    this.status = problem.status;
    this.detail = problem.detail || problem.title || 'Não foi possível concluir a operação.';
    this.instance = problem.instance;
    this.errors = Array.isArray(problem.errors) ? problem.errors : [];
    this.correlationId = problem.correlationId;
  }

  public isUnauthorized(): boolean {
    return this.status === 401;
  }

  public isForbidden(): boolean {
    return this.status === 403;
  }

  public isNotFound(): boolean {
    return this.status === 404;
  }

  public isConflict(): boolean {
    return this.status === 409;
  }

  public isValidationError(): boolean {
    return this.status === 422 || this.status === 400;
  }

  public isNetworkError(): boolean {
    return this.status === 0;
  }
}

export function normalizeUnknownError(error: unknown, fallbackCorrelationId?: string): ApiProblemError {
  if (error instanceof ApiProblemError) {
    return error;
  }
  return new ApiProblemError({
    type: 'about:blank',
    title: 'Falha de comunicação',
    status: 0,
    detail: 'Não foi possível conectar à plataforma. Verifique sua conexão e tente novamente.',
    correlationId: fallbackCorrelationId,
  });
}
