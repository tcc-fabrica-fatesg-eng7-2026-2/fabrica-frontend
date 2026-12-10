import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Gauge,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../../shared/components/BrandLogo';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { HealthBadge } from '../components/HealthBadge';
import { useAuth } from '../context/AuthContext';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';

interface LoginLocationState {
  from?: string;
}

const PLATFORM_HIGHLIGHTS = [
  {
    icon: Gauge,
    title: 'Monitoramento Preventivo de Vencimentos',
    description: 'Controle contínuo de prazos por criticidade (PCC, PPRO, Norma e Controle).',
  },
  {
    icon: FileCheck2,
    title: 'Certificados Metrológicos & PDF Seguro',
    description: 'Validação técnica auditável com reagendamento corretivo e download autenticado.',
  },
  {
    icon: ShieldCheck,
    title: 'Governança Multi-Filial & RBAC',
    description: 'Isolamento lógico por unidade fabril, JWT com refresh e trilha X-Correlation-Id.',
  },
] as const;

export function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      login: '',
      senha: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    clearSessionMessage();
    try {
      await login(values);
      const state = location.state as LoginLocationState | null;
      const target = state?.from && state.from !== '/login' ? state.from : '/';
      navigate(target, { replace: true });
    } catch (err) {
      const problem = normalizeUnknownError(err);
      if (problem.errors.length > 0) {
        for (const item of problem.errors) {
          if (item.field === 'login' || item.field === 'senha') {
            setError(item.field, { message: item.message });
          }
        }
      }
      setSubmitError(problem);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Painel Institucional à Esquerda (Desktop) */}
      <aside
        data-testid="login-institutional-panel"
        className="bg-brand-grid-dark relative hidden flex-col justify-between overflow-hidden border-r border-slate-800/80 p-10 text-slate-100 lg:col-span-5 lg:flex xl:p-12"
      >
        <div className="relative z-10 space-y-10">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo variant="full" theme="dark" size="lg" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              AN-NR-MAN-1001
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300/90 uppercase">
              Plataforma Industrial de Calibração
            </p>
            <h2 className="text-3xl leading-tight font-bold tracking-tight text-white xl:text-4xl">
              Automação Metrológica com Precisão e Rastreabilidade
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Centralize instrumentos, vencimentos, agendamentos com laboratórios terceirizados e
              pareceres técnicos em um ambiente corporativo integrado via API Gateway.
            </p>
          </div>

          <ul className="space-y-3.5">
            {PLATFORM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-400/20 bg-blue-500/15 text-cyan-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>Fábrica Calibração · Engenharia de Software</span>
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300">
            SDD · Spec Kit
          </span>
        </div>
      </aside>

      {/* Área de Autenticação à Direita com Fundo em Grade Técnica */}
      <main
        data-testid="login-grid-panel"
        className="bg-login-grid flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12"
      >
        <div className="w-full max-w-md space-y-6">
          {/* Cabeçalho compacto de marca para telas menores */}
          <div className="flex justify-center lg:hidden">
            <BrandLogo variant="full" theme="light" size="md" />
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-7 shadow-xl shadow-slate-900/[0.06] ring-1 ring-slate-900/[0.03] backdrop-blur-sm sm:p-9">
            <div className="mb-6 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Acesso ao Sistema
                </h1>
              </div>
              <p className="text-sm text-slate-600">
                Informe suas credenciais corporativas para acessar o painel metrológico.
              </p>
              <div className="pt-2">
                <HealthBadge />
              </div>
            </div>

            {sessionMessage && !submitError && (
              <div className="mb-5">
                <Alert variant="warning" title="Sessão encerrada" message={sessionMessage} />
              </div>
            )}

            {submitError && (
              <div className="mb-5">
                <Alert
                  variant="error"
                  title={submitError.title}
                  message={submitError.detail}
                  correlationId={submitError.correlationId}
                />
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <Input
                label="Login"
                placeholder="Ex.: admin ou carlos.silva"
                autoComplete="username"
                required
                error={errors.login?.message}
                {...register('login')}
              />

              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
                error={errors.senha?.message}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                    className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
                {...register('senha')}
              />

              <div className="pt-2">
                <Button type="submit" loading={isSubmitting} className="w-full py-2.5 text-sm">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Entrar
                </Button>
              </div>
            </form>
          </div>

          <p className="text-center text-xs text-slate-500">
            Acesso protegido via JWT · Comunicação centralizada pelo{' '}
            <span className="font-mono font-medium text-slate-700">api-gateway</span>
          </p>
        </div>
      </main>
    </div>
  );
}
