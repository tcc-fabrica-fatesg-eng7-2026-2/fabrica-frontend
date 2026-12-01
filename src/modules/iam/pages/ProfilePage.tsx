import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import {
  formatDateTimePtBr,
  formatFilialLabel,
  formatRoleLabel,
} from '../../../shared/utils/formatters';
import { authApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { isGlobalAdmin } from '../types/iam.types';

export function ProfilePage() {
  const { user: sessionUser } = useAuth();

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['iam', 'me'],
    queryFn: ({ signal }) => authApi.getMe(signal),
    initialData: sessionUser ?? undefined,
  });

  const profile = data ?? sessionUser;
  const problem = isError ? normalizeUnknownError(error) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Meu Perfil</h1>
          <p className="mt-1 text-sm text-slate-600">
            Dados cadastrais e permissões da sua conta autenticada (modo leitura).
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refetch()} loading={isFetching}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Atualizar
        </Button>
      </div>

      {isPending && !profile && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando dados do perfil..." />
        </div>
      )}

      {problem && (
        <Alert
          variant="error"
          title={problem.title}
          message={problem.detail}
          correlationId={problem.correlationId}
          onRetry={() => void refetch()}
        />
      )}

      {profile && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{profile.nome}</h2>
              <p className="text-sm text-slate-500">Login: {profile.login}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={profile.ativo ? 'success' : 'danger'}>
                {profile.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
              <Badge variant={profile.role === 'ADMINISTRADOR' ? 'primary' : 'neutral'}>
                {formatRoleLabel(profile.role)}
              </Badge>
            </div>
          </div>

          <dl className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Matrícula
              </dt>
              <dd className="mt-1 font-mono text-sm font-medium text-slate-900">
                {profile.matricula}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                E-mail
              </dt>
              <dd className="mt-1 text-sm text-slate-900">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Telefone
              </dt>
              <dd className="mt-1 text-sm text-slate-900">{profile.telefone ?? 'Não informado'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Filial de Atuação
              </dt>
              <dd className="mt-1 text-sm text-slate-900">
                <Badge variant={isGlobalAdmin(profile) ? 'success' : 'neutral'}>
                  {formatFilialLabel(profile.filialId)}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Criado em
              </dt>
              <dd className="mt-1 text-sm text-slate-700">{formatDateTimePtBr(profile.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Última atualização
              </dt>
              <dd className="mt-1 text-sm text-slate-700">{formatDateTimePtBr(profile.updatedAt)}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
