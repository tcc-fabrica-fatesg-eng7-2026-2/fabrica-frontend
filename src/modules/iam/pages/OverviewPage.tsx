import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CalendarClock,
  Clock,
  FileCheck2,
  Gauge,
  Hash,
  ShieldCheck,
  UserCircle2,
  Users,
  Webhook,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { formatFilialLabel, formatRoleLabel } from '../../../shared/utils/formatters';
import { useAgendamentosList } from '../../agendamentos/hooks/useAgendamentos';
import { useCertificadosList } from '../../agendamentos/hooks/useCertificados';
import { usePainelVencimentos } from '../../agendamentos/hooks/usePainel';
import { HealthBadge } from '../components/HealthBadge';
import { useAuth } from '../context/AuthContext';
import { isGlobalAdmin } from '../types/iam.types';

const MODULE_SHORTCUTS = [
  {
    to: '/painel',
    title: 'Painel de Vencimentos',
    description:
      'Acompanhe instrumentos vencidos ou a vencer, ajuste cronogramas e dispare o monitoramento.',
    icon: Gauge,
    iconBg: 'bg-amber-50 text-amber-700 ring-amber-200/70',
    category: 'Operação',
  },
  {
    to: '/agendamentos',
    title: 'Agendamentos',
    description:
      'Crie, aprove, reenvie ou acompanhe agendamentos de calibração com terceirizadas.',
    icon: CalendarClock,
    iconBg: 'bg-blue-50 text-blue-700 ring-blue-200/70',
    category: 'Operação',
  },
  {
    to: '/certificados',
    title: 'Certificados',
    description:
      'Emita pareceres metrológicos (aprovado/reprovado), abra corretivas e baixe PDFs autenticados.',
    icon: FileCheck2,
    iconBg: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
    category: 'Operação',
  },
  {
    to: '/cadastros',
    title: 'Filiais e Equipamentos',
    description:
      'Gerencie instrumentos AN-NR-MAN-1001, importação em lote (.xlsx/.csv), filiais e parâmetros.',
    icon: Building2,
    iconBg: 'bg-indigo-50 text-indigo-700 ring-indigo-200/70',
    category: 'Cadastros',
  },
  {
    to: '/integracoes',
    title: 'Integrações',
    description:
      'Monitore sincronizações com laboratórios externos (Metrika/ERP) e consulte logs de auditoria.',
    icon: Webhook,
    iconBg: 'bg-cyan-50 text-cyan-700 ring-cyan-200/70',
    category: 'Infraestrutura',
  },
  {
    to: '/notificacoes',
    title: 'Notificações',
    description:
      'Acompanhe histórico de disparos, reenvie falhas e configure canais SMTP e Webhook.',
    icon: Bell,
    iconBg: 'bg-violet-50 text-violet-700 ring-violet-200/70',
    category: 'Infraestrutura',
  },
  {
    to: '/instrumentadores',
    title: 'Gestão de Instrumentadores',
    description:
      'Consulte, filtre e gerencie os responsáveis técnicos conforme seu perfil e filial.',
    icon: Users,
    iconBg: 'bg-sky-50 text-sky-700 ring-sky-200/70',
    category: 'Governança',
  },
  {
    to: '/perfil',
    title: 'Meu Perfil',
    description:
      'Visualize seus dados cadastrais, matrícula, unidade fabril e metadados de conta.',
    icon: UserCircle2,
    iconBg: 'bg-slate-100 text-slate-700 ring-slate-200/80',
    category: 'Conta',
  },
] as const;

