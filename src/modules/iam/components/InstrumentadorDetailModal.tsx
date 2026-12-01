import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import {
  formatDateTimePtBr,
  formatFilialLabel,
  formatRoleLabel,
} from '../../../shared/utils/formatters';
import { useInstrumentadorDetail } from '../hooks/useInstrumentadores';
import { isGlobalAdmin } from '../types/iam.types';

export interface InstrumentadorDetailModalProps {
  instrumentadorId: string | null;
  onClose: () => void;
}

export function InstrumentadorDetailModal({
  instrumentadorId,
  onClose,
}: InstrumentadorDetailModalProps) {
  const { data, isPending, isError, error, refetch } = useInstrumentadorDetail(instrumentadorId);
  const problem = isError ? normalizeUnknownError(error) : null;

  return (
    <Modal
      open={Boolean(instrumentadorId)}
      title="Detalhes do Instrumentador"
      subtitle="Consulta cadastral completa (somente leitura)"
      onClose={onClose}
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
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-4">
            <div>
              <p className="text-base font-semibold text-slate-900">{data.nome}</p>
              <p className="font-mono text-xs text-slate-600">Login: {data.login}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={data.ativo ? 'success' : 'danger'}>
                {data.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
              <Badge variant={data.role === 'ADMINISTRADOR' ? 'primary' : 'neutral'}>
                {formatRoleLabel(data.role)}
              </Badge>
            </div>
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Matrícula</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">{data.matricula}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">E-mail</dt>
              <dd className="mt-1 text-slate-900">{data.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Telefone</dt>
              <dd className="mt-1 text-slate-900">{data.telefone ?? 'Não informado'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 uppercase">Filial</dt>
              <dd className="mt-1">
                <Badge variant={isGlobalAdmin(data) ? 'success' : 'neutral'}>
                  {formatFilialLabel(data.filialId)}
                </Badge>
              </dd>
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
