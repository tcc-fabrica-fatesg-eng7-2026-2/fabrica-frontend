import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import {
  validarCertificadoSchema,
  type ValidarCertificadoFormValues,
} from '../schemas/schedulingSchemas';
import type { Certificado, ValidarCertificadoRequest } from '../types/scheduling.types';

export interface ValidarCertificadoModalProps {
  certificado: Certificado | null;
  isSubmitting: boolean;
  onClose: () => void;
  onValidate: (id: string, payload: ValidarCertificadoRequest) => Promise<void>;
}

export function ValidarCertificadoModal({
  certificado,
  isSubmitting,
  onClose,
  onValidate,
}: ValidarCertificadoModalProps) {
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ValidarCertificadoFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(validarCertificadoSchema as any),
    defaultValues: {
      statusValidacao: 'APROVADO',
      erroMaximoEncontrado: '',
      pontoMaiorErro: '',
      erro: '',
      erroMaximoAceitavel: '',
      unidadeMedida: '',
      requerCorrecao: false,
      reagendarCorretiva: false,
      observacao: '',
    },
  });

  const decision = watch('statusValidacao');

  useEffect(() => {
    if (!certificado) return;
    setServerError(null);
    reset({
      statusValidacao: 'APROVADO',
      erroMaximoEncontrado: '',
      pontoMaiorErro: '',
      erro: '',
      erroMaximoAceitavel: '',
      unidadeMedida: certificado.unidadeMedida ?? '',
      requerCorrecao: false,
      reagendarCorretiva: false,
      observacao: '',
    });
  }, [certificado, reset]);

  if (!certificado) return null;

  const onSubmit = async (values: ValidarCertificadoFormValues) => {
    setServerError(null);
    try {
      const parsed = validarCertificadoSchema.parse(values);
      await onValidate(certificado.id, {
        ...parsed,
        reagendarCorretiva:
          parsed.statusValidacao === 'REPROVADO' ? parsed.reagendarCorretiva : false,
      });
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={Boolean(certificado)}
      title={`Validação Metrológica: ${certificado.numeroCertificado}`}
      subtitle="Atenção: o parecer registrado é imutável para fins de auditoria metrológica."
      onClose={onClose}
      maxWidthClass="max-w-xl"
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
          label="Parecer Técnico"
          required
          error={errors.statusValidacao?.message}
          options={[
            { value: 'APROVADO', label: 'APROVADO (avança próxima calibração)' },
            { value: 'REPROVADO', label: 'REPROVADO (mantém pendência)' },
          ]}
          {...register('statusValidacao')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Erro Máximo Encontrado"
            type="number"
            step="any"
            error={errors.erroMaximoEncontrado?.message}
            {...register('erroMaximoEncontrado')}
          />
          <Input
            label="Erro Máximo Aceitável"
            type="number"
            step="any"
            error={errors.erroMaximoAceitavel?.message}
            {...register('erroMaximoAceitavel')}
          />
          <Input
            label="Ponto de Maior Erro"
            error={errors.pontoMaiorErro?.message}
            {...register('pontoMaiorErro')}
          />
          <Input
            label="Erro Medido"
            type="number"
            step="any"
            error={errors.erro?.message}
            {...register('erro')}
          />
          <Input
            label="Unidade de Medida"
            error={errors.unidadeMedida?.message}
            {...register('unidadeMedida')}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="rounded border-slate-300" {...register('requerCorrecao')} />
            Instrumento requer ajuste / correção
          </label>

          {decision === 'REPROVADO' && (
            <label className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
              <input
                type="checkbox"
                className="rounded border-amber-400"
                {...register('reagendarCorretiva')}
              />
              Reagendar corretiva automaticamente (abre novo agendamento PENDENTE_APROVACAO)
            </label>
          )}
        </div>

        <Input
          label="Observação Técnica"
          error={errors.observacao?.message}
          {...register('observacao')}
        />

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant={decision === 'REPROVADO' ? 'danger' : 'primary'}
            loading={isSubmitting}
          >
            Registrar Parecer
          </Button>
        </div>
      </form>
    </Modal>
  );
}
