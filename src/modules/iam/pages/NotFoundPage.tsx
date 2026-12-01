import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../shared/components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function NotFoundPage() {
  const { status } = useAuth();
  const homePath = status === 'AUTHENTICATED' ? '/' : '/login';

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="flex max-w-md flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs">
        <div className="mb-4 rounded-full bg-slate-100 p-3 text-slate-600">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Página Não Encontrada</h1>
        <p className="mt-2 text-sm text-slate-600">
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
