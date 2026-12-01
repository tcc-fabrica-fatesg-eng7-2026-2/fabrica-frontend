import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../shared/components/ui/Button';

export function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs">
      <div className="mb-4 rounded-full bg-red-50 p-3 text-red-700">
        <ShieldAlert className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-slate-900">Acesso Não Autorizado</h1>
      <p className="mt-2 text-sm text-slate-600">
        Seu perfil ou escopo de filial não possui permissão para acessar esta funcionalidade.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link to="/">
          <Button variant="primary">Voltar à Visão Geral</Button>
        </Link>
        <Link to="/instrumentadores">
          <Button variant="secondary">Ir para Instrumentadores</Button>
        </Link>
      </div>
    </div>
  );
}
