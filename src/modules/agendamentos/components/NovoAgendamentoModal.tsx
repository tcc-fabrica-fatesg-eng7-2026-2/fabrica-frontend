import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import type { Instrumento, Terceirizada } from '../../cadastros/types/cadastros.types';
import {
  createAgendamentoSchema,
  type CreateAgendamentoFormValues,
} from '../schemas/schedulingSchemas';
import type { CreateAgendamentoRequest } from '../types/scheduling.types';

export interface NovoAgendamentoModalProps {
  open: boolean;
  instrumentos: Instrumento[];
  terceirizadas: Terceirizada[];
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateAgendamentoRequest) => Promise<void>;
}

export function NovoAgendamentoModal({
  open,
  instrumentos,
  terceirizadas,
  isSubmitting,
  onClose,
  onCreate,
}: NovoAgendamentoModalProps) {
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAgendamentoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createAgendamentoSchema as any),
    defaultValues: {
      instrumentoId: '',
      terceirizadaId: '',
      dataPrevista: '',
      enviarImediatamente: false,
      observacao: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset({
      instrumentoId: '',
      terceirizadaId: '',
      dataPrevista: '',
      enviarImediatamente: false,
      observacao: '',
    });
  }, [open, reset]);

  const onSubmit = async (values: CreateAgendamentoFormValues) => {
    setServerError(null);
    try {
      const parsed = createAgendamentoSchema.parse(values);
      await onCreate(parsed);
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={open}
      title="Novo Agendamento Manual"
      subtitle="Abra uma solicitação avulsa de calibração para um instrumento ativo."
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      {serverError && (
        <div className="mb-4">
          <Alert
            variant="error"
            title={serverError.title}
            message={serverError.detail}
            correlationId={serverError.correlationId}
          />
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Select
          label="Instrumento"
          required
          error={errors.instrumentoId?.message}
          options={[
            { value: '', label: 'Selecione um instrumento...' },
            ...instrumentos.map((i) => ({ value: i.id, label: `${i.tag} — ${i.nome}` })),
          ]}
          {...register('instrumentoId')}
        />

        <Select
          label="Empresa Terceirizada"
          error={errors.terceirizadaId?.message}
          options={[
            { value: '', label: 'Usar terceirizada padrão do instrumento' },
            ...terceirizadas.map((t) => ({ value: t.id, label: t.nome })),
          ]}
          {...register('terceirizadaId')}
        />

        <Input
          label="Data Prevista"
          type="date"
          required
          error={errors.dataPrevista?.message}
          {...register('dataPrevista')}
        />

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="rounded border-slate-300" {...register('enviarImediatamente')} />
          Enviar imediatamente para a empresa terceirizada
        </label>

        <Input
          label="Observação"
          error={errors.observacao?.message}
          {...register('observacao')}
        />

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Criar Agendamento
          </Button>
        </div>
      </form>
    </Modal>
  );
}
