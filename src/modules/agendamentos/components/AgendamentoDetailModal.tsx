import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useAgendamentoDetail } from '../hooks/useAgendamentos';

export interface AgendamentoDetailModalProps {
  agendamentoId: string | null;
  onClose: () => void;
}

export function AgendamentoDetailModal({ agendamentoId, onClose }: AgendamentoDetailModalProps) {
  const { data, isPending, isError, error, refetch } = useAgendamentoDetail(agendamentoId);
  const problem = isError ? normalizeUnknownError(error) : null;

  return (
    <Modal
      open={Boolean(agendamentoId)}
      title="Detalhes do Agendamento (Saga)"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      {isPending && (
        <div className="flex justify-center py-8">
          <Spinner label="Carregando detalhes..." />
        </div>
      )}
      {problem && (
        <Alert
          variant="error"
          title={problem.title}
          message={problem.detail}
          correlationId={problem.correlationId}
          onRetry={() => void refetch()}
        />
      )}
      {data && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-4">
            <div>
              <p className="font-mono text-xs font-bold text-blue-800">
                {data.instrumentoTag ?? data.instrumentoId}
              </p>
              <p className="font-semibold text-slate-900">{data.instrumentoNome ?? 'Instrumento'}</p>
            </div>
            <Badge variant="primary">{data.status}</Badge>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Origem</dt>
              <dd className="mt-1 text-slate-900">{data.tipoOrigem}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Data Prevista</dt>
              <dd className="mt-1 font-mono text-slate-900">{data.dataPrevista}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Terceirizada</dt>
              <dd className="mt-1 text-slate-900">{data.terceirizadaNome ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">ID Externo Calibração</dt>
              <dd className="mt-1 font-mono text-slate-900">{data.externalCalibrationId ?? '—'}</dd>
            </div>
            {data.motivoFalha && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-red-600 uppercase">Motivo da Falha</dt>
                <dd className="mt-1 text-red-800">{data.motivoFalha}</dd>
              </div>
            )}
            {data.motivoCancelamento && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-amber-700 uppercase">Motivo do Cancelamento</dt>
                <dd className="mt-1 text-amber-900">{data.motivoCancelamento}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold text-slate-500 uppercase">Observação</dt>
              <dd className="mt-1 text-slate-700">{data.observacao ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Criado em</dt>
              <dd className="mt-1 text-slate-700">{formatDateTimePtBr(data.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Aprovado em</dt>
              <dd className="mt-1 text-slate-700">{formatDateTimePtBr(data.aprovadoEm)}</dd>
            </div>
          </dl>

          <div className="flex justify-end border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
