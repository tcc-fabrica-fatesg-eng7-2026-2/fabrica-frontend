import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../shared/components/ui/Button';

export function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-slate-200/90 bg-white px-8 py-12 text-center shadow-sm">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-200/80">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="font-mono text-xs font-semibold tracking-wider text-red-600 uppercase">
        Erro 403 · Permissão Insuficiente
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        Acesso Não Autorizado
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Seu perfil ou escopo de filial não possui permissão para acessar esta funcionalidade.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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
