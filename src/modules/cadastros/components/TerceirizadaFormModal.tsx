import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { terceirizadaSchema, type TerceirizadaFormValues } from '../schemas/cadastrosSchemas';
import type {
  CreateTerceirizadaRequest,
  Terceirizada,
  UpdateTerceirizadaRequest,
} from '../types/cadastros.types';

export interface TerceirizadaFormModalProps {
  open: boolean;
  initialData?: Terceirizada | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTerceirizadaRequest) => Promise<void>;
  onUpdate: (id: string, payload: UpdateTerceirizadaRequest) => Promise<void>;
}

export function TerceirizadaFormModal({
  open,
  initialData,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: TerceirizadaFormModalProps) {
  const isEdit = Boolean(initialData);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TerceirizadaFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(terceirizadaSchema as any),
    defaultValues: {
      nome: '',
      cnpj: '',
      emailContato: '',
      telefoneContato: '',
      codigoExterno: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset({
      nome: initialData?.nome ?? '',
      cnpj: initialData?.cnpj ?? '',
      emailContato: initialData?.emailContato ?? '',
      telefoneContato: initialData?.telefoneContato ?? '',
      codigoExterno: initialData?.codigoExterno ?? '',
    });
  }, [open, initialData, reset]);

  const onSubmit = async (values: TerceirizadaFormValues) => {
    setServerError(null);
    try {
      const parsed = terceirizadaSchema.parse(values);
      if (isEdit && initialData) {
        await onUpdate(initialData.id, parsed);
      } else {
        await onCreate(parsed);
      }
      onClose();
    } catch (err) {
      const problem = normalizeUnknownError(err);
      for (const item of problem.errors) {
        if (
          item.field === 'nome' ||
          item.field === 'cnpj' ||
          item.field === 'emailContato' ||
          item.field === 'telefoneContato' ||
          item.field === 'codigoExterno'
        ) {
          setError(item.field, { message: item.message });
        }
      }
      setServerError(problem);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Editar Empresa Terceirizada' : 'Nova Empresa Terceirizada'}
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
        <Input label="CNPJ" required error={errors.cnpj?.message} {...register('cnpj')} />
        <Input
          label="E-mail de contato"
          type="email"
          error={errors.emailContato?.message}
          {...register('emailContato')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Telefone"
            error={errors.telefoneContato?.message}
            {...register('telefoneContato')}
          />
          <Input
            label="Código Externo"
            error={errors.codigoExterno?.message}
            {...register('codigoExterno')}
          />
        </div>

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
