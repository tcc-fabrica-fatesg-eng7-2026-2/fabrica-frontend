import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { filialSchema, type FilialFormValues } from '../schemas/cadastrosSchemas';
import type { CreateFilialRequest, Filial, UpdateFilialRequest } from '../types/cadastros.types';

export interface FilialFormModalProps {
  open: boolean;
  initialData?: Filial | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateFilialRequest) => Promise<void>;
  onUpdate: (id: string, payload: UpdateFilialRequest) => Promise<void>;
}

export function FilialFormModal({
  open,
  initialData,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: FilialFormModalProps) {
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FilialFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(filialSchema as any),
    defaultValues: { nome: '', cnpj: '', endereco: '' },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset({
      nome: initialData?.nome ?? '',
      cnpj: initialData?.cnpj ?? '',
      endereco: initialData?.endereco ?? '',
    });
  }, [open, initialData, reset]);

  const onSubmit = async (values: FilialFormValues) => {
    setServerError(null);
    try {
      const parsed = filialSchema.parse(values);
      if (isEdit && initialData) {
        await onUpdate(initialData.id, parsed);
      } else {
        await onCreate(parsed);
      }
      onClose();
    } catch (err) {
      const problem = normalizeUnknownError(err);
      for (const item of problem.errors) {
        if (item.field === 'nome' || item.field === 'cnpj' || item.field === 'endereco') {
          setError(item.field, { message: item.message });
        }
      }
      setServerError(problem);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Editar Filial' : 'Nova Filial'}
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
        <Input label="Nome" required error={errors.nome?.message} {...register('nome')} />
        <Input
          label="CNPJ"
          placeholder="00.000.000/0001-00"
          required
          error={errors.cnpj?.message}
          {...register('cnpj')}
        />
        <Input label="Endereço" error={errors.endereco?.message} {...register('endereco')} />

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
