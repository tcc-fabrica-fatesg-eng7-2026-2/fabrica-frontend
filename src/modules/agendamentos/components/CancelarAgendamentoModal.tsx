import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import {
  cancelarAgendamentoSchema,
  type CancelarAgendamentoFormValues,
} from '../schemas/schedulingSchemas';
import type { Agendamento } from '../types/scheduling.types';

export interface CancelarAgendamentoModalProps {
  agendamento: Agendamento | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCancelAgendamento: (id: string, motivo: string) => Promise<void>;
}

export function CancelarAgendamentoModal({
  agendamento,
  isSubmitting,
  onClose,
  onCancelAgendamento,
}: CancelarAgendamentoModalProps) {
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CancelarAgendamentoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(cancelarAgendamentoSchema as any),
    defaultValues: { motivo: '' },
  });

  useEffect(() => {
    if (!agendamento) return;
    setServerError(null);
    reset({ motivo: '' });
  }, [agendamento, reset]);

  if (!agendamento) return null;

  const onSubmit = async (values: CancelarAgendamentoFormValues) => {
    setServerError(null);
    try {
      const parsed = cancelarAgendamentoSchema.parse(values);
      await onCancelAgendamento(agendamento.id, parsed.motivo);
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={Boolean(agendamento)}
      title={`Cancelar Agendamento: ${agendamento.instrumentoTag ?? agendamento.id}`}
      subtitle="O cancelamento será registrado para auditoria e propagado à integração externa."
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
        <Input
          label="Motivo do cancelamento"
          placeholder="Descreva o motivo (mínimo 3 caracteres)"
          required
          error={errors.motivo?.message}
          {...register('motivo')}
        />

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Voltar
          </Button>
          <Button type="submit" variant="danger" loading={isSubmitting}>
            Confirmar Cancelamento
          </Button>
        </div>
      </form>
    </Modal>
  );
}
