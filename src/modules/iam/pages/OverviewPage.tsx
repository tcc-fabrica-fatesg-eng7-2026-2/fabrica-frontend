import { ArrowRight, CalendarClock, Gauge, ShieldCheck, UserCircle2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../shared/components/ui/Badge';
import { formatFilialLabel, formatRoleLabel } from '../../../shared/utils/formatters';
import { HealthBadge } from '../components/HealthBadge';
import { useAuth } from '../context/AuthContext';
import { isGlobalAdmin } from '../types/iam.types';

export function OverviewPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Visão Geral</h1>
          <p className="mt-1 text-sm text-slate-600">
            Bem-vindo, <strong className="text-slate-900">{user?.nome}</strong>. Acompanhe os
            módulos ativos da plataforma de automação de calibração.
          </p>
        </div>
        <HealthBadge />
      </div>

      {user && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Perfil de Acesso
            </p>
            <div className="mt-2 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <span className="text-base font-semibold text-slate-900">
                {formatRoleLabel(user.role)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Escopo de Filial
            </p>
            <div className="mt-2">
              <Badge variant={isGlobalAdmin(user) ? 'success' : 'primary'}>
                {formatFilialLabel(user.filialId)}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Matrícula Funcional
            </p>
            <p className="mt-2 font-mono text-base font-semibold text-slate-900">
              {user.matricula}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          to="/painel"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
              <Gauge className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Painel de Vencimentos</h2>
              <p className="mt-1 text-sm text-slate-600">
                Acompanhe instrumentos vencidos ou a vencer, ajuste cronogramas e dispare o
                monitoramento.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-700" />
        </Link>

        <Link
          to="/agendamentos"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
              <CalendarClock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Agendamentos</h2>
              <p className="mt-1 text-sm text-slate-600">
                Crie, aprove, reenvie ou acompanhe agendamentos de calibração com terceirizadas.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-700" />
        </Link>

        <Link
          to="/instrumentadores"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Gestão de Instrumentadores</h2>
              <p className="mt-1 text-sm text-slate-600">
                Consulte, filtre e gerencie os responsáveis técnicos conforme seu perfil e filial.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-700" />
        </Link>

        <Link
          to="/perfil"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-slate-100 p-3 text-slate-700">
              <UserCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Meu Perfil</h2>
              <p className="mt-1 text-sm text-slate-600">
                Visualize seus dados cadastrais, matrícula, unidade fabril e metadados de conta.
              </p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-700" />
        </Link>
      </div>
    </div>
  );
}
