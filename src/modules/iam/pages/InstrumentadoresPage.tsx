import { Eye, Pencil, Plus, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { ConfirmDialog } from '../../../shared/components/ui/ConfirmDialog';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatFilialLabel, formatRoleLabel } from '../../../shared/utils/formatters';
import { InstrumentadorDetailModal } from '../components/InstrumentadorDetailModal';
import {
  InstrumentadorFiltersBar,
  type InstrumentadorFilterState,
} from '../components/InstrumentadorFiltersBar';
import { InstrumentadorFormModal } from '../components/InstrumentadorFormModal';
import { useAuth } from '../context/AuthContext';
import {
  useCreateInstrumentador,
  useDeactivateInstrumentador,
  useInstrumentadorDetail,
  useInstrumentadoresList,
  useUpdateInstrumentador,
} from '../hooks/useInstrumentadores';
import {
  isAdmin,
  isGlobalAdmin,
  type CreateInstrumentadorRequest,
  type Instrumentador,
  type UpdateInstrumentadorRequest,
} from '../types/iam.types';

export interface InstrumentadoresPageProps {
  initialAction?: 'create' | 'edit';
}

const DEFAULT_FILTERS: InstrumentadorFilterState = {
  q: '',
  filialId: '',
  role: '',
  ativo: '',
};

