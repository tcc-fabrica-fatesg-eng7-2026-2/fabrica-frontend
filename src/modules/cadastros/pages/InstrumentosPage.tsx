import { Eye, Pencil, Plus, PowerOff, Upload } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { ConfirmDialog } from '../../../shared/components/ui/ConfirmDialog';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { useAuth } from '../../iam/context/AuthContext';
import { isAdmin, isGlobalAdmin } from '../../iam/types/iam.types';
import { InstrumentoDetailModal } from '../components/InstrumentoDetailModal';
import {
  InstrumentoFiltersBar,
  type InstrumentoFilterState,
} from '../components/InstrumentoFiltersBar';
import { InstrumentoFormModal } from '../components/InstrumentoFormModal';
import { InstrumentoImportModal } from '../components/InstrumentoImportModal';
import { useDepartamentosList } from '../hooks/useDepartamentos';
import { useFiliaisList } from '../hooks/useFiliais';
import {
  useCreateInstrumento,
  useDeactivateInstrumento,
  useInstrumentosList,
  useUpdateInstrumento,
} from '../hooks/useInstrumentos';
import { useTerceirizadasList } from '../hooks/useTerceirizadas';
import type { Instrumento } from '../types/cadastros.types';

const DEFAULT_FILTERS: InstrumentoFilterState = {
  q: '',
  filialId: '',
  departamentoId: '',
  classificacao: '',
  equipamentoCritico: '',
  frequencia: '',
  ativo: '',
};

export function InstrumentosPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const userIsAdmin = isAdmin(user);
  const userIsGlobal = isGlobalAdmin(user);

  const [filters, setFilters] = useState<InstrumentoFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [formState, setFormState] = useState<{ open: boolean; target: Instrumento | null }>({
    open: false,
    target: null,
  });
  const [importOpen, setImportOpen] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<Instrumento | null>(null);

  const filiaisQuery = useFiliaisList({ ativo: true, size: 100 });
  const deptsQuery = useDepartamentosList({
    filialId: userIsGlobal ? filters.filialId || undefined : user?.filialId,
    ativo: true,
    size: 100,
  });
  const tercQuery = useTerceirizadasList({ ativo: true, size: 100 });

  const listQuery = useInstrumentosList({
    filialId: userIsGlobal ? filters.filialId || undefined : user?.filialId,
    departamentoId: filters.departamentoId || undefined,
    classificacao: filters.classificacao || undefined,
    equipamentoCritico:
      filters.equipamentoCritico === '' ? undefined : filters.equipamentoCritico === 'true',
    frequencia: filters.frequencia || undefined,
    ativo: filters.ativo === '' ? undefined : filters.ativo === 'true',
    q: filters.q.trim() || undefined,
    page,
    size,
  });

  const createMutation = useCreateInstrumento();
  const updateMutation = useUpdateInstrumento();
  const deactivateMutation = useDeactivateInstrumento();

  if (!user) return null;

  const filiais = filiaisQuery.data?.data ?? [];
  const departamentos = deptsQuery.data?.data ?? [];
  const terceirizadas = tercQuery.data?.data ?? [];
  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await deactivateMutation.mutateAsync(deactivateTarget.id);
      showSuccess(`Instrumento ${deactivateTarget.tag} inativado logicamente.`);
      setDeactivateTarget(null);
    } catch (err) {
      showError(normalizeUnknownError(err).detail);
      setDeactivateTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {userIsAdmin && (
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Importar Planilha
          </Button>
        )}
        <Button onClick={() => setFormState({ open: true, target: null })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo Instrumento
        </Button>
      </div>

      <InstrumentoFiltersBar
        currentUser={user}
        filiais={filiais}
        departamentos={departamentos}
        filters={filters}
        onChange={(next) => {
          setFilters(next);
          setPage(0);
        }}
        onReset={() => {
          setFilters(DEFAULT_FILTERS);
          setPage(0);
        }}
      />

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando instrumentos..." />
        </div>
      )}

      {problem && (
        <Alert
          variant="error"
          title={problem.title}
          message={problem.detail}
          correlationId={problem.correlationId}
          onRetry={() => void listQuery.refetch()}
        />
      )}

      {!listQuery.isPending && !problem && items.length === 0 && (
        <EmptyState
          title="Nenhum instrumento encontrado"
          description="Ajuste os filtros ou cadastre um novo instrumento de medição."
          actions={
            <Button
              variant="secondary"
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                setPage(0);
              }}
            >
              Limpar filtros
            </Button>
          }
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">TAG / Instrumento</th>
                  <th className="px-4 py-3">Departamento / Local</th>
                  <th className="px-4 py-3">Classificação</th>
                  <th className="px-4 py-3">Periodicidade</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-blue-800">{item.tag}</p>
                      <p className="font-semibold text-slate-900">{item.nome}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{item.departamentoNome}</p>
                      <p className="text-slate-500">{item.localizacao}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={item.classificacao === 'PCC' ? 'danger' : 'primary'}>
                          {item.classificacao}
                        </Badge>
                        {item.equipamentoCritico && <Badge variant="warning">Crítico</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {item.frequencia} ({item.periodicidadeDias}d)
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={item.ativo ? 'success' : 'danger'}>
                        {item.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => setDetailId(item.id)}>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Detalhes
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setFormState({ open: true, target: item })}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </Button>
                        {userIsAdmin && (
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={!item.ativo}
                            onClick={() => setDeactivateTarget(item)}
                          >
                            <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Inativar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {meta && (
            <Pagination
              page={meta.page}
              size={meta.size}
              totalElements={meta.totalElements}
              totalPages={meta.totalPages}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setSize(s);
                setPage(0);
              }}
            />
          )}
        </div>
      )}

      <InstrumentoDetailModal instrumentoId={detailId} onClose={() => setDetailId(null)} />

      <InstrumentoFormModal
        open={formState.open}
        currentUser={user}
        filiais={filiais}
        terceirizadas={terceirizadas}
        initialData={formState.target}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormState({ open: false, target: null })}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
          showSuccess('Instrumento cadastrado com sucesso.');
        }}
        onUpdate={async (id, payload) => {
          await updateMutation.mutateAsync({ id, payload });
          showSuccess('Instrumento atualizado com sucesso.');
        }}
      />

      {userIsAdmin && (
        <InstrumentoImportModal
          open={importOpen}
          currentUser={user}
          filiais={filiais}
          onClose={() => setImportOpen(false)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Confirmar inativação de instrumento"
        description={
          deactivateTarget
            ? `Deseja inativar logicamente o instrumento "${deactivateTarget.tag}" (${deactivateTarget.nome})? O histórico metrológico será preservado.`
            : ''
        }
        confirmLabel="Confirmar inativação"
        loading={deactivateMutation.isPending}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setDeactivateTarget(null)}
      />
    </div>
  );
}
