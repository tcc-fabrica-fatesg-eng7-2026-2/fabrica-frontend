import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useInstrumentoDetail } from '../hooks/useInstrumentos';

export interface InstrumentoDetailModalProps {
  instrumentoId: string | null;
  onClose: () => void;
}

export function InstrumentoDetailModal({ instrumentoId, onClose }: InstrumentoDetailModalProps) {
  const { data, isPending, isError, error, refetch } = useInstrumentoDetail(instrumentoId);
  const problem = isError ? normalizeUnknownError(error) : null;

  return (
    <Modal
      open={Boolean(instrumentoId)}
      title="Ficha Técnica do Instrumento (AN-NR-MAN-1001)"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
    >
      {isPending && (
        <div className="flex justify-center py-8">
          <Spinner label="Carregando instrumento..." />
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
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-4">
            <div>
              <p className="font-mono text-sm font-bold text-blue-800">{data.tag}</p>
              <p className="text-base font-semibold text-slate-900">{data.nome}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={data.equipamentoCritico ? 'danger' : 'neutral'}>
                {data.equipamentoCritico ? 'Crítico' : 'Padrão'}
              </Badge>
              <Badge variant="primary">{data.classificacao}</Badge>
              <Badge variant={data.ativo ? 'success' : 'danger'}>
                {data.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Departamento</dt>
              <dd className="mt-1 text-slate-900">{data.departamentoNome}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Localização</dt>
              <dd className="mt-1 text-slate-900">{data.localizacao}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">TAG Anterior / Cor</dt>
              <dd className="mt-1 text-slate-900">
                {data.tagAnterior ?? '—'} · {data.corEtiqueta ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Equipamento Associado</dt>
              <dd className="mt-1 text-slate-900">{data.equipamentoAssociado ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Range de Medição</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.rangeInicial ?? '—'} a {data.rangeFinal ?? '—'} {data.unidadeMedida}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Faixa de Uso</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.faixaUsoInicial ?? '—'} a {data.faixaUsoFinal ?? '—'} {data.unidadeMedida}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Periodicidade</dt>
              <dd className="mt-1 text-slate-900">
                {data.frequencia} ({data.periodicidadeDias} dias)
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Terceirizada Padrão</dt>
              <dd className="mt-1 text-slate-900">{data.terceirizadaPadraoNome ?? 'Não definida'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">SAP / Plano</dt>
              <dd className="mt-1 font-mono text-slate-900">
                {data.numeroSap ?? '—'} / {data.numeroPlano ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Agendamento Automático</dt>
              <dd className="mt-1 text-slate-900">
                {data.agendamentoAutomatico ? 'Habilitado' : 'Manual'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold text-slate-500 uppercase">Descrição</dt>
              <dd className="mt-1 text-slate-700">{data.descricao ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Criado em</dt>
              <dd className="mt-1 text-slate-700">{formatDateTimePtBr(data.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Atualizado em</dt>
              <dd className="mt-1 text-slate-700">{formatDateTimePtBr(data.updatedAt)}</dd>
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
