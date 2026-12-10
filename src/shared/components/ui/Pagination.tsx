import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export interface PaginationProps {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onSizeChange?: (nextSize: number) => void;
}

export function Pagination({
  page,
  size,
  totalElements,
  totalPages,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentDisplay = page + 1;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-4 py-3 text-sm text-slate-600 sm:flex-row">
      <div className="flex items-center gap-3">
        <span>
          Total: <strong className="font-semibold text-slate-900">{totalElements}</strong> registro
          {totalElements === 1 ? '' : 's'}
        </span>
        {onSizeChange && (
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span>Por página:</span>
            <select
              aria-label="Itens por página"
              value={size}
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="rounded-lg border border-slate-300/90 bg-white px-2 py-1 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs">
          Página <strong>{currentDisplay}</strong> de <strong>{safeTotalPages}</strong>
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={currentDisplay >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
