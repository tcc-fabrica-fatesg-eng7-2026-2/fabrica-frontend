import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { ApiProblemError } from '../../../shared/http/problemDetail';
import { useFiliaisList } from '../../cadastros/hooks/useFiliais';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import {
  canalNotificacaoSchema,
  type CanalNotificacaoFormValues,
} from '../schemas/canaisSchemas';
import type { CanalNotificacao, CanalNotificacaoPayload } from '../types/notificacoes.types';

export interface CanalFormModalProps {
  open: boolean;
  editingCanal: CanalNotificacao | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CanalNotificacaoPayload) => Promise<void>;
}

export function CanalFormModal({
  open,
  editingCanal,
  submitting,
  onClose,
  onSubmit,
}: CanalFormModalProps) {
  const { user } = useAuth();
  const globalAdmin = isGlobalAdmin(user);
  const filiaisQuery = useFiliaisList({ page: 0, size: 100 });
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm<CanalNotificacaoFormValues>({
    resolver: zodResolver(canalNotificacaoSchema),
    defaultValues: {
      filialId: globalAdmin ? '' : (user?.filialId ?? ''),
      tipo: 'WEBHOOK',
      nome: '',
      destino: '',
      segredoHeader: '',
      eventosHabilitados: 'ALL',
    },
  });

  const tipoAtual = watch('tipo');

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (editingCanal) {
      reset({
        filialId: editingCanal.filialId,
        tipo: editingCanal.tipo,
        nome: editingCanal.nome,
        destino: editingCanal.destinoSanitizado.replace('?***', ''),
        segredoHeader: '',
        eventosHabilitados: editingCanal.eventosHabilitados || 'ALL',
      });
    } else {
      reset({
        filialId: globalAdmin ? '' : (user?.filialId ?? ''),
        tipo: 'WEBHOOK',
        nome: '',
        destino: '',
        segredoHeader: '',
        eventosHabilitados: 'ALL',
      });
    }
  }, [open, editingCanal, globalAdmin, user?.filialId, reset]);

  const handleFormSubmit = async (values: CanalNotificacaoFormValues) => {
    setServerError(null);
    const payload: CanalNotificacaoPayload = {
      filialId: globalAdmin ? values.filialId : (user?.filialId ?? values.filialId),
      tipo: values.tipo,
      nome: values.nome.trim(),
      destino: values.destino.trim(),
      eventosHabilitados: values.eventosHabilitados?.trim() || 'ALL',
      ...(values.segredoHeader && values.segredoHeader.trim().length > 0
        ? { segredoHeader: values.segredoHeader.trim() }
        : {}),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      if (error instanceof ApiProblemError) {
        for (const item of error.errors) {
          if (item.field in values) {
            setError(item.field as keyof CanalNotificacaoFormValues, { message: item.message });
          }
        }
        setServerError(error.detail);
      } else {
        setServerError('Não foi possível salvar o canal externo.');
      }
    }
  };

  const filiais = filiaisQuery.data?.data ?? [];

  return (
    <Modal
      open={open}
      title={editingCanal ? 'Editar Canal Externo' : 'Novo Canal Externo'}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
        {serverError && <Alert variant="error" message={serverError} />}

        <div>
          <label htmlFor="canal-filial" className="mb-1 block text-xs font-medium text-slate-700">
            Filial *
          </label>
          {globalAdmin ? (
            <select
              id="canal-filial"
              {...register('filialId')}
              disabled={Boolean(editingCanal)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100"
            >
              <option value="">Selecione uma filial</option>
              {filiais.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="canal-filial"
              type="text"
              readOnly
              value={user?.filialId ?? ''}
              className="w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-700"
            />
          )}
          {errors.filialId && (
            <p className="mt-1 text-xs text-red-600">{errors.filialId.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="canal-tipo" className="mb-1 block text-xs font-medium text-slate-700">
              Tipo de Canal *
            </label>
            <select
              id="canal-tipo"
              {...register('tipo')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="WEBHOOK">WEBHOOK</option>
              <option value="EMAIL_EXTRA">EMAIL_EXTRA</option>
            </select>
            {errors.tipo && <p className="mt-1 text-xs text-red-600">{errors.tipo.message}</p>}
          </div>

          <div>
            <label htmlFor="canal-nome" className="mb-1 block text-xs font-medium text-slate-700">
              Nome do Canal *
            </label>
            <input
              id="canal-nome"
              type="text"
              {...register('nome')}
              placeholder="Ex: Webhook Teams Manutenção"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            {errors.nome && <p className="mt-1 text-xs text-red-600">{errors.nome.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="canal-destino" className="mb-1 block text-xs font-medium text-slate-700">
            {tipoAtual === 'WEBHOOK' ? 'URL do Webhook *' : 'E-mail de Destino *'}
          </label>
          <input
            id="canal-destino"
            type="text"
            {...register('destino')}
            placeholder={
              tipoAtual === 'WEBHOOK'
                ? 'https://hooks.empresa.com.br/calibracao'
                : 'qualidade@fabrica.com.br'
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
          {errors.destino && (
            <p className="mt-1 text-xs text-red-600">{errors.destino.message}</p>
          )}
        </div>

        {tipoAtual === 'WEBHOOK' && (
          <div>
            <label
              htmlFor="canal-segredo"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Segredo de Assinatura / Header (opcional)
            </label>
            <input
              id="canal-segredo"
              type="password"
              autoComplete="new-password"
              {...register('segredoHeader')}
              placeholder={
                editingCanal?.possuiSegredo
                  ? 'Deixe em branco para preservar o segredo atual'
                  : 'Opcional (será armazenado mascarado)'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            {errors.segredoHeader && (
              <p className="mt-1 text-xs text-red-600">{errors.segredoHeader.message}</p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="canal-eventos" className="mb-1 block text-xs font-medium text-slate-700">
            Eventos Habilitados
          </label>
          <input
            id="canal-eventos"
            type="text"
            {...register('eventosHabilitados')}
            placeholder="ALL ou lista separada por vírgula"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
          <p className="mt-1 text-xs text-slate-500">
            Use <code>ALL</code> para receber todos os eventos ou informe códigos separados por
            vírgula.
          </p>
          {errors.eventosHabilitados && (
            <p className="mt-1 text-xs text-red-600">{errors.eventosHabilitados.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={submitting}>
            {editingCanal ? 'Salvar Alterações' : 'Cadastrar Canal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
