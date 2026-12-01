import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import type { Terceirizada } from '../../cadastros/types/cadastros.types';
import {
  aprovarAgendamentoSchema,
  type AprovarAgendamentoFormValues,
} from '../schemas/schedulingSchemas';
import type { Agendamento, AprovarAgendamentoRequest } from '../types/scheduling.types';

export interface AprovarAgendamentoModalProps {
  agendamento: Agendamento | null;
  terceirizadas: Terceirizada[];
  isSubmitting: boolean;
  onClose: () => void;
  onApprove: (id: string, payload: AprovarAgendamentoRequest) => Promise<void>;
}

export function AprovarAgendamentoModal({
  agendamento,
  terceirizadas,
  isSubmitting,
  onClose,
  onApprove,
}: AprovarAgendamentoModalProps) {
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AprovarAgendamentoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(aprovarAgendamentoSchema as any),
    defaultValues: { terceirizadaId: '', dataPrevista: '', observacao: '' },
  });

  useEffect(() => {
    if (!agendamento) return;
    setServerError(null);
    reset({
      terceirizadaId: agendamento.terceirizadaId ?? '',
      dataPrevista: agendamento.dataPrevista,
      observacao: agendamento.observacao ?? '',
    });
  }, [agendamento, reset]);

  if (!agendamento) return null;

  const onSubmit = async (values: AprovarAgendamentoFormValues) => {
    setServerError(null);
    try {
      const parsed = aprovarAgendamentoSchema.parse(values);
      await onApprove(agendamento.id, parsed);
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={Boolean(agendamento)}
      title={`Aprovar Agendamento: ${agendamento.instrumentoTag ?? agendamento.id}`}
      subtitle="A aprovação envia o comando Saga para a empresa terceirizada."
      onClose={onClose}
      maxWidthClass="max-w-md"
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
          label="Empresa Terceirizada"
          error={errors.terceirizadaId?.message}
          options={[
            { value: '', label: 'Manter atual' },
            ...terceirizadas.map((t) => ({ value: t.id, label: t.nome })),
          ]}
          {...register('terceirizadaId')}
        />
        <Input
          label="Data Prevista"
          type="date"
          error={errors.dataPrevista?.message}
          {...register('dataPrevista')}
        />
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
            Confirmar Aprovação
          </Button>
        </div>
      </form>
    </Modal>
  );
}