export function InstrumentadoresPage({ initialAction }: InstrumentadoresPageProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id: routeEditId } = useParams();
  const { showSuccess, showError } = useToast();

  const [filters, setFilters] = useState<InstrumentadorFilterState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [formState, setFormState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    target: Instrumentador | null;
  }>({
    open: initialAction === 'create',
    mode: initialAction === 'edit' ? 'edit' : 'create',
    target: null,
  });
  const [deactivateTarget, setDeactivateTarget] = useState<Instrumentador | null>(null);

  const userIsAdmin = isAdmin(user);
  const userIsGlobal = isGlobalAdmin(user);

  const editRouteQuery = useInstrumentadorDetail(
    initialAction === 'edit' && routeEditId ? routeEditId : null
  );

  useEffect(() => {
    if (initialAction === 'edit' && editRouteQuery.data) {
      setFormState({ open: true, mode: 'edit', target: editRouteQuery.data });
    }
  }, [initialAction, editRouteQuery.data]);

  const queryParams = {
    q: filters.q.trim() || undefined,
    filialId: userIsGlobal ? filters.filialId.trim() || undefined : user?.filialId,
    role: filters.role || undefined,
    ativo: userIsAdmin
      ? filters.ativo === ''
        ? undefined
        : filters.ativo === 'true'
      : true,
    page,
    size,
  };

  const listQuery = useInstrumentadoresList(queryParams);
  const createMutation = useCreateInstrumentador();
  const updateMutation = useUpdateInstrumentador();
  const deactivateMutation = useDeactivateInstrumentador();

  if (!user) return null;

  const listProblem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;
  const routeEditProblem =
    initialAction === 'edit' && editRouteQuery.isError
      ? normalizeUnknownError(editRouteQuery.error)
      : null;

  const handleFiltersChange = (next: InstrumentadorFilterState) => {
    setFilters(next);
    setPage(0);
  };

  const handleFiltersReset = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(0);
  };

  const handleSizeChange = (nextSize: number) => {
    setSize(nextSize);
    setPage(0);
  };

  const closeForm = () => {
    setFormState({ open: false, mode: 'create', target: null });
    if (initialAction) {
      navigate('/instrumentadores', { replace: true });
    }
  };

  const handleCreate = async (payload: CreateInstrumentadorRequest) => {
    await createMutation.mutateAsync(payload);
    showSuccess('Instrumentador cadastrado com sucesso.');
  };

  const handleUpdate = async (id: string, payload: UpdateInstrumentadorRequest) => {
    await updateMutation.mutateAsync({ id, payload });
    showSuccess('Cadastro de instrumentador atualizado com sucesso.');
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await deactivateMutation.mutateAsync(deactivateTarget.id);
      showSuccess(`${deactivateTarget.nome} foi inativado logicamente.`);
      setDeactivateTarget(null);
    } catch (err) {
      const problem = normalizeUnknownError(err);
      showError(problem.detail);
      setDeactivateTarget(null);
    }
  };

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Instrumentadores</h1>
          <p className="mt-1 text-sm text-slate-600">
            {userIsAdmin
              ? 'Gerencie os responsáveis técnicos e administradores respeitando o escopo de filial.'
              : 'Consulte os instrumentadores ativos da sua unidade fabril.'}
          </p>
        </div>

        {userIsAdmin && (
          <Button
            onClick={() => setFormState({ open: true, mode: 'create', target: null })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo Instrumentador
          </Button>
        )}
      </div>

      {routeEditProblem && (
        <Alert
          variant="error"
          title={routeEditProblem.title}
          message={routeEditProblem.detail}
          correlationId={routeEditProblem.correlationId}
          onRetry={() => navigate('/instrumentadores')}
          retryLabel="Voltar à listagem"
        />
      )}

      <InstrumentadorFiltersBar
        currentUser={user}
        filters={filters}
        onChange={handleFiltersChange}
        onReset={handleFiltersReset}
      />

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-14">
          <Spinner label="Carregando instrumentadores..." />
        </div>
      )}

      {listProblem && (
        <Alert
          variant="error"
          title={listProblem.title}
          message={listProblem.detail}
          correlationId={listProblem.correlationId}
          onRetry={() => void listQuery.refetch()}
        />
      )}

      {!listQuery.isPending && !listProblem && items.length === 0 && (
        <EmptyState
          title="Nenhum instrumentador encontrado"
          description="Não há registros compatíveis com os filtros informados no momento."
          actions={
            <>
              <Button variant="secondary" onClick={handleFiltersReset}>
                Limpar filtros
              </Button>
              {userIsAdmin && (
                <Button
                  onClick={() => setFormState({ open: true, mode: 'create', target: null })}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Cadastrar Instrumentador
                </Button>
              )}
            </>
          }
        />
      )}

      {!listQuery.isPending && !listProblem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Nome / Login</th>
                  <th className="px-4 py-3">Matrícula</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Perfil</th>
                  <th className="px-4 py-3">Filial</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => {
                  const isSelf = item.id === user.id;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{item.nome}</p>
                        <p className="font-mono text-xs text-slate-500">{item.login}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {item.matricula}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={item.role === 'ADMINISTRADOR' ? 'primary' : 'neutral'}>
                          {formatRoleLabel(item.role)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatFilialLabel(item.filialId)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.ativo ? 'success' : 'danger'}>
                          {item.ativo ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetailId(item.id)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Detalhes
                          </Button>
                          {userIsAdmin && (
                            <>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  setFormState({ open: true, mode: 'edit', target: item })
                                }
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Editar
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                disabled={isSelf || !item.ativo}
                                title={
                                  isSelf
                                    ? 'Não é permitido inativar a própria conta'
                                    : !item.ativo
                                      ? 'Instrumentador já inativo'
                                      : 'Inativar instrumentador'
                                }
                                onClick={() => setDeactivateTarget(item)}
                              >
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                Inativar
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
              onSizeChange={handleSizeChange}
            />
          )}
        </div>
      )}

      <InstrumentadorDetailModal
        instrumentadorId={detailId}
        onClose={() => setDetailId(null)}
      />

      {userIsAdmin && (
        <InstrumentadorFormModal
          open={formState.open}
          mode={formState.mode}
          currentUser={user}
          initialData={formState.target}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onClose={closeForm}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Confirmar inativação lógica"
        description={
          deactivateTarget
            ? `Deseja inativar "${deactivateTarget.nome}" (${deactivateTarget.matricula})? A operação preserva o histórico de auditorias metrológicas, mas revoga imediatamente novos acessos ao sistema.`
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
