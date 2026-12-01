import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useCertificadoDetail } from '../hooks/useCertificados';

export interface CertificadoDetailModalProps {
  certificadoId: string | null;
  onClose: () => void;
}

export function CertificadoDetailModal({ certificadoId, onClose }: CertificadoDetailModalProps) {
  const { data, isPending, isError, error, refetch } = useCertificadoDetail(certificadoId);
  const problem = isError ? normalizeUnknownError(error) : null;

  return (
    <Modal
      open={Boolean(certificadoId)}
      title="Detalhes do Certificado Metrológico"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      {isPending && (
        <div className="flex justify-center py-8">
          <Spinner label="Carregando certificado..." />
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
              <p className="font-mono text-sm font-bold text-blue-800">{data.numeroCertificado}</p>
              <p className="text-xs text-slate-600">
                TAG: {data.instrumentoTag ?? data.instrumentoId}
              </p>
            </div>
            <Badge
              variant={
                data.statusValidacao === 'APROVADO'
                  ? 'success'
                  : data.statusValidacao === 'REPROVADO'
                    ? 'danger'
                    : 'warning'
              }
            >
              {data.statusValidacao}
            </Badge>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Data Calibração</dt>
              <dd className="mt-1 font-mono text-slate-900">{data.dataCalibracao}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Certificado Anterior</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.numeroCertificadoAnterior ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Erro Máx. Encontrado</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.erroMaximoEncontrado !== null
                  ? `${data.erroMaximoEncontrado} ${data.unidadeMedida ?? ''}`
                  : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Erro Máx. Aceitável</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.erroMaximoAceitavel !== null
                  ? `${data.erroMaximoAceitavel} ${data.unidadeMedida ?? ''}`
                  : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Ponto Maior Erro</dt>
              <dd className="mt-1 text-slate-900">{data.pontoMaiorErro ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Validado por</dt>
              <dd className="mt-1 text-slate-900">{data.validadoPorNome ?? 'Pendente'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Validado em</dt>
              <dd className="mt-1 text-slate-700">{formatDateTimePtBr(data.validadoEm)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Requer Correção</dt>
              <dd className="mt-1 text-slate-900">
                {data.requerCorrecao === null ? '—' : data.requerCorrecao ? 'Sim' : 'Não'}
              </dd>
            </div>
            {data.agendamentoCorretivoId && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-amber-700 uppercase">
                  Agendamento Corretivo Gerado
                </dt>
                <dd className="mt-1 font-mono text-amber-900">{data.agendamentoCorretivoId}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold text-slate-500 uppercase">Observação</dt>
              <dd className="mt-1 text-slate-700">{data.observacao ?? '—'}</dd>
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
