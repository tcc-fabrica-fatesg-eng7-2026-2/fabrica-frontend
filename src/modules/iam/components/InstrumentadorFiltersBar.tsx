import { RotateCcw, Search } from 'lucide-react';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Select } from '../../../shared/components/ui/Select';
import { isAdmin, isGlobalAdmin, type Instrumentador, type Role } from '../types/iam.types';

export interface InstrumentadorFilterState {
  q: string;
  filialId: string;
  role: '' | Role;
  ativo: '' | 'true' | 'false';
}

export interface InstrumentadorFiltersBarProps {
  currentUser: Instrumentador;
  filters: InstrumentadorFilterState;
  onChange: (next: InstrumentadorFilterState) => void;
  onReset: () => void;
}

export function InstrumentadorFiltersBar({
  currentUser,
  filters,
  onChange,
  onReset,
}: InstrumentadorFiltersBarProps) {
  const canFilterFilial = isGlobalAdmin(currentUser);
  const canFilterStatus = isAdmin(currentUser);

  const hasActiveFilters =
    Boolean(filters.q) ||
    Boolean(filters.role) ||
    (canFilterFilial && Boolean(filters.filialId)) ||
    (canFilterStatus && Boolean(filters.ativo));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2">
          <Input
            label="Buscar"
            placeholder="Nome, matrícula ou e-mail..."
            value={filters.q}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
            rightElement={<Search className="h-4 w-4 text-slate-400" aria-hidden="true" />}
          />
        </div>

        <Input
          label="Filial"
          placeholder={canFilterFilial ? 'Todas as filiais' : currentUser.filialId}
          value={canFilterFilial ? filters.filialId : currentUser.filialId}
          readOnly={!canFilterFilial}
          onChange={(e) => {
            if (canFilterFilial) {
              onChange({ ...filters, filialId: e.target.value });
            }
          }}
        />

        <Select
          label="Perfil"
          value={filters.role}
          onChange={(e) => onChange({ ...filters, role: e.target.value as '' | Role })}
          options={[
            { value: '', label: 'Todos os perfis' },
            { value: 'ADMINISTRADOR', label: 'Administrador' },
            { value: 'INSTRUMENTADOR', label: 'Instrumentador' },
          ]}
        />

        {canFilterStatus && (
          <Select
            label="Status"
            value={filters.ativo}
            onChange={(e) =>
              onChange({ ...filters, ativo: e.target.value as '' | 'true' | 'false' })
            }
            options={[
              { value: '', label: 'Todos os status' },
              { value: 'true', label: 'Ativo' },
              { value: 'false', label: 'Inativo' },
            ]}
          />
        )}
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  );
}
