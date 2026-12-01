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
import { isAdmin } from '../../iam/types/iam.types';
import { TerceirizadaFormModal } from '../components/TerceirizadaFormModal';
import {
  useCreateTerceirizada,
  useDeactivateTerceirizada,
  useTerceirizadasList,
  useUpdateTerceirizada,
} from '../hooks/useTerceirizadas';
import type { Terceirizada } from '../types/cadastros.types';

export function TerceirizadasPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const canManage = isAdmin(user);

  const [q, setQ] = useState('');
  const [ativo, setAtivo] = useState<'' | 'true' | 'false'>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [modalTarget, setModalTarget] = useState<{ open: boolean; item: Terceirizada | null }>({
    open: false,
    item: null,
  });
  const [deactivateItem, setDeactivateItem] = useState<Terceirizada | null>(null);

  const listQuery = useTerceirizadasList({
    q: q.trim() || undefined,
    ativo: ativo === '' ? undefined : ativo === 'true',
    page,
    size,
  });

  const createMutation = useCreateTerceirizada();
  const updateMutation = useUpdateTerceirizada();
  const deactivateMutation = useDeactivateTerceirizada();

  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;
  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;

  const handleConfirmDeactivate = async () => {
    if (!deactivateItem) return;
    try {
      await deactivateMutation.mutateAsync(deactivateItem.id);
      showSuccess(`Terceirizada "${deactivateItem.nome}" inativada.`);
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
            label="Buscar Terceirizada"
            placeholder="Nome ou CNPJ..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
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
            Nova Terceirizada
          </Button>
        )}
      </div>

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando empresas terceirizadas..." />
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
          title="Nenhuma terceirizada encontrada"
          description="Ajuste os filtros ou cadastre uma empresa credenciada."
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Empresa / Código</th>
                  <th className="px-4 py-3">CNPJ</th>
                  <th className="px-4 py-3">Contato</th>
                  <th className="px-4 py-3">Status</th>
                  {canManage && <th className="px-4 py-3 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.nome}</p>
                      {item.codigoExterno && (
                        <p className="font-mono text-xs text-slate-500">{item.codigoExterno}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{item.cnpj}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>{item.emailContato ?? '—'}</p>
                      {item.telefoneContato && <p>{item.telefoneContato}</p>}
                    </td>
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
        <TerceirizadaFormModal
          open={modalTarget.open}
          initialData={modalTarget.item}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          onClose={() => setModalTarget({ open: false, item: null })}
          onCreate={async (payload) => {
            await createMutation.mutateAsync(payload);
            showSuccess('Empresa terceirizada cadastrada.');
          }}
          onUpdate={async (id, payload) => {
            await updateMutation.mutateAsync({ id, payload });
            showSuccess('Empresa terceirizada atualizada.');
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deactivateItem)}
        title="Confirmar inativação de terceirizada"
        description={
          deactivateItem
            ? `Deseja inativar "${deactivateItem.nome}"? A operação exige que não existam instrumentos ativos vinculados.`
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
