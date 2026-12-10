import { RefreshCw, WifiOff } from 'lucide-react';
import { useHealth } from '../hooks/useHealth';

export function HealthBadge() {
  const { data, isPending, isError, isFetching, refetch } = useHealth();

  if (isPending) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-100/90 px-3 py-1 text-xs font-medium text-slate-600">
        <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-600" aria-hidden="true" />
        <span>Verificando disponibilidade...</span>
      </div>
    );
  }

  if (isError || data?.status !== 'UP') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200/90 bg-red-50/90 px-3 py-2 text-xs text-red-800 shadow-2xs">
        <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-semibold">Plataforma Indisponível</span>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60"
        >
          <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
          Verificar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-2xs">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      <span>Plataforma Operacional ({data.service})</span>
    </div>
  );
}
