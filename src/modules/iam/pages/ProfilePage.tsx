import { useQuery } from '@tanstack/react-query';
import { Building2, Calendar, Mail, Phone, RefreshCw, ShieldCheck, UserCircle2 } from 'lucide-react';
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
    <div className="mx-auto max-w-4xl space-y-6">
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
        <div className="flex justify-center rounded-2xl border border-slate-200/90 bg-white py-12 shadow-xs">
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
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="bg-login-grid flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-sm shadow-blue-900/20">
                <UserCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{profile.nome}</h2>
                <p className="font-mono text-xs text-slate-500">Login: {profile.login}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={profile.ativo ? 'success' : 'danger'}>
                {profile.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
              <Badge variant={profile.role === 'ADMINISTRADOR' ? 'primary' : 'neutral'}>
                {formatRoleLabel(profile.role)}
              </Badge>
            </div>
          </div>

          <dl className="grid gap-5 p-6 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                Matrícula
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-semibold text-slate-900">
                {profile.matricula}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Mail className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                E-mail
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">{profile.email}</dd>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Phone className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                Telefone
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">
                {profile.telefone ?? 'Não informado'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Building2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                Filial de Atuação
              </dt>
              <dd className="mt-1.5 text-sm text-slate-900">
                <Badge variant={isGlobalAdmin(profile) ? 'success' : 'neutral'}>
                  {formatFilialLabel(profile.filialId)}
                </Badge>
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Criado em
              </dt>
              <dd className="mt-1.5 text-sm text-slate-700">
                {formatDateTimePtBr(profile.createdAt)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Última atualização
              </dt>
              <dd className="mt-1.5 text-sm text-slate-700">
                {formatDateTimePtBr(profile.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