export function OverviewPage() {
  const { user } = useAuth();
  const isGlobal = isGlobalAdmin(user);
  const scopedFilialId = isGlobal ? undefined : user?.filialId;

  const painelQuery = usePainelVencimentos({
    filialId: scopedFilialId,
    page: 0,
    size: 50,
  });

  const agendamentosQuery = useAgendamentosList({
    filialId: scopedFilialId,
    status: 'PENDENTE_APROVACAO',
    page: 0,
    size: 1,
  });

  const certificadosQuery = useCertificadosList({
    statusValidacao: 'AGUARDANDO_VALIDACAO',
    page: 0,
    size: 1,
  });

  const painelItems = painelQuery.data?.data ?? [];
  const atrasadosCount = painelQuery.isError
    ? null
    : painelItems.filter((item) => item.situacaoPrazo === 'ATRASADO').length;
  const calibrarCount = painelQuery.isError
    ? null
    : painelItems.filter((item) => item.situacaoPrazo === 'CALIBRAR').length;
  const agendamentosPendentes = agendamentosQuery.isError
    ? null
    : (agendamentosQuery.data?.meta.totalElements ?? 0);
  const certificadosAguardando = certificadosQuery.isError
    ? null
    : (certificadosQuery.data?.meta.totalElements ?? 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Cabeçalho Executivo com Grade Sutil */}
      <section className="bg-login-grid relative overflow-hidden rounded-2xl border border-slate-200/90 p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/85 px-3 py-1 text-xs font-semibold text-blue-800 shadow-2xs">
              <span>Central Metrológica Industrial</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Visão Geral
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              Bem-vindo, <strong className="font-semibold text-slate-900">{user?.nome}</strong>.
              Acompanhe a saúde dos vencimentos, aprovações pendentes, pareceres de certificados e
              módulos ativos da plataforma.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <HealthBadge />
            <Link to="/painel">
              <Button size="sm">
                Abrir Painel
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Resumo de Contexto do Operador */}
      {user && (
        <section aria-label="Contexto do operador" className="grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Perfil de Acesso
              </p>
              <p className="mt-1 truncate text-base font-bold text-slate-900">
                {formatRoleLabel(user.role)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Escopo de Filial
              </p>
              <div className="mt-1.5">
                <Badge variant={isGlobal ? 'success' : 'primary'}>
                  {formatFilialLabel(user.filialId)}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200/80">
              <Hash className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Matrícula Funcional
              </p>
              <p className="mt-1 font-mono text-base font-bold text-slate-900">{user.matricula}</p>
            </div>
          </div>
        </section>
      )}

      {/* Indicadores Operacionais Resumidos */}
      <section aria-label="Indicadores operacionais" data-testid="overview-kpis" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider text-slate-500 uppercase">
            Indicadores Operacionais
          </h2>
          <span className="text-xs text-slate-500">
            Dados sincronizados via <span className="font-mono">api-gateway</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/painel"
            className="group rounded-2xl border border-red-200/80 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-red-700 uppercase">
                Vencidos / Atrasados
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="kpi-atrasados"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900"
            >
              {painelQuery.isPending ? '…' : atrasadosCount !== null ? atrasadosCount : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {painelQuery.isError ? 'Indisponível no momento' : 'Instrumentos fora do prazo'}
            </p>
          </Link>

          <Link
            to="/painel"
            className="group rounded-2xl border border-amber-200/80 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-amber-700 uppercase">
                A Calibrar
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="kpi-calibrar"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900"
            >
              {painelQuery.isPending ? '…' : calibrarCount !== null ? calibrarCount : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {painelQuery.isError ? 'Indisponível no momento' : 'Dentro da janela preventiva'}
            </p>
          </Link>

          <Link
            to="/agendamentos"
            className="group rounded-2xl border border-blue-200/80 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
                Agendamentos Pendentes
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="kpi-agendamentos"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900"
            >
              {agendamentosQuery.isPending
                ? '…'
                : agendamentosPendentes !== null
                  ? agendamentosPendentes
                  : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {agendamentosQuery.isError
                ? 'Indisponível no momento'
                : 'Aguardando aprovação técnica'}
            </p>
          </Link>

          <Link
            to="/certificados"
            className="group rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
                Certificados p/ Validação
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              data-testid="kpi-certificados"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900"
            >
              {certificadosQuery.isPending
                ? '…'
                : certificadosAguardando !== null
                  ? certificadosAguardando
                  : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {certificadosQuery.isError
                ? 'Indisponível no momento'
                : 'Pareceres metrológicos abertos'}
            </p>
          </Link>
        </div>
      </section>

      {/* Grade Completa de Módulos Ativos */}
      <section aria-label="Módulos da plataforma" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider text-slate-500 uppercase">
            Acesso Rápido aos Módulos
          </h2>
          <span className="text-xs text-slate-500">{MODULE_SHORTCUTS.length} módulos ativos</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MODULE_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${item.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-blue-700">
                        {item.title}
                      </h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">{item.description}</p>
                  </div>
                </div>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-blue-700"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
