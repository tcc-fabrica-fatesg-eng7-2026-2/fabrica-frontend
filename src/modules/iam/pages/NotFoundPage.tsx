import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../shared/components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function NotFoundPage() {
  const { status } = useAuth();
  const homePath = status === 'AUTHENTICATED' ? '/' : '/login';

  return (
    <div className="bg-login-grid flex min-h-[75vh] items-center justify-center rounded-2xl px-4 py-12">
      <div className="flex max-w-md flex-col items-center rounded-2xl border border-slate-200/90 bg-white/95 px-8 py-12 text-center shadow-lg shadow-slate-900/5 backdrop-blur-xs">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 ring-1 ring-slate-200/80">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-semibold tracking-wider text-slate-400 uppercase">
          Erro 404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Página Não Encontrada
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          O endereço solicitado não existe na plataforma ou foi movido.
        </p>
        <div className="mt-6">
          <Link to={homePath}>
            <Button variant="primary">
              {status === 'AUTHENTICATED' ? 'Voltar ao Início' : 'Ir para o Login'}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
