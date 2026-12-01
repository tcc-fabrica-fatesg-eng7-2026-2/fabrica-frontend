import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Select } from '../../../shared/components/ui/Select';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatFilialLabel } from '../../../shared/utils/formatters';
import { useAuth } from '../../iam/context/AuthContext';
import { GLOBAL_FILIAL_ID, isAdmin, isGlobalAdmin } from '../../iam/types/iam.types';
import { ParametroEditModal } from '../components/ParametroEditModal';
import { useFiliaisList } from '../hooks/useFiliais';
import { useParametrosList, useUpsertParametro } from '../hooks/useParametros';
import type { ParametroResolved } from '../types/cadastros.types';

export function ParametrosPage() {
  const { user } = useAuth();
  const { showSuccess } = useToast();
  const canManage = isAdmin(user);
  const isGlobal = isGlobalAdmin(user);

  const [selectedFilial, setSelectedFilial] = useState(
    isGlobal ? GLOBAL_FILIAL_ID : (user?.filialId ?? GLOBAL_FILIAL_ID)
  );
  const [editing, setEditing] = useState<ParametroResolved | null>(null);

  const filiaisQuery = useFiliaisList({ ativo: true, size: 100 });
  const listQuery = useParametrosList(isGlobal ? selectedFilial : user?.filialId);
  const upsertMutation = useUpsertParametro();

  if (!user) return null;

  const filiais = filiaisQuery.data?.data ?? [];
  const items = listQuery.data ?? [];
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;

  return (
    <div className="space-y-4">
      {isGlobal && (
        <div className="max-w-xs">
          <Select
            label="Contexto de Filial"
            value={selectedFilial}
            onChange={(e) => setSelectedFilial(e.target.value)}
            options={[
              { value: GLOBAL_FILIAL_ID, label: 'Global (-1)' },
              ...filiais.map((f) => ({ value: f.id, label: f.nome })),
            ]}
          />
        </div>
      )}

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando parâmetros operacionais..." />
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

      {!listQuery.isPending && !problem && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Chave / Descrição</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Origem Efetiva</th>
                  <th className="px-4 py-3">Valor Vigente</th>
                  {canManage && <th className="px-4 py-3 text-right">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.chave} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-slate-900">{item.chave}</p>
                      <p className="text-xs text-slate-600">{item.descricao}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{item.tipoValor}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={item.filialIdEfetiva === GLOBAL_FILIAL_ID ? 'primary' : 'success'}
                      >
                        {item.filialIdEfetiva === GLOBAL_FILIAL_ID
                          ? 'Global'
                          : formatFilialLabel(item.filialIdEfetiva)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                      {item.valor}
                    </td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!isGlobal && !item.porFilial}
                          onClick={() => setEditing(item)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canManage && (
        <ParametroEditModal
          parametro={editing}
          targetFilialId={isGlobal ? selectedFilial : user.filialId}
          isSubmitting={upsertMutation.isPending}
          onClose={() => setEditing(null)}
          onSave={async (chave, filialId, valor) => {
            await upsertMutation.mutateAsync({ chave, payload: { filialId, valor } });
            showSuccess(`Parâmetro ${chave} atualizado com sucesso.`);
          }}
        />
      )}
    </div>
  );
}
