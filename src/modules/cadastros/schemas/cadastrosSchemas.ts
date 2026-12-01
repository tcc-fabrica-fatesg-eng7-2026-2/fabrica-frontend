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

const optionalEmail = z
  .string()
  .trim()
  .max(180, 'E-mail deve ter no máximo 180 caracteres.')
  .refine((v) => v.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
    message: 'Informe um e-mail válido.',
  })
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

export const filialSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(150, 'O nome deve ter no máximo 150 caracteres.'),
  cnpj: z
    .string()
    .trim()
    .min(14, 'Informe um CNPJ válido (14 a 18 caracteres).')
    .max(18, 'O CNPJ deve ter no máximo 18 caracteres.'),
  endereco: optionalTrimmed(255, 'O endereço'),
});

export const departamentoSchema = z.object({
  filialId: z.string().trim().min(1, 'Selecione a filial.'),
  nome: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(120, 'O nome deve ter no máximo 120 caracteres.'),
  codigo: optionalTrimmed(30, 'O código'),
  descricao: optionalTrimmed(500, 'A descrição'),
});

export const terceirizadaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(180, 'O nome deve ter no máximo 180 caracteres.'),
  cnpj: z
    .string()
    .trim()
    .min(14, 'Informe um CNPJ válido (14 a 18 caracteres).')
    .max(18, 'O CNPJ deve ter no máximo 18 caracteres.'),
  emailContato: optionalEmail,
  telefoneContato: optionalTrimmed(30, 'O telefone'),
  codigoExterno: optionalTrimmed(64, 'O código externo'),
});

export const instrumentoSchema = z
  .object({
    filialId: z.string().trim().min(1, 'Selecione a filial.'),
    departamentoId: z.string().trim().min(1, 'Selecione o departamento.'),
    terceirizadaPadraoId: optionalTrimmed(64, 'A terceirizada'),
    tag: z
      .string()
      .trim()
      .min(2, 'A TAG deve ter pelo menos 2 caracteres.')
      .max(60, 'A TAG deve ter no máximo 60 caracteres.'),
    tagAnterior: optionalTrimmed(60, 'A etiqueta anterior'),
    corEtiqueta: optionalTrimmed(30, 'A cor da etiqueta'),
    nome: z
      .string()
      .trim()
      .min(2, 'O nome deve ter pelo menos 2 caracteres.')
      .max(180, 'O nome deve ter no máximo 180 caracteres.'),
    localizacao: z
      .string()
      .trim()
      .min(2, 'A localização deve ter pelo menos 2 caracteres.')
      .max(180, 'A localização deve ter no máximo 180 caracteres.'),
    equipamentoAssociado: optionalTrimmed(180, 'O equipamento associado'),
    descricao: optionalTrimmed(1000, 'A descrição'),
    rangeInicial: optionalNumber,
    rangeFinal: optionalNumber,
    faixaUsoInicial: optionalNumber,
    faixaUsoFinal: optionalNumber,
    unidadeMedida: z
      .string()
      .trim()
      .min(1, 'Informe a unidade de medida.')
      .max(30, 'A unidade deve ter no máximo 30 caracteres.'),
    classificacao: z.enum(['PCC', 'PPRO', 'NORMA', 'CONTROLE']),
    equipamentoCritico: z.boolean(),
    frequencia: z.enum(['SEMESTRAL', 'ANUAL', 'PERSONALIZADA']),
    periodicidadeDias: optionalNumber,
    numeroSap: optionalTrimmed(60, 'O número SAP'),
    numeroPlano: optionalTrimmed(60, 'O número do plano'),
    agendamentoAutomatico: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (
      data.rangeInicial !== null &&
      data.rangeFinal !== null &&
      data.rangeInicial >= data.rangeFinal
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rangeFinal'],
        message: 'Range final deve ser maior que o range inicial.',
      });
    }
    if (
      data.faixaUsoInicial !== null &&
      data.faixaUsoFinal !== null &&
      data.faixaUsoInicial >= data.faixaUsoFinal
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['faixaUsoFinal'],
        message: 'Faixa de uso final deve ser maior que a inicial.',
      });
    }
    if (data.frequencia === 'PERSONALIZADA') {
      if (
        data.periodicidadeDias === null ||
        !Number.isInteger(data.periodicidadeDias) ||
        data.periodicidadeDias < 1 ||
        data.periodicidadeDias > 3650
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['periodicidadeDias'],
          message: 'Informe uma periodicidade inteira entre 1 e 3650 dias.',
        });
      }
    }
  });

export type FilialFormValues = z.input<typeof filialSchema>;
export type DepartamentoFormValues = z.input<typeof departamentoSchema>;
export type TerceirizadaFormValues = z.input<typeof terceirizadaSchema>;
export type InstrumentoFormValues = z.input<typeof instrumentoSchema>;
