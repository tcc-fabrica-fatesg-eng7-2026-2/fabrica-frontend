import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import {
  createInstrumentadorSchema,
  updateInstrumentadorSchema,
  type CreateInstrumentadorFormInput,
  type UpdateInstrumentadorFormInput,
} from '../schemas/instrumentadorSchemas';
import {
  isGlobalAdmin,
  type CreateInstrumentadorRequest,
  type Instrumentador,
  type UpdateInstrumentadorRequest,
} from '../types/iam.types';

export interface InstrumentadorFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  currentUser: Instrumentador;
  initialData?: Instrumentador | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateInstrumentadorRequest) => Promise<void>;
  onUpdate: (id: string, payload: UpdateInstrumentadorRequest) => Promise<void>;
}

interface UnifiedFormValues {
  nome: string;
  matricula: string;
  email: string;
  telefone: string;
  login: string;
  senha: string;
  role: 'ADMINISTRADOR' | 'INSTRUMENTADOR';
  filialId: string;
  ativo: boolean;
}

const KNOWN_FIELDS = new Set<keyof UnifiedFormValues>([
  'nome',
  'matricula',
  'email',
  'telefone',
  'login',
  'senha',
  'role',
  'filialId',
  'ativo',
]);

export function InstrumentadorFormModal({
  open,
  mode,
  currentUser,
  initialData,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: InstrumentadorFormModalProps) {
  const isEdit = mode === 'edit';
  const isGlobal = isGlobalAdmin(currentUser);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const schema = isEdit ? updateInstrumentadorSchema : createInstrumentadorSchema;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UnifiedFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    defaultValues: {
      nome: '',
      matricula: '',
      email: '',
      telefone: '',
      login: '',
      senha: '',
      role: 'INSTRUMENTADOR',
      filialId: isGlobal ? '' : currentUser.filialId,
      ativo: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (isEdit && initialData) {
      reset({
        nome: initialData.nome,
        matricula: initialData.matricula,
        email: initialData.email,
        telefone: initialData.telefone ?? '',
        login: initialData.login,
        senha: '',
        role: initialData.role,
        filialId: isGlobal ? initialData.filialId : currentUser.filialId,
        ativo: initialData.ativo,
      });
    } else {
      reset({
        nome: '',
        matricula: '',
        email: '',
        telefone: '',
        login: '',
        senha: '',
        role: 'INSTRUMENTADOR',
        filialId: isGlobal ? '' : currentUser.filialId,
        ativo: true,
      });
    }
  }, [open, isEdit, initialData, isGlobal, currentUser.filialId, reset]);

  const handleFormSubmit = async (values: UnifiedFormValues) => {
    setServerError(null);
    try {
      if (isEdit && initialData) {
        const parsed = updateInstrumentadorSchema.parse(values as UpdateInstrumentadorFormInput);
        const payload: UpdateInstrumentadorRequest = {
          nome: parsed.nome,
          matricula: parsed.matricula,
          email: parsed.email,
          telefone: parsed.telefone,
          role: parsed.role,
          filialId: isGlobal ? parsed.filialId : currentUser.filialId,
          ativo: parsed.ativo,
          ...(parsed.senha && parsed.senha.length > 0 ? { senha: parsed.senha } : {}),
        };
        await onUpdate(initialData.id, payload);
      } else {
        const parsed = createInstrumentadorSchema.parse(values as CreateInstrumentadorFormInput);
        const payload: CreateInstrumentadorRequest = {
          nome: parsed.nome,
          matricula: parsed.matricula,
          email: parsed.email,
          telefone: parsed.telefone,
          login: parsed.login,
          senha: parsed.senha,
          role: parsed.role,
          filialId: isGlobal ? parsed.filialId : currentUser.filialId,
        };
        await onCreate(payload);
      }
      onClose();
    } catch (err) {
      const problem = normalizeUnknownError(err);
      if (problem.errors.length > 0) {
        for (const item of problem.errors) {
          if (KNOWN_FIELDS.has(item.field as keyof UnifiedFormValues)) {
            setError(item.field as FieldPath<UnifiedFormValues>, {
              type: 'server',
              message: item.message,
            });
          }
        }
      }
      setServerError(problem);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Editar Instrumentador' : 'Novo Instrumentador'}
      subtitle={
        isEdit
          ? 'Atualize os dados cadastrais. Deixe a senha em branco para mantê-la inalterada.'
          : 'Preencha os dados para cadastrar um novo usuário no módulo de identidade.'
      }
      onClose={onClose}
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

      <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Nome completo"
              placeholder="Ex.: Carlos Eduardo Silva"
              required
              error={errors.nome?.message}
              {...register('nome')}
            />
          </div>

          <Input
            label="Matrícula"
            placeholder="Ex.: INST-0042"
            required
            error={errors.matricula?.message}
            {...register('matricula')}
          />

          <Input
            label="Telefone"
            placeholder="Ex.: (62) 99999-1234"
            error={errors.telefone?.message}
            {...register('telefone')}
          />

          <div className="sm:col-span-2">
            <Input
              label="E-mail"
              type="email"
              placeholder="nome@fabrica.com.br"
              required
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <Input
            label="Login"
            placeholder="Ex.: carlos.silva"
            required={!isEdit}
            readOnly={isEdit}
            helperText={isEdit ? 'O login não pode ser alterado após o cadastro.' : undefined}
            error={errors.login?.message}
            {...register('login')}
          />

          <Input
            label={isEdit ? 'Nova senha (opcional)' : 'Senha'}
            type="password"
            placeholder={isEdit ? 'Deixe vazio para manter' : 'Mínimo 6 caracteres'}
            required={!isEdit}
            error={errors.senha?.message}
            {...register('senha')}
          />

          <Select
            label="Perfil"
            required
            error={errors.role?.message}
            options={[
              { value: 'INSTRUMENTADOR', label: 'Instrumentador' },
              { value: 'ADMINISTRADOR', label: 'Administrador' },
            ]}
            {...register('role')}
          />

          <Input
            label="Filial"
            placeholder={isGlobal ? 'Ex.: filial-neropolis ou -1' : currentUser.filialId}
            required
            readOnly={!isGlobal}
            helperText={
              isGlobal
                ? 'Use -1 apenas para Administrador com acesso global.'
                : 'Restrito à sua filial de atuação.'
            }
            error={errors.filialId?.message}
            {...register('filialId')}
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? 'Salvar alterações' : 'Salvar cadastro'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
