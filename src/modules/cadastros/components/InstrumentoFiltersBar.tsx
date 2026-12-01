import { RotateCcw, Search } from 'lucide-react';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Select } from '../../../shared/components/ui/Select';
import { isGlobalAdmin, type Instrumentador } from '../../iam/types/iam.types';
import type {
  ClassificacaoInstrumento,
  Departamento,
  Filial,
  FrequenciaCalibracao,
} from '../types/cadastros.types';

export interface InstrumentoFilterState {
  q: string;
  filialId: string;
  departamentoId: string;
  classificacao: '' | ClassificacaoInstrumento;
  equipamentoCritico: '' | 'true' | 'false';
  frequencia: '' | FrequenciaCalibracao;
  ativo: '' | 'true' | 'false';
}

export interface InstrumentoFiltersBarProps {
  currentUser: Instrumentador;
  filiais: Filial[];
  departamentos: Departamento[];
  filters: InstrumentoFilterState;
  onChange: (next: InstrumentoFilterState) => void;
  onReset: () => void;
}

export function InstrumentoFiltersBar({
  currentUser,
  filiais,
  departamentos,
  filters,
  onChange,
  onReset,
}: InstrumentoFiltersBarProps) {
  const isGlobal = isGlobalAdmin(currentUser);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Input
            label="Buscar Instrumento"
            placeholder="TAG, nome ou localização..."
            value={filters.q}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
            rightElement={<Search className="h-4 w-4 text-slate-400" aria-hidden="true" />}
          />
        </div>

        {isGlobal && (
          <Select
            label="Filial"
            value={filters.filialId}
            onChange={(e) =>
              onChange({ ...filters, filialId: e.target.value, departamentoId: '' })
            }
            options={[
              { value: '', label: 'Todas as filiais' },
              ...filiais.map((f) => ({ value: f.id, label: f.nome })),
            ]}
          />
        )}

        <Select
          label="Departamento"
          value={filters.departamentoId}
          onChange={(e) => onChange({ ...filters, departamentoId: e.target.value })}
          options={[
            { value: '', label: 'Todos os departamentos' },
            ...departamentos.map((d) => ({ value: d.id, label: d.nome })),
          ]}
        />

        <Select
          label="Classificação"
          value={filters.classificacao}
          onChange={(e) =>
            onChange({ ...filters, classificacao: e.target.value as '' | ClassificacaoInstrumento })
          }
          options={[
            { value: '', label: 'Todas' },
            { value: 'PCC', label: 'PCC' },
            { value: 'PPRO', label: 'PPRO' },
            { value: 'NORMA', label: 'NORMA' },
            { value: 'CONTROLE', label: 'CONTROLE' },
          ]}
        />

        <Select
          label="Criticidade"
          value={filters.equipamentoCritico}
          onChange={(e) =>
            onChange({
              ...filters,
              equipamentoCritico: e.target.value as '' | 'true' | 'false',
            })
          }
          options={[
            { value: '', label: 'Todos' },
            { value: 'true', label: 'Crítico' },
            { value: 'false', label: 'Não crítico' },
          ]}
        />

        <Select
          label="Frequência"
          value={filters.frequencia}
          onChange={(e) =>
            onChange({ ...filters, frequencia: e.target.value as '' | FrequenciaCalibracao })
          }
          options={[
            { value: '', label: 'Todas' },
            { value: 'SEMESTRAL', label: 'Semestral (180d)' },
            { value: 'ANUAL', label: 'Anual (365d)' },
            { value: 'PERSONALIZADA', label: 'Personalizada' },
          ]}
        />

        <Select
          label="Status"
          value={filters.ativo}
          onChange={(e) =>
            onChange({ ...filters, ativo: e.target.value as '' | 'true' | 'false' })
          }
          options={[
            { value: '', label: 'Todos' },
            { value: 'true', label: 'Ativo' },
            { value: 'false', label: 'Inativo' },
          ]}
        />
      </div>

      {hasFilters && (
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
