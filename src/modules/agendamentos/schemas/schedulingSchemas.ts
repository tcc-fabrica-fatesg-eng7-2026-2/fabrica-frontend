import { z } from 'zod';

const optionalTrimmed = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} deve ter no máximo ${max} caracteres.`)
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional()
    .transform((v) => (v === undefined ? null : v));

const optionalNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined) return null;
    if (typeof val === 'number') return Number.isNaN(val) ? null : val;
    const trimmed = val.trim().replace(',', '.');
    if (trimmed.length === 0) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : Number.NaN;
  })
  .refine((val) => val === null || !Number.isNaN(val), {
    message: 'Informe um valor numérico válido.',
  });

export const cronogramaSchema = z.object({
  dataUltimaCalibracao: optionalTrimmed(10, 'Data da última calibração'),
  dataProximaCalibracao: optionalTrimmed(10, 'Data da próxima calibração'),
  ultimoNumeroCertificado: optionalTrimmed(80, 'Último número de certificado'),
});

export const createAgendamentoSchema = z.object({
  instrumentoId: z.string().trim().min(1, 'Selecione um instrumento.'),
  terceirizadaId: optionalTrimmed(64, 'Terceirizada'),
  dataPrevista: z.string().trim().min(10, 'Informe a data prevista (YYYY-MM-DD).'),
  enviarImediatamente: z.boolean().default(false),
  observacao: optionalTrimmed(1000, 'Observação'),
});

export const aprovarAgendamentoSchema = z.object({
  terceirizadaId: optionalTrimmed(64, 'Terceirizada'),
  dataPrevista: optionalTrimmed(10, 'Data prevista'),
  observacao: optionalTrimmed(1000, 'Observação'),
});

export const cancelarAgendamentoSchema = z.object({
  motivo: z
    .string()
    .trim()
    .min(3, 'Informe um motivo com pelo menos 3 caracteres.')
    .max(500, 'O motivo deve ter no máximo 500 caracteres.'),
});

export const validarCertificadoSchema = z.object({
  statusValidacao: z.enum(['APROVADO', 'REPROVADO']),
  erroMaximoEncontrado: optionalNumber,
  pontoMaiorErro: optionalTrimmed(80, 'Ponto de maior erro'),
  erro: optionalNumber,
  erroMaximoAceitavel: optionalNumber,
  unidadeMedida: optionalTrimmed(30, 'Unidade de medida'),
  requerCorrecao: z.boolean().default(false),
  reagendarCorretiva: z.boolean().default(false),
  observacao: optionalTrimmed(1000, 'Observação'),
});

export type CronogramaFormValues = z.input<typeof cronogramaSchema>;
export type CreateAgendamentoFormValues = z.input<typeof createAgendamentoSchema>;
export type AprovarAgendamentoFormValues = z.input<typeof aprovarAgendamentoSchema>;
export type CancelarAgendamentoFormValues = z.input<typeof cancelarAgendamentoSchema>;
export type ValidarCertificadoFormValues = z.input<typeof validarCertificadoSchema>;
