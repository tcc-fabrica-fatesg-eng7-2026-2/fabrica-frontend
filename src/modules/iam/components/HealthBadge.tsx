import { CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';
import { useHealth } from '../hooks/useHealth';

export function HealthBadge() {
  const { data, isPending, isError, isFetching, refetch } = useHealth();

  if (isPending) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
        <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        <span>Verificando disponibilidade...</span>
      </div>
    );
  }

  if (isError || data?.status !== 'UP') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
        <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-semibold">Plataforma Indisponível</span>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-red-300 bg-white px-2 py-1 text-xs font-medium text-red-800 hover:bg-red-100 disabled:opacity-60"
        >
          <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
          Verificar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Plataforma Operacional ({data.service})</span>
    </div>
  );
}
