import { Bell, Pencil, Plus, Radio, RotateCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { ConfirmDialog } from '../../../shared/components/ui/ConfirmDialog';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { ApiProblemError } from '../../../shared/http/problemDetail';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useFiliaisList } from '../../cadastros/hooks/useFiliais';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import { CanalFormModal } from '../components/CanalFormModal';
import {
  useCanaisNotificacao,
  useCreateCanalNotificacao,
  useDeactivateCanalNotificacao,
  useNotificacoes,
  useReenviarNotificacao,
  useUpdateCanalNotificacao,
} from '../hooks/useNotificacoes';
import type {
  CanalEnvioNotificacao,
  CanalNotificacao,
  CanalNotificacaoPayload,
  StatusNotificacao,
} from '../types/notificacoes.types';

type ActiveTab = 'historico' | 'canais';

function notifStatusVariant(status: StatusNotificacao): 'success' | 'danger' | 'warning' {
  switch (status) {
    case 'ENVIADA':
      return 'success';
    case 'FALHA':
      return 'danger';
    default:
      return 'warning';
  }
}

export function NotificacoesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMINISTRADOR';
  const globalAdmin = isGlobalAdmin(user);
  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>('historico');

  // Filtros Histórico
  const [histFilialId, setHistFilialId] = useState('');
  const [histCanal, setHistCanal] = useState<CanalEnvioNotificacao | ''>('');
  const [histStatus, setHistStatus] = useState<StatusNotificacao | ''>('');
  const [histTipoEvento, setHistTipoEvento] = useState('');
  const [histPage, setHistPage] = useState(0);
  const [histSize, setHistSize] = useState(20);

  // Filtros Canais Externos
  const [canaisFilialId, setCanaisFilialId] = useState('');
  const [canaisAtivo, setCanaisAtivo] = useState<'' | 'true' | 'false'>('');
  const [canaisPage, setCanaisPage] = useState(0);
  const [canaisSize, setCanaisSize] = useState(20);

  // Modais de Canal
  const [formOpen, setFormOpen] = useState(false);
  const [editingCanal, setEditingCanal] = useState<CanalNotificacao | null>(null);
  const [deactivatingCanal, setDeactivatingCanal] = useState<CanalNotificacao | null>(null);

  const filiaisQuery = useFiliaisList({ page: 0, size: 100 });
  const historicoQuery = useNotificacoes({
    filialId: globalAdmin ? histFilialId : undefined,
    canal: histCanal,
    status: histStatus,
    tipoEvento: histTipoEvento || undefined,
    page: histPage,
    size: histSize,
  });
  const canaisQuery = useCanaisNotificacao({
    filialId: globalAdmin ? canaisFilialId : undefined,
    ativo: canaisAtivo,
    page: canaisPage,
    size: canaisSize,
  });

  const reenviarMutation = useReenviarNotificacao();
  const createCanalMutation = useCreateCanalNotificacao();
  const updateCanalMutation = useUpdateCanalNotificacao();
  const deactivateCanalMutation = useDeactivateCanalNotificacao();

  const handleReenviar = async (id: string) => {
    try {
      await reenviarMutation.mutateAsync(id);
      showSuccess('Notificação reenviada com sucesso.');
    } catch (error) {
      showError(
        error instanceof ApiProblemError
          ? error.detail
          : 'Não foi possível reenviar a notificação.'
      );
    }
  };

  const handleSaveCanal = async (payload: CanalNotificacaoPayload) => {
    if (editingCanal) {
      await updateCanalMutation.mutateAsync({ id: editingCanal.id, payload });
      showSuccess('Canal externo atualizado com sucesso.');
    } else {
      await createCanalMutation.mutateAsync(payload);
      showSuccess('Canal externo cadastrado com sucesso.');
    }
    setFormOpen(false);
    setEditingCanal(null);
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivatingCanal) return;
    try {
      await deactivateCanalMutation.mutateAsync(deactivatingCanal.id);
      showSuccess('Canal externo inativado com sucesso.');
      setDeactivatingCanal(null);
    } catch (error) {
      showError(
        error instanceof ApiProblemError ? error.detail : 'Erro ao inativar canal externo.'
      );
    }
  };

  const clearHistFilters = () => {
    setHistFilialId('');
    setHistCanal('');
    setHistStatus('');
    setHistTipoEvento('');
    setHistPage(0);
  };

  const clearCanaisFilters = () => {
    setCanaisFilialId('');
    setCanaisAtivo('');
    setCanaisPage(0);
  };

  const filiais = filiaisQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Central de Notificações
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe o histórico de alertas por E-mail e Webhook, reenvie falhas e configure
            canais externos da unidade fabril.
          </p>
        </div>

        {activeTab === 'canais' && isAdmin && (
          <Button
            onClick={() => {
              setEditingCanal(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo Canal
          </Button>
        )}
      </div>

      {/* Abas */}
      <div
        role="tablist"
        aria-label="Seções de notificações"
        className="flex gap-2 border-b border-slate-200"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'historico'}
          onClick={() => setActiveTab('historico')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'historico'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          Histórico de Notificações
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'canais'}
          onClick={() => setActiveTab('canais')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
            activeTab === 'canais'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Radio className="h-4 w-4" aria-hidden="true" />
          Canais Externos
        </button>
      </div>

      {activeTab === 'historico' ? (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-5">
            {globalAdmin && (
              <div>
                <label
                  htmlFor="notif-hist-filial"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Filial
                </label>
                <select
                  id="notif-hist-filial"
                  value={histFilialId}
                  onChange={(e) => {
                    setHistFilialId(e.target.value);
                    setHistPage(0);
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
                htmlFor="notif-hist-canal"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Canal
              </label>
              <select
                id="notif-hist-canal"
                value={histCanal}
                onChange={(e) => {
                  setHistCanal(e.target.value as CanalEnvioNotificacao | '');
                  setHistPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todos</option>
                <option value="EMAIL">EMAIL</option>
                <option value="WEBHOOK">WEBHOOK</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="notif-hist-status"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="notif-hist-status"
                value={histStatus}
                onChange={(e) => {
                  setHistStatus(e.target.value as StatusNotificacao | '');
                  setHistPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todos</option>
                <option value="PENDENTE">PENDENTE</option>
                <option value="ENVIADA">ENVIADA</option>
                <option value="FALHA">FALHA</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="notif-hist-evento"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Tipo de Evento
              </label>
              <input
                id="notif-hist-evento"
                type="text"
                value={histTipoEvento}
                onChange={(e) => {
                  setHistTipoEvento(e.target.value);
                  setHistPage(0);
                }}
                placeholder="Ex: CALIBRACAO_VENCIDA"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex items-end">
              <Button variant="secondary" size="sm" onClick={clearHistFilters}>
                Limpar filtros
              </Button>
            </div>
          </div>

          {historicoQuery.isLoading ? (
            <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12">
              <Spinner label="Carregando histórico de notificações..." />
            </div>
          ) : historicoQuery.isError ? (
            <Alert
              variant="error"
              title="Erro ao carregar notificações"
              message={
                historicoQuery.error instanceof ApiProblemError
                  ? historicoQuery.error.detail
                  : 'Não foi possível carregar o histórico de notificações.'
              }
              correlationId={
                historicoQuery.error instanceof ApiProblemError
                  ? historicoQuery.error.correlationId
                  : undefined
              }
              onRetry={() => void historicoQuery.refetch()}
            />
          ) : (historicoQuery.data?.data.length ?? 0) === 0 ? (
            <EmptyState
              title="Nenhuma notificação encontrada"
              description="Ajuste os filtros aplicados para consultar o histórico."
              actions={
                <Button variant="secondary" size="sm" onClick={clearHistFilters}>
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
                      <th className="px-4 py-3">Evento / Assunto</th>
                      <th className="px-4 py-3">Canal</th>
                      <th className="px-4 py-3">Destinatário</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Tentativas</th>
                      <th className="px-4 py-3">Enviado em</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {historicoQuery.data!.data.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="max-w-xs px-4 py-3">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {item.tipoEvento}
                          </p>
                          {item.assunto && (
                            <p className="text-xs text-slate-600">{item.assunto}</p>
                          )}
                          {item.ultimoErro && (
                            <p className="mt-0.5 text-xs text-red-700">{item.ultimoErro}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="neutral">{item.canal}</Badge>
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 font-mono text-xs text-slate-700">
                          {item.destinatario}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={notifStatusVariant(item.status)}>{item.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{item.tentativas}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {item.enviadoEm ? formatDateTimePtBr(item.enviadoEm) : '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isAdmin && item.status === 'FALHA' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => void handleReenviar(item.id)}
                              loading={reenviarMutation.isPending}
                            >
                              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                              Reenviar
                            </Button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={historicoQuery.data!.meta.page}
                size={historicoQuery.data!.meta.size}
                totalElements={historicoQuery.data!.meta.totalElements}
                totalPages={historicoQuery.data!.meta.totalPages}
                onPageChange={setHistPage}
                onSizeChange={(s) => {
                  setHistSize(s);
                  setHistPage(0);
                }}
              />
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
            {globalAdmin && (
              <div>
                <label
                  htmlFor="canais-filial"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Filial
                </label>
                <select
                  id="canais-filial"
                  value={canaisFilialId}
                  onChange={(e) => {
                    setCanaisFilialId(e.target.value);
                    setCanaisPage(0);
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
                htmlFor="canais-ativo"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Situação
              </label>
              <select
                id="canais-ativo"
                value={canaisAtivo}
                onChange={(e) => {
                  setCanaisAtivo(e.target.value as '' | 'true' | 'false');
                  setCanaisPage(0);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Todos</option>
                <option value="true">Ativos</option>
                <option value="false">Inativos</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button variant="secondary" size="sm" onClick={clearCanaisFilters}>
                Limpar filtros
              </Button>
            </div>
          </div>

          {canaisQuery.isLoading ? (
            <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-12">
              <Spinner label="Carregando canais externos..." />
            </div>
          ) : canaisQuery.isError ? (
            <Alert
              variant="error"
              title="Erro ao carregar canais externos"
              message={
                canaisQuery.error instanceof ApiProblemError
                  ? canaisQuery.error.detail
                  : 'Não foi possível consultar os canais externos.'
              }
              correlationId={
                canaisQuery.error instanceof ApiProblemError
                  ? canaisQuery.error.correlationId
                  : undefined
              }
              onRetry={() => void canaisQuery.refetch()}
            />
          ) : (canaisQuery.data?.data.length ?? 0) === 0 ? (
            <EmptyState
              title="Nenhum canal externo configurado"
              description={
                isAdmin
                  ? 'Cadastre webhooks ou e-mails adicionais para integrar os alertas da unidade.'
                  : 'Nenhum canal externo ativo para a sua filial.'
              }
              actions={
                isAdmin ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingCanal(null);
                      setFormOpen(true);
                    }}
                  >
                    Novo Canal
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={clearCanaisFilters}>
                    Limpar filtros
                  </Button>
                )
              }
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-3">Nome / Filial</th>
                      <th className="px-4 py-3">Tipo</th>
                      <th className="px-4 py-3">Destino</th>
                      <th className="px-4 py-3">Segredo</th>
                      <th className="px-4 py-3">Eventos</th>
                      <th className="px-4 py-3">Situação</th>
                      {isAdmin && <th className="px-4 py-3 text-right">Ações</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {canaisQuery.data!.data.map((canal) => (
                      <tr key={canal.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{canal.nome}</p>
                          <p className="font-mono text-xs text-slate-500">{canal.filialId}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={canal.tipo === 'WEBHOOK' ? 'primary' : 'neutral'}>
                            {canal.tipo}
                          </Badge>
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 font-mono text-xs text-slate-700">
                          {canal.destinoSanitizado}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {canal.possuiSegredo ? (canal.segredoMascarado ?? '***') : 'Sem segredo'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {canal.eventosHabilitados}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={canal.ativo ? 'success' : 'neutral'}>
                            {canal.ativo ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  setEditingCanal(canal);
                                  setFormOpen(true);
                                }}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                Editar
                              </Button>
                              {canal.ativo && (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => setDeactivatingCanal(canal)}
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Inativar
                                </Button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={canaisQuery.data!.meta.page}
                size={canaisQuery.data!.meta.size}
                totalElements={canaisQuery.data!.meta.totalElements}
                totalPages={canaisQuery.data!.meta.totalPages}
                onPageChange={setCanaisPage}
                onSizeChange={(s) => {
                  setCanaisSize(s);
                  setCanaisPage(0);
                }}
              />
            </div>
          )}
        </section>
      )}

      <CanalFormModal
        open={formOpen}
        editingCanal={editingCanal}
        submitting={createCanalMutation.isPending || updateCanalMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setEditingCanal(null);
        }}
        onSubmit={handleSaveCanal}
      />

      <ConfirmDialog
        open={Boolean(deactivatingCanal)}
        title="Inativar Canal Externo"
        description={`Deseja realmente inativar logicamente o canal "${deactivatingCanal?.nome ?? ''}"? Ele deixará de receber novos disparos, preservando o histórico de notificações.`}
        confirmLabel="Confirmar Inativação"
        loading={deactivateCanalMutation.isPending}
        onCancel={() => setDeactivatingCanal(null)}
        onConfirm={() => void handleConfirmDeactivate()}
      />
    </div>
  );
}
