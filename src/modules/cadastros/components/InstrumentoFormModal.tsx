import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { isGlobalAdmin, type Instrumentador } from '../../iam/types/iam.types';
import { useDepartamentosList } from '../hooks/useDepartamentos';
import { instrumentoSchema, type InstrumentoFormValues } from '../schemas/cadastrosSchemas';
import type {
  CreateInstrumentoRequest,
  Filial,
  Instrumento,
  Terceirizada,
  UpdateInstrumentoRequest,
} from '../types/cadastros.types';

export interface InstrumentoFormModalProps {
  open: boolean;
  currentUser: Instrumentador;
  filiais: Filial[];
  terceirizadas: Terceirizada[];
  initialData?: Instrumento | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateInstrumentoRequest) => Promise<void>;
  onUpdate: (id: string, payload: UpdateInstrumentoRequest) => Promise<void>;
}

export function InstrumentoFormModal({
  open,
  currentUser,
  filiais,
  terceirizadas,
  initialData,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: InstrumentoFormModalProps) {
  const isEdit = Boolean(initialData);
  const isGlobal = isGlobalAdmin(currentUser);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<InstrumentoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(instrumentoSchema as any),
    defaultValues: {
      filialId: isGlobal ? '' : currentUser.filialId,
      departamentoId: '',
      terceirizadaPadraoId: '',
      tag: '',
      tagAnterior: '',
      corEtiqueta: '',
      nome: '',
      localizacao: '',
      equipamentoAssociado: '',
      descricao: '',
      rangeInicial: '',
      rangeFinal: '',
      faixaUsoInicial: '',
      faixaUsoFinal: '',
      unidadeMedida: '',
      classificacao: 'CONTROLE',
      equipamentoCritico: false,
      frequencia: 'ANUAL',
      periodicidadeDias: '',
      numeroSap: '',
      numeroPlano: '',
      agendamentoAutomatico: true,
    },
  });

  const selectedFilialId = watch('filialId');
  const selectedFrequencia = watch('frequencia');

  const deptsQuery = useDepartamentosList(
    { filialId: selectedFilialId || undefined, ativo: true, size: 100 },
    open && Boolean(selectedFilialId)
  );
  const departamentos = deptsQuery.data?.data ?? [];

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (initialData) {
      reset({
        filialId: initialData.filialId,
        departamentoId: initialData.departamentoId,
        terceirizadaPadraoId: initialData.terceirizadaPadraoId ?? '',
        tag: initialData.tag,
        tagAnterior: initialData.tagAnterior ?? '',
        corEtiqueta: initialData.corEtiqueta ?? '',
        nome: initialData.nome,
        localizacao: initialData.localizacao,
        equipamentoAssociado: initialData.equipamentoAssociado ?? '',
        descricao: initialData.descricao ?? '',
        rangeInicial: initialData.rangeInicial ?? '',
        rangeFinal: initialData.rangeFinal ?? '',
        faixaUsoInicial: initialData.faixaUsoInicial ?? '',
        faixaUsoFinal: initialData.faixaUsoFinal ?? '',
        unidadeMedida: initialData.unidadeMedida,
        classificacao: initialData.classificacao,
        equipamentoCritico: initialData.equipamentoCritico,
        frequencia: initialData.frequencia,
        periodicidadeDias:
          initialData.frequencia === 'PERSONALIZADA' ? initialData.periodicidadeDias : '',
        numeroSap: initialData.numeroSap ?? '',
        numeroPlano: initialData.numeroPlano ?? '',
        agendamentoAutomatico: initialData.agendamentoAutomatico,
      });
    } else {
      reset({
        filialId: isGlobal ? '' : currentUser.filialId,
        departamentoId: '',
        terceirizadaPadraoId: '',
        tag: '',
        tagAnterior: '',
        corEtiqueta: '',
        nome: '',
        localizacao: '',
        equipamentoAssociado: '',
        descricao: '',
        rangeInicial: '',
        rangeFinal: '',
        faixaUsoInicial: '',
        faixaUsoFinal: '',
        unidadeMedida: '',
        classificacao: 'CONTROLE',
        equipamentoCritico: false,
        frequencia: 'ANUAL',
        periodicidadeDias: '',
        numeroSap: '',
        numeroPlano: '',
        agendamentoAutomatico: true,
      });
    }
  }, [open, initialData, isGlobal, currentUser.filialId, reset]);

  const onSubmit = async (values: InstrumentoFormValues) => {
    setServerError(null);
    try {
      const parsed = instrumentoSchema.parse(values);
      const effectiveFilialId = isGlobal ? parsed.filialId : currentUser.filialId;
      const periodicidade =
        parsed.frequencia === 'PERSONALIZADA' ? parsed.periodicidadeDias : null;

      if (isEdit && initialData) {
        const updatePayload: UpdateInstrumentoRequest = {
          departamentoId: parsed.departamentoId,
          terceirizadaPadraoId: parsed.terceirizadaPadraoId,
          tag: parsed.tag,
          tagAnterior: parsed.tagAnterior,
          corEtiqueta: parsed.corEtiqueta,
          nome: parsed.nome,
          localizacao: parsed.localizacao,
          equipamentoAssociado: parsed.equipamentoAssociado,
          descricao: parsed.descricao,
          rangeInicial: parsed.rangeInicial,
          rangeFinal: parsed.rangeFinal,
          faixaUsoInicial: parsed.faixaUsoInicial,
          faixaUsoFinal: parsed.faixaUsoFinal,
          unidadeMedida: parsed.unidadeMedida,
          classificacao: parsed.classificacao,
          equipamentoCritico: parsed.equipamentoCritico,
          frequencia: parsed.frequencia,
          periodicidadeDias: periodicidade,
          numeroSap: parsed.numeroSap,
          numeroPlano: parsed.numeroPlano,
          agendamentoAutomatico: parsed.agendamentoAutomatico,
        };
        await onUpdate(initialData.id, updatePayload);
      } else {
        const createPayload: CreateInstrumentoRequest = {
          filialId: effectiveFilialId,
          departamentoId: parsed.departamentoId,
          terceirizadaPadraoId: parsed.terceirizadaPadraoId,
          tag: parsed.tag,
          tagAnterior: parsed.tagAnterior,
          corEtiqueta: parsed.corEtiqueta,
          nome: parsed.nome,
          localizacao: parsed.localizacao,
          equipamentoAssociado: parsed.equipamentoAssociado,
          descricao: parsed.descricao,
          rangeInicial: parsed.rangeInicial,
          rangeFinal: parsed.rangeFinal,
          faixaUsoInicial: parsed.faixaUsoInicial,
          faixaUsoFinal: parsed.faixaUsoFinal,
          unidadeMedida: parsed.unidadeMedida,
          classificacao: parsed.classificacao,
          equipamentoCritico: parsed.equipamentoCritico,
          frequencia: parsed.frequencia,
          periodicidadeDias: periodicidade,
          numeroSap: parsed.numeroSap,
          numeroPlano: parsed.numeroPlano,
          agendamentoAutomatico: parsed.agendamentoAutomatico,
        };
        await onCreate(createPayload);
      }
      onClose();
    } catch (err) {
      const problem = normalizeUnknownError(err);
      for (const item of problem.errors) {
        setError(item.field as FieldPath<InstrumentoFormValues>, {
          type: 'server',
          message: item.message,
        });
      }
      setServerError(problem);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Editar Instrumento' : 'Novo Instrumento (AN-NR-MAN-1001)'}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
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
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Filial"
            required
            disabled={isEdit || !isGlobal}
            error={errors.filialId?.message}
            options={[
              { value: '', label: 'Selecione uma filial...' },
              ...filiais.map((f) => ({ value: f.id, label: f.nome })),
            ]}
            {...register('filialId', {
              onChange: () => {
                setValue('departamentoId', '');
              },
            })}
          />

          <Select
            label="Departamento"
            required
            disabled={!selectedFilialId}
            error={errors.departamentoId?.message}
            options={[
              { value: '', label: 'Selecione um departamento...' },
              ...departamentos.map((d) => ({ value: d.id, label: d.nome })),
            ]}
            {...register('departamentoId')}
          />

          <Input label="TAG" placeholder="Ex.: TT-ENV-001" required error={errors.tag?.message} {...register('tag')} />
          <Input label="Nome do instrumento" required error={errors.nome?.message} {...register('nome')} />

          <Input label="Localização" required error={errors.localizacao?.message} {...register('localizacao')} />
          <Input label="Unidade de medida" placeholder="Ex.: °C, bar, kg" required error={errors.unidadeMedida?.message} {...register('unidadeMedida')} />

          <Input label="TAG Anterior" error={errors.tagAnterior?.message} {...register('tagAnterior')} />
          <Input label="Cor da Etiqueta" error={errors.corEtiqueta?.message} {...register('corEtiqueta')} />

          <Input label="Equipamento Associado" error={errors.equipamentoAssociado?.message} {...register('equipamentoAssociado')} />
          <Select
            label="Terceirizada Padrão"
            error={errors.terceirizadaPadraoId?.message}
            options={[
              { value: '', label: 'Nenhuma / definir no agendamento' },
              ...terceirizadas.map((t) => ({ value: t.id, label: t.nome })),
            ]}
            {...register('terceirizadaPadraoId')}
          />

          <Input label="Range Inicial" type="number" step="any" error={errors.rangeInicial?.message} {...register('rangeInicial')} />
          <Input label="Range Final" type="number" step="any" error={errors.rangeFinal?.message} {...register('rangeFinal')} />

          <Input label="Faixa de Uso Inicial" type="number" step="any" error={errors.faixaUsoInicial?.message} {...register('faixaUsoInicial')} />
          <Input label="Faixa de Uso Final" type="number" step="any" error={errors.faixaUsoFinal?.message} {...register('faixaUsoFinal')} />

          <Select
            label="Classificação"
            required
            error={errors.classificacao?.message}
            options={[
              { value: 'PCC', label: 'PCC' },
              { value: 'PPRO', label: 'PPRO' },
              { value: 'NORMA', label: 'NORMA' },
              { value: 'CONTROLE', label: 'CONTROLE' },
            ]}
            {...register('classificacao')}
          />

          <Select
            label="Frequência"
            required
            error={errors.frequencia?.message}
            options={[
              { value: 'SEMESTRAL', label: 'Semestral (180 dias)' },
              { value: 'ANUAL', label: 'Anual (365 dias)' },
              { value: 'PERSONALIZADA', label: 'Personalizada' },
            ]}
            {...register('frequencia')}
          />

          {selectedFrequencia === 'PERSONALIZADA' && (
            <Input
              label="Periodicidade (dias)"
              type="number"
              required
              error={errors.periodicidadeDias?.message}
              {...register('periodicidadeDias')}
            />
          )}

          <Input label="Nº SAP" error={errors.numeroSap?.message} {...register('numeroSap')} />
          <Input label="Nº Plano" error={errors.numeroPlano?.message} {...register('numeroPlano')} />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="rounded border-slate-300" {...register('equipamentoCritico')} />
            Equipamento crítico
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="rounded border-slate-300" {...register('agendamentoAutomatico')} />
            Agendamento automático
          </label>
        </div>

        <Input label="Descrição / Observações" error={errors.descricao?.message} {...register('descricao')} />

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
