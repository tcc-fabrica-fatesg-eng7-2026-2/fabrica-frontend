import { CheckCircle, Eye, Plus, RefreshCw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Select } from '../../../shared/components/ui/Select';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { useInstrumentosList } from '../../cadastros/hooks/useInstrumentos';
import { useTerceirizadasList } from '../../cadastros/hooks/useTerceirizadas';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import { AgendamentoDetailModal } from '../components/AgendamentoDetailModal';
import { AprovarAgendamentoModal } from '../components/AprovarAgendamentoModal';
import { CancelarAgendamentoModal } from '../components/CancelarAgendamentoModal';
import { NovoAgendamentoModal } from '../components/NovoAgendamentoModal';
import {
  useAgendamentosList,
  useAprovarAgendamento,
  useCancelarAgendamento,
  useCreateAgendamento,
  useReenviarAgendamento,
} from '../hooks/useAgendamentos';
import type { Agendamento, StatusAgendamento } from '../types/scheduling.types';

function statusVariant(status: StatusAgendamento): 'success' | 'danger' | 'warning' | 'primary' | 'neutral' {
  if (status === 'CONCLUIDO') return 'success';
  if (status === 'FALHA_INTEGRACAO' || status === 'CANCELADO') return 'danger';
  if (status === 'PENDENTE_APROVACAO' || status === 'AGUARDANDO_VALIDACAO') return 'warning';
  return 'primary';
}

export function AgendamentosPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isGlobal = isGlobalAdmin(user);

  const [status, setStatus] = useState<'' | StatusAgendamento>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [novoOpen, setNovoOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<Agendamento | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Agendamento | null>(null);

  const listQuery = useAgendamentosList({
    filialId: isGlobal ? undefined : user?.filialId,
    status: status || undefined,
    page,
    size,
  });
  const instQuery = useInstrumentosList({ ativo: true, size: 100 });
  const tercQuery = useTerceirizadasList({ ativo: true, size: 100 });

  const createMutation = useCreateAgendamento();
  const approveMutation = useAprovarAgendamento();
  const cancelMutation = useCancelarAgendamento();
  const resendMutation = useReenviarAgendamento();

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;

  const handleResend = async (agendamento: Agendamento) => {
    try {
      await resendMutation.mutateAsync(agendamento.id);
      showSuccess(`Comando Saga reenviado para ${agendamento.instrumentoTag ?? agendamento.id}.`);
    } catch (err) {
      showError(normalizeUnknownError(err).detail);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agendamentos de Calibração</h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe o ciclo de vida Saga, aprove solicitações pendentes, reenvie falhas ou cancele agendamentos.
          </p>
        </div>
        <Button onClick={() => setNovoOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo Agendamento
        </Button>
      </div>

      <div className="max-w-xs">
        <Select
          label="Filtrar por Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as '' | StatusAgendamento);
            setPage(0);
          }}
          options={[
            { value: '', label: 'Todos os status' },
            { value: 'PENDENTE_APROVACAO', label: 'PENDENTE_APROVACAO' },
            { value: 'SOLICITACAO_ENVIADA', label: 'SOLICITACAO_ENVIADA' },
            { value: 'AGENDADO_TERCEIRIZADA', label: 'AGENDADO_TERCEIRIZADA' },
            { value: 'AGUARDANDO_CERTIFICADO', label: 'AGUARDANDO_CERTIFICADO' },
            { value: 'AGUARDANDO_VALIDACAO', label: 'AGUARDANDO_VALIDACAO' },
            { value: 'CONCLUIDO', label: 'CONCLUIDO' },
            { value: 'FALHA_INTEGRACAO', label: 'FALHA_INTEGRACAO' },
            { value: 'CANCELADO', label: 'CANCELADO' },
          ]}
        />
      </div>

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando agendamentos..." />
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
          title="Nenhum agendamento encontrado"
          description="Não há agendamentos para o filtro selecionado."
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Instrumento</th>
                  <th className="px-4 py-3">Terceirizada</th>
                  <th className="px-4 py-3">Origem / Previsão</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => {
                  const canApprove = item.status === 'PENDENTE_APROVACAO';
                  const canResend = item.status === 'FALHA_INTEGRACAO';
                  const canCancel = item.status !== 'CONCLUIDO' && item.status !== 'CANCELADO';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-bold text-blue-800">
                          {item.instrumentoTag ?? item.instrumentoId}
                        </p>
                        <p className="font-semibold text-slate-900">
                          {item.instrumentoNome ?? '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {item.terceirizadaNome ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <p className="font-medium">{item.tipoOrigem}</p>
                        <p className="font-mono text-slate-500">{item.dataPrevista}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                        {item.motivoFalha && (
                          <p className="mt-1 max-w-xs text-xs text-red-700">{item.motivoFalha}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button variant="ghost" size="sm" onClick={() => setDetailId(item.id)}>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Detalhes
                          </Button>
                          {canApprove && (
                            <Button size="sm" onClick={() => setApproveTarget(item)}>
                              <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Aprovar
                            </Button>
                          )}
                          {canResend && (
                            <Button
                              variant="secondary"
                              size="sm"
                              loading={resendMutation.isPending}
                              onClick={() => void handleResend(item)}
                            >
                              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                              Reenviar
                            </Button>
                          )}
                          {canCancel && (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setCancelTarget(item)}
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancelar
                            </Button>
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
              onSizeChange={(s) => {
                setSize(s);
                setPage(0);
              }}
            />
          )}
        </div>
      )}

      <NovoAgendamentoModal
        open={novoOpen}
        instrumentos={instQuery.data?.data ?? []}
        terceirizadas={tercQuery.data?.data ?? []}
        isSubmitting={createMutation.isPending}
        onClose={() => setNovoOpen(false)}
        onCreate={async (payload) => {
          await createMutation.mutateAsync(payload);
          showSuccess('Agendamento criado com sucesso.');
        }}
      />

      <AprovarAgendamentoModal
        agendamento={approveTarget}
        terceirizadas={tercQuery.data?.data ?? []}
        isSubmitting={approveMutation.isPending}
        onClose={() => setApproveTarget(null)}
        onApprove={async (id, payload) => {
          await approveMutation.mutateAsync({ id, payload });
          showSuccess('Agendamento aprovado e enviado à terceirizada.');
        }}
      />

      <CancelarAgendamentoModal
        agendamento={cancelTarget}
        isSubmitting={cancelMutation.isPending}
        onClose={() => setCancelTarget(null)}
        onCancelAgendamento={async (id, motivo) => {
          await cancelMutation.mutateAsync({ id, payload: { motivo } });
          showSuccess('Agendamento cancelado com sucesso.');
        }}
      />

      <AgendamentoDetailModal agendamentoId={detailId} onClose={() => setDetailId(null)} />
    </div>
  );
}
