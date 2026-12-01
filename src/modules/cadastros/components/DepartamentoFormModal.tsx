import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { isGlobalAdmin, type Instrumentador } from '../../iam/types/iam.types';
import { departamentoSchema, type DepartamentoFormValues } from '../schemas/cadastrosSchemas';
import type {
  CreateDepartamentoRequest,
  Departamento,
  Filial,
  UpdateDepartamentoRequest,
} from '../types/cadastros.types';

export interface DepartamentoFormModalProps {
  open: boolean;
  currentUser: Instrumentador;
  filiais: Filial[];
  initialData?: Departamento | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateDepartamentoRequest) => Promise<void>;
  onUpdate: (id: string, payload: UpdateDepartamentoRequest) => Promise<void>;
}

export function DepartamentoFormModal({
  open,
  currentUser,
  filiais,
  initialData,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: DepartamentoFormModalProps) {
  const isEdit = Boolean(initialData);
  const isGlobal = isGlobalAdmin(currentUser);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<DepartamentoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(departamentoSchema as any),
    defaultValues: {
      filialId: isGlobal ? '' : currentUser.filialId,
      nome: '',
      codigo: '',
      descricao: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset({
      filialId: initialData?.filialId ?? (isGlobal ? '' : currentUser.filialId),
      nome: initialData?.nome ?? '',
      codigo: initialData?.codigo ?? '',
      descricao: initialData?.descricao ?? '',
    });
  }, [open, initialData, isGlobal, currentUser.filialId, reset]);

  const onSubmit = async (values: DepartamentoFormValues) => {
    setServerError(null);
    try {
      const parsed = departamentoSchema.parse(values);
      if (isEdit && initialData) {
        await onUpdate(initialData.id, {
          nome: parsed.nome,
          codigo: parsed.codigo,
          descricao: parsed.descricao,
        });
      } else {
        await onCreate({
          filialId: isGlobal ? parsed.filialId : currentUser.filialId,
          nome: parsed.nome,
          codigo: parsed.codigo,
          descricao: parsed.descricao,
        });
      }
      onClose();
    } catch (err) {
      const problem = normalizeUnknownError(err);
      for (const item of problem.errors) {
        if (item.field === 'nome' || item.field === 'codigo' || item.field === 'descricao') {
          setError(item.field, { message: item.message });
        }
      }
      setServerError(problem);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Editar Departamento' : 'Novo Departamento'}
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
          label="Filial"
          required
          disabled={isEdit || !isGlobal}
          error={errors.filialId?.message}
          options={[
            { value: '', label: 'Selecione uma filial...' },
            ...filiais.map((f) => ({ value: f.id, label: f.nome })),
          ]}
          {...register('filialId')}
        />
        <Input label="Nome" required error={errors.nome?.message} {...register('nome')} />
        <Input label="Código" placeholder="Ex.: ENV-01" error={errors.codigo?.message} {...register('codigo')} />
        <Input label="Descrição" error={errors.descricao?.message} {...register('descricao')} />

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
