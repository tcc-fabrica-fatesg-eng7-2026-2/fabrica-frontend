import { Pencil, Plus, PowerOff } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { ConfirmDialog } from '../../../shared/components/ui/ConfirmDialog';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Input } from '../../../shared/components/ui/Input';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Select } from '../../../shared/components/ui/Select';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { useAuth } from '../../iam/context/AuthContext';
import { isAdmin, isGlobalAdmin } from '../../iam/types/iam.types';
import { DepartamentoFormModal } from '../components/DepartamentoFormModal';
import {
  useCreateDepartamento,
  useDeactivateDepartamento,
  useDepartamentosList,
  useUpdateDepartamento,
} from '../hooks/useDepartamentos';
import { useFiliaisList } from '../hooks/useFiliais';
import type { Departamento } from '../types/cadastros.types';

export function DepartamentosPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const canManage = isAdmin(user);
  const isGlobal = isGlobalAdmin(user);

  const [filialId, setFilialId] = useState('');
  const [q, setQ] = useState('');
  const [ativo, setAtivo] = useState<'' | 'true' | 'false'>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [modalTarget, setModalTarget] = useState<{ open: boolean; item: Departamento | null }>({
    open: false,
    item: null,
  });
  const [deactivateItem, setDeactivateItem] = useState<Departamento | null>(null);

  const filiaisQuery = useFiliaisList({ ativo: true, size: 100 });
  const listQuery = useDepartamentosList({
    filialId: isGlobal ? filialId || undefined : user?.filialId,
    q: q.trim() || undefined,
    ativo: ativo === '' ? undefined : ativo === 'true',
    page,
    size,
  });

  const createMutation = useCreateDepartamento();
  const updateMutation = useUpdateDepartamento();
  const deactivateMutation = useDeactivateDepartamento();

  if (!user) return null;

  const filiais = filiaisQuery.data?.data ?? [];
  const filialNameMap = new Map(filiais.map((f) => [f.id, f.nome]));
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;
  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;

  const handleConfirmDeactivate = async () => {
    if (!deactivateItem) return;
    try {
      await deactivateMutation.mutateAsync(deactivateItem.id);
      showSuccess(`Departamento "${deactivateItem.nome}" inativado.`);
      setDeactivateItem(null);
    } catch (err) {
      showError(normalizeUnknownError(err).detail);
      setDeactivateItem(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid flex-1 gap-3 sm:grid-cols-3">
          <Input
            label="Buscar Departamento"
            placeholder="Nome ou código..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
          {isGlobal && (
            <Select
              label="Filial"
              value={filialId}
              onChange={(e) => {
                setFilialId(e.target.value);
                setPage(0);
              }}
              options={[
                { value: '', label: 'Todas as filiais' },
                ...filiais.map((f) => ({ value: f.id, label: f.nome })),
              ]}
            />
          )}
          <Select
            label="Status"
            value={ativo}
            onChange={(e) => {
              setAtivo(e.target.value as '' | 'true' | 'false');
              setPage(0);
            }}
            options={[
              { value: '', label: 'Todos' },
              { value: 'true', label: 'Ativo' },
              { value: 'false', label: 'Inativo' },
            ]}
          />
        </div>
        {canManage && (
          <Button onClick={() => setModalTarget({ open: true, item: null })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo Departamento
          </Button>
        )}
      </div>

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando departamentos..." />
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
          title="Nenhum departamento encontrado"
          description="Ajuste os filtros ou cadastre um novo departamento."
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Nome / Código</th>
                  <th className="px-4 py-3">Filial</th>
                  <th className="px-4 py-3">Descrição</th>
                  <th className="px-4 py-3">Status</th>
                  {canManage && <th className="px-4 py-3 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.nome}</p>
                      {item.codigo && (
                        <p className="font-mono text-xs text-slate-500">{item.codigo}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {filialNameMap.get(item.filialId) ?? item.filialId}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.descricao ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={item.ativo ? 'success' : 'danger'}>
                        {item.ativo ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    {canManage && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setModalTarget({ open: true, item })}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Editar
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={!item.ativo}
                            onClick={() => setDeactivateItem(item)}
                          >
                            <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
                            Inativar
                          </Button>
                        </div>
                      </td>
                    )}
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

      {canManage && (
        <DepartamentoFormModal
          open={modalTarget.open}
          currentUser={user}
          filiais={filiais}
          initialData={modalTarget.item}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onClose={() => setModalTarget({ open: false, item: null })}
          onCreate={async (payload) => {
            await createMutation.mutateAsync(payload);
            showSuccess('Departamento cadastrado com sucesso.');
          }}
          onUpdate={async (id, payload) => {
            await updateMutation.mutateAsync({ id, payload });
            showSuccess('Departamento atualizado com sucesso.');
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deactivateItem)}
        title="Confirmar inativação de departamento"
        description={
          deactivateItem
            ? `Deseja inativar logicamente o departamento "${deactivateItem.nome}"? Não deve haver instrumentos ativos vinculados.`
            : ''
        }
        confirmLabel="Confirmar inativação"
        loading={deactivateMutation.isPending}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setDeactivateItem(null)}
      />
    </div>
  );
}
