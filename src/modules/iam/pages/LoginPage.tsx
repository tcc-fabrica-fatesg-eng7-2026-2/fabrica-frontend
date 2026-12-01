import { zodResolver } from '@hookform/resolvers/zod';
import { Activity, Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-white shadow-md">
            <Activity className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Acesso ao Sistema</h1>
          <p className="mt-1 text-sm text-slate-600">
            Fábrica Calibração — Gestão Metrológica Industrial
          </p>
          <div className="mt-4 w-full flex justify-center">
            <HealthBadge />
          </div>
        </div>

        {sessionMessage && !submitError && (
          <div className="mb-4">
            <Alert variant="warning" title="Sessão encerrada" message={sessionMessage} />
          </div>
        )}

        {submitError && (
          <div className="mb-4">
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
                className="rounded p-1 text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            {...register('senha')}
          />

          <Button type="submit" loading={isSubmitting} className="w-full py-2.5">
            <Lock className="h-4 w-4" aria-hidden="true" />
            Entrar
          </Button>
        </form>
      </div>
    </div>
  );
}
