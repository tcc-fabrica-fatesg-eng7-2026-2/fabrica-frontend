import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { cronogramaSchema, type CronogramaFormValues } from '../schemas/schedulingSchemas';
import type { PainelVencimentoItem, UpdateCronogramaRequest } from '../types/scheduling.types';

export interface CronogramaModalProps {
  item: PainelVencimentoItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (instrumentoId: string, payload: UpdateCronogramaRequest) => Promise<void>;
}

export function CronogramaModal({
  item,
  isSubmitting,
  onClose,
  onSave,
}: CronogramaModalProps) {
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CronogramaFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(cronogramaSchema as any),
    defaultValues: {
      dataUltimaCalibracao: '',
      dataProximaCalibracao: '',
      ultimoNumeroCertificado: '',
    },
  });

  useEffect(() => {
    if (!item) return;
    setServerError(null);
    reset({
      dataUltimaCalibracao: item.dataUltimaCalibracao ?? '',
      dataProximaCalibracao: item.dataProximaCalibracao ?? '',
      ultimoNumeroCertificado: item.ultimoNumeroCertificado ?? '',
    });
  }, [item, reset]);

  if (!item) return null;

  const onSubmit = async (values: CronogramaFormValues) => {
    setServerError(null);
    try {
      const parsed = cronogramaSchema.parse(values);
      await onSave(item.instrumentoId, parsed);
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={Boolean(item)}
      title={`Ajustar Cronograma: ${item.tag}`}
      subtitle={item.nome}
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
          label="Última Calibração"
          type="date"
          error={errors.dataUltimaCalibracao?.message}
          {...register('dataUltimaCalibracao')}
        />
        <Input
          label="Próxima Calibração"
          type="date"
          error={errors.dataProximaCalibracao?.message}
          {...register('dataProximaCalibracao')}
        />
        <Input
          label="Último Nº Certificado"
          error={errors.ultimoNumeroCertificado?.message}
          {...register('ultimoNumeroCertificado')}
        />

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
