import { RefreshCw, ScrollText, Webhook } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { ApiProblemError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useFiliaisList } from '../../cadastros/hooks/useFiliais';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import {
  useIntegracoesLogs,
  useIntegracoesStatus,
  useSincronizarIntegracoes,
} from '../hooks/useIntegracoes';
import type {
  SincronizacaoResumo,
  StatusIntegracao,
  TipoOperacaoIntegracao,
} from '../types/integracoes.types';

type ActiveTab = 'status' | 'logs';

function statusBadgeVariant(status: StatusIntegracao): 'success' | 'warning' | 'danger' | 'primary' {
  switch (status) {
    case 'CERTIFICADO_COLETADO':
      return 'success';
    case 'AGENDADA':
      return 'primary';
    case 'FALHA_ENVIO':
      return 'danger';
    default:
      return 'warning';
  }
}

export function IntegracoesPage() {
  const { user } = useAuth();
  const globalAdmin = isGlobalAdmin(user);
  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>('status');
  const [resumo, setResumo] = useState<SincronizacaoResumo | null>(null);

  // Filtros Status
  const [statusFilialId, setStatusFilialId] = useState('');
  const [statusAgendamentoId, setStatusAgendamentoId] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusIntegracao | ''>('');
  const [statusPage, setStatusPage] = useState(0);
  const [statusSize, setStatusSize] = useState(20);

  // Filtros Logs
  const [logsFilialId, setLogsFilialId] = useState('');
  const [logsAgendamentoId, setLogsAgendamentoId] = useState('');
  const [logsTipoOperacao, setLogsTipoOperacao] = useState<TipoOperacaoIntegracao | ''>('');
  const [logsSucesso, setLogsSucesso] = useState<'' | 'true' | 'false'>('');
  const [logsPage, setLogsPage] = useState(0);
  const [logsSize, setLogsSize] = useState(20);

  const filiaisQuery = useFiliaisList({ page: 0, size: 100 });
  const statusQuery = useIntegracoesStatus({
    filialId: globalAdmin ? statusFilialId : undefined,
    agendamentoId: statusAgendamentoId || undefined,
    status: statusFilter,
    page: statusPage,
    size: statusSize,
  });
  const logsQuery = useIntegracoesLogs({
    filialId: globalAdmin ? logsFilialId : undefined,
    agendamentoId: logsAgendamentoId || undefined,
    tipoOperacao: logsTipoOperacao,
    sucesso: logsSucesso,
    page: logsPage,
    size: logsSize,
  });

  const syncMutation = useSincronizarIntegracoes();

  const handleSincronizar = async () => {
    try {
      const result = await syncMutation.mutateAsync();
      setResumo(result);
      showSuccess(
        `Sincronização concluída: ${result.certificadosColetados} certificado(s) coletado(s).`
      );
    } catch (error) {
      showError(
        error instanceof ApiProblemError
          ? error.detail
          : 'Erro ao executar sincronização com a terceirizada.'
      );
    }
  };

  const handleVerLogsComFalha = () => {
    setLogsSucesso('false');
    setLogsPage(0);
    setActiveTab('logs');
  };

  const clearStatusFilters = () => {
    setStatusFilialId('');
    setStatusAgendamentoId('');
    setStatusFilter('');
    setStatusPage(0);
  };

  const clearLogsFilters = () => {
    setLogsFilialId('');
    setLogsAgendamentoId('');
    setLogsTipoOperacao('');
    setLogsSucesso('');
    setLogsPage(0);
  };

  const filiais = filiaisQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Integrações Terceirizadas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe o status das calibrações enviadas ao laboratório parceiro, audite logs
            externos/ERP e dispare a coleta de certificados sob demanda.
          </p>
        </div>

        <Button onClick={handleSincronizar} loading={syncMutation.isPending}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Sincronizar Certificados Agora
        </Button>
      </div>

      {resumo && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Resumo da Última Sincronização
            </h2>
            <span className="text-xs text-slate-500">
              Executado em {formatDateTimePtBr(resumo.executadoEm)}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Consultadas</p>
              <p className="mt-1 text-xl font-bold text-slate-900">{resumo.consultadas}</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-xs text-emerald-700">Certificados Coletados</p>
              <p className="mt-1 text-xl font-bold text-emerald-900">
                {resumo.certificadosColetados}
              </p>
            </div>
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-blue-700">Ainda Pendentes</p>
              <p className="mt-1 text-xl font-bold text-blue-900">{resumo.aindaPendentes}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs text-amber-700">Erros Externos</p>
              <p className="mt-1 text-xl font-bold text-amber-900">{resumo.erros}</p>
            </div>
          </div>

          {resumo.erros > 0 && (
            <Alert
              variant="warning"
              title="Ocorreram falhas durante o polling externo"
              message={`${resumo.erros} erro(s) registrado(s) ao consultar a terceirizada. Consulte a trilha de auditoria para diagnosticar os detalhes.`}
              onRetry={handleVerLogsComFalha}
              retryLabel="Ver logs com falha"
            />
          )}
        </div>
      )}

      {/* Abas */}
      <div
        role="tablist"
        aria-label="Seções de integrações"
        className="flex gap-2 border-b border-slate-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'status'}
          onClick={() => setActiveTab('status')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'status'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Webhook className="h-4 w-4" aria-hidden="true" />
          Status de Integrações
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'logs'}
          onClick={() => setActiveTab('logs')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'logs'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScrollText className="h-4 w-4" aria-hidden="true" />
          Logs de Auditoria
        </button>
      </div>

      {activeTab === 'status' ? (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-4">
            {globalAdmin && (
              <div>
                <label
                  htmlFor="int-status-filial"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Filial
                </label>
                <select
                  id="int-status-filial"
                  value={statusFilialId}
                  onChange={(e) => {
                    setStatusFilialId(e.target.value);
                    setStatusPage(0);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">Todas as filiais</option>
                  {filiais.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nome}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="int-status-agendamento"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                ID do Agendamento
              </label>
              <input
                id="int-status-agendamento"
                type="text"
                value={statusAgendamentoId}
                onChange={(e) => {
                  setStatusAgendamentoId(e.target.value);
                  setStatusPage(0);
                }}
                placeholder="Ex: ag-001"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="int-status-filtro"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Status da Integração
              </label>
              <select
                id="int-status-filtro"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as StatusIntegracao | '');
                  setStatusPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todos</option>
                <option value="PENDENTE">PENDENTE</option>
                <option value="AGENDADA">AGENDADA</option>
                <option value="CERTIFICADO_COLETADO">CERTIFICADO_COLETADO</option>
                <option value="FALHA_ENVIO">FALHA_ENVIO</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button variant="secondary" size="sm" onClick={clearStatusFilters}>
                Limpar filtros
              </Button>
            </div>
          </div>

          {statusQuery.isLoading ? (
            <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12">
              <Spinner label="Carregando status de integrações..." />
            </div>
          ) : statusQuery.isError ? (
            <Alert
              variant="error"
              title="Erro ao carregar integrações"
              message={
                statusQuery.error instanceof ApiProblemError
                  ? statusQuery.error.detail
                  : 'Não foi possível consultar o status das integrações.'
              }
              correlationId={
                statusQuery.error instanceof ApiProblemError
                  ? statusQuery.error.correlationId
                  : undefined
              }
              onRetry={() => void statusQuery.refetch()}
            />
          ) : (statusQuery.data?.data.length ?? 0) === 0 ? (
            <EmptyState
              title="Nenhuma integração encontrada"
              description="Ajuste os filtros ou aguarde o envio de agendamentos aprovados."
              actions={
                <Button variant="secondary" size="sm" onClick={clearStatusFilters}>
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">TAG / Agendamento</th>
                      <th className="px-4 py-3">IDs Externos (Metrika)</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Tentativas</th>
                      <th className="px-4 py-3">Certificado / Último Erro</th>
                      <th className="px-4 py-3">Última Consulta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {statusQuery.data!.data.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-mono font-semibold text-slate-900">
                            {item.instrumentoTag}
                          </p>
                          <p className="font-mono text-xs text-slate-500">{item.agendamentoId}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">
                          <p>Calib: {item.externalCalibrationId ?? '—'}</p>
                          <p className="text-slate-500">Equip: {item.externalEquipmentId ?? '—'}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={statusBadgeVariant(item.status)}>{item.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{item.tentativas}</td>
                        <td className="max-w-xs px-4 py-3 text-xs">
                          {item.numeroCertificadoColetado ? (
                            <span className="font-mono font-semibold text-emerald-700">
                              {item.numeroCertificadoColetado}
                            </span>
                          ) : item.ultimoErro ? (
                            <span className="text-red-700">{item.ultimoErro}</span>
                          ) : (
                            <span className="text-slate-400">Aguardando coleta</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {item.ultimaConsultaEm ? formatDateTimePtBr(item.ultimaConsultaEm) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={statusQuery.data!.meta.page}
                size={statusQuery.data!.meta.size}
                totalElements={statusQuery.data!.meta.totalElements}
                totalPages={statusQuery.data!.meta.totalPages}
                onPageChange={setStatusPage}
                onSizeChange={(s) => {
                  setStatusSize(s);
                  setStatusPage(0);
                }}
              />
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-5">
            {globalAdmin && (
              <div>
                <label
                  htmlFor="int-logs-filial"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Filial
                </label>
                <select
                  id="int-logs-filial"
                  value={logsFilialId}
                  onChange={(e) => {
                    setLogsFilialId(e.target.value);
                    setLogsPage(0);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">Todas as filiais</option>
                  {filiais.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nome}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="int-logs-agendamento"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                ID do Agendamento
              </label>
              <input
                id="int-logs-agendamento"
                type="text"
                value={logsAgendamentoId}
                onChange={(e) => {
                  setLogsAgendamentoId(e.target.value);
                  setLogsPage(0);
                }}
                placeholder="Ex: ag-002"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="int-logs-operacao"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Tipo de Operação
              </label>
              <select
                id="int-logs-operacao"
                value={logsTipoOperacao}
                onChange={(e) => {
                  setLogsTipoOperacao(e.target.value as TipoOperacaoIntegracao | '');
                  setLogsPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todas</option>
                <option value="BOOKING_SENT">BOOKING_SENT</option>
                <option value="BOOKING_FAILED">BOOKING_FAILED</option>
                <option value="POLLING_CHECK">POLLING_CHECK</option>
                <option value="CERTIFICATE_COLLECTED">CERTIFICATE_COLLECTED</option>
                <option value="POLLING_ERROR">POLLING_ERROR</option>
                <option value="ERP_EXPORT_AUDIT">ERP_EXPORT_AUDIT</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="int-logs-sucesso"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Resultado
              </label>
              <select
                id="int-logs-sucesso"
                value={logsSucesso}
                onChange={(e) => {
                  setLogsSucesso(e.target.value as '' | 'true' | 'false');
                  setLogsPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todos</option>
                <option value="true">Sucesso</option>
                <option value="false">Falha</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button variant="secondary" size="sm" onClick={clearLogsFilters}>
                Limpar filtros
              </Button>
            </div>
          </div>

          {logsQuery.isLoading ? (
            <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12">
              <Spinner label="Carregando logs de auditoria..." />
            </div>
          ) : logsQuery.isError ? (
            <Alert
              variant="error"
              title="Erro ao carregar logs de auditoria"
              message={
                logsQuery.error instanceof ApiProblemError
                  ? logsQuery.error.detail
                  : 'Não foi possível consultar os logs de integração.'
              }
              correlationId={
                logsQuery.error instanceof ApiProblemError
                  ? logsQuery.error.correlationId
                  : undefined
              }
              onRetry={() => void logsQuery.refetch()}
            />
          ) : (logsQuery.data?.data.length ?? 0) === 0 ? (
            <EmptyState
              title="Nenhum log encontrado"
              description="Não há registros de auditoria para os filtros informados."
              actions={
                <Button variant="secondary" size="sm" onClick={clearLogsFilters}>
                  Limpar filtros
                </Button>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">Operação</th>
                      <th className="px-4 py-3">Resultado</th>
                      <th className="px-4 py-3">HTTP Externo</th>
                      <th className="px-4 py-3">Agendamento</th>
                      <th className="px-4 py-3">Mensagem</th>
                      <th className="px-4 py-3">Ocorrido em</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {logsQuery.data!.data.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                          {log.tipoOperacao}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={log.sucesso ? 'success' : 'danger'}>
                            {log.sucesso ? 'Sucesso' : 'Falha'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">
                          {log.codigoStatusExterno ?? '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {log.agendamentoId ?? '—'}
                        </td>
                        <td className="max-w-md px-4 py-3 text-xs text-slate-700">
                          {log.mensagem}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {formatDateTimePtBr(log.ocorridoEm)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={logsQuery.data!.meta.page}
                size={logsQuery.data!.meta.size}
                totalElements={logsQuery.data!.meta.totalElements}
                totalPages={logsQuery.data!.meta.totalPages}
                onPageChange={setLogsPage}
                onSizeChange={(s) => {
                  setLogsSize(s);
                  setLogsPage(0);
                }}
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
