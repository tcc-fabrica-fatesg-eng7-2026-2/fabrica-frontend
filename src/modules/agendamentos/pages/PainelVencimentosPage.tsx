import { CalendarCog, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Input } from '../../../shared/components/ui/Input';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Select } from '../../../shared/components/ui/Select';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import { CronogramaModal } from '../components/CronogramaModal';
import {
  useExecutarMonitoramento,
  usePainelVencimentos,
  useUpdateCronograma,
} from '../hooks/usePainel';
import type {
  MonitoramentoExecucaoResponse,
  PainelVencimentoItem,
  SituacaoPrazo,
} from '../types/scheduling.types';

const SITUACAO_BADGE: Record<SituacaoPrazo, { variant: 'danger' | 'warning' | 'success' | 'neutral'; label: string }> = {
  ATRASADO: { variant: 'danger', label: 'Atrasado' },
  CALIBRAR: { variant: 'warning', label: 'Calibrar' },
  NO_PRAZO: { variant: 'success', label: 'No Prazo' },
  SEM_CRONOGRAMA: { variant: 'neutral', label: 'Sem Cronograma' },
};

export function PainelVencimentosPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isGlobal = isGlobalAdmin(user);

  const [q, setQ] = useState('');
  const [situacao, setSituacao] = useState<'' | SituacaoPrazo>('');
  const [critico, setCritico] = useState<'' | 'true' | 'false'>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [cronogramaTarget, setCronogramaTarget] = useState<PainelVencimentoItem | null>(null);
  const [lastRun, setLastRun] = useState<MonitoramentoExecucaoResponse | null>(null);

  const listQuery = usePainelVencimentos({
    filialId: isGlobal ? undefined : user?.filialId,
    q: q.trim() || undefined,
    situacaoPrazo: situacao || undefined,
    equipamentoCritico: critico === '' ? undefined : critico === 'true',
    page,
    size,
  });

  const updateCronogramaMutation = useUpdateCronograma();
  const monitorMutation = useExecutarMonitoramento();

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;

  const counts = items.reduce(
    (acc, item) => {
      acc[item.situacaoPrazo] += 1;
      return acc;
    },
    { ATRASADO: 0, CALIBRAR: 0, NO_PRAZO: 0, SEM_CRONOGRAMA: 0 }
  );

  const handleRunMonitoring = async () => {
    try {
      const result = await monitorMutation.mutateAsync();
      setLastRun(result);
      showSuccess('Monitoramento de vencimentos executado com sucesso.');
    } catch (err) {
      showError(normalizeUnknownError(err).detail);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Painel de Vencimentos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe prazos de calibração, ajuste cronogramas base e dispare o monitoramento sob demanda.
          </p>
        </div>
        <Button onClick={() => void handleRunMonitoring()} loading={monitorMutation.isPending}>
          <Play className="h-4 w-4" aria-hidden="true" />
          Executar Monitoramento
        </Button>
      </div>

      {lastRun && (
        <Alert
          variant="info"
          title="Resumo do Monitoramento Executado"
          message={`Instrumentos analisados: ${lastRun.instrumentosAnalisados} | Automáticos criados: ${lastRun.agendamentosCriadosAutomaticos} | Pendentes criados: ${lastRun.agendamentosCriadosPendentes} | Já abertos ignorados: ${lastRun.ignoradosJaAbertos} (${formatDateTimePtBr(lastRun.executadoEm)})`}
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
          <p className="text-xs font-semibold text-red-700 uppercase">Atrasados</p>
          <p className="mt-1 text-2xl font-bold text-red-900">{counts.ATRASADO}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase">A Calibrar</p>
          <p className="mt-1 text-2xl font-bold text-amber-900">{counts.CALIBRAR}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-semibold text-emerald-700 uppercase">No Prazo</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900">{counts.NO_PRAZO}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase">Sem Cronograma</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{counts.SEM_CRONOGRAMA}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <Input
              label="Buscar"
              placeholder="TAG ou nome do instrumento..."
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
            />
          </div>
          <Select
            label="Situação"
            value={situacao}
            onChange={(e) => {
              setSituacao(e.target.value as '' | SituacaoPrazo);
              setPage(0);
            }}
            options={[
              { value: '', label: 'Todas as situações' },
              { value: 'ATRASADO', label: 'Atrasado' },
              { value: 'CALIBRAR', label: 'Calibrar' },
              { value: 'NO_PRAZO', label: 'No Prazo' },
              { value: 'SEM_CRONOGRAMA', label: 'Sem Cronograma' },
            ]}
          />
          <Select
            label="Criticidade"
            value={critico}
            onChange={(e) => {
              setCritico(e.target.value as '' | 'true' | 'false');
              setPage(0);
            }}
            options={[
              { value: '', label: 'Todos' },
              { value: 'true', label: 'Somente críticos' },
              { value: 'false', label: 'Não críticos' },
            ]}
          />
        </div>
        {(q || situacao || critico) && (
          <div className="mt-3 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQ('');
                setSituacao('');
                setCritico('');
                setPage(0);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar filtros
            </Button>
          </div>
        )}
      </div>

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando painel de vencimentos..." />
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
          title="Nenhum instrumento no painel"
          description="Não foram encontrados itens compatíveis com os filtros aplicados."
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">TAG / Instrumento</th>
                  <th className="px-4 py-3">Departamento</th>
                  <th className="px-4 py-3">Próxima Calibração</th>
                  <th className="px-4 py-3">Dias</th>
                  <th className="px-4 py-3">Situação</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => {
                  const badge = SITUACAO_BADGE[item.situacaoPrazo];
                  return (
                    <tr key={item.instrumentoId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-bold text-blue-800">{item.tag}</p>
                        <p className="font-semibold text-slate-900">{item.nome}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {item.departamentoNome ?? '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {item.dataProximaCalibracao ?? 'Não definida'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                        {item.diasParaVencimento !== null ? `${item.diasParaVencimento}d` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          {item.possuiAgendamentoAberto && (
                            <Badge variant="primary">Agendamento aberto</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCronogramaTarget(item)}
                        >
                          <CalendarCog className="h-3.5 w-3.5" aria-hidden="true" />
                          Cronograma
                        </Button>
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

      <CronogramaModal
        item={cronogramaTarget}
        isSubmitting={updateCronogramaMutation.isPending}
        onClose={() => setCronogramaTarget(null)}
        onSave={async (instrumentoId, payload) => {
          await updateCronogramaMutation.mutateAsync({ instrumentoId, payload });
          showSuccess('Cronograma atualizado com sucesso.');
        }}
      />
    </div>
  );
}
