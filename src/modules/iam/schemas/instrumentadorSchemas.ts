import { z } from 'zod';
import { GLOBAL_FILIAL_ID } from '../types/iam.types';

const roleEnum = z.enum(['ADMINISTRADOR', 'INSTRUMENTADOR'], {
  errorMap: () => ({ message: 'Selecione um perfil válido.' }),
});

const optionalTelefone = z
  .string()
  .trim()
  .max(30, 'O telefone deve ter no máximo 30 caracteres.')
  .transform((val) => (val.length === 0 ? null : val))
  .nullable()
  .optional()
  .transform((val) => (val === undefined ? null : val));

const baseFields = {
  nome: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(150, 'O nome deve ter no máximo 150 caracteres.'),
  matricula: z
    .string()
    .trim()
    .min(2, 'A matrícula deve ter pelo menos 2 caracteres.')
    .max(40, 'A matrícula deve ter no máximo 40 caracteres.'),
  email: z
    .string()
    .trim()
    .email('Informe um endereço de e-mail válido.')
    .max(180, 'O e-mail deve ter no máximo 180 caracteres.'),
  telefone: optionalTelefone,
  role: roleEnum,
  filialId: z
    .string()
    .trim()
    .min(1, 'Informe a filial de atuação.')
    .max(64, 'A filial deve ter no máximo 64 caracteres.'),
};

export const createInstrumentadorSchema = z
  .object({
    ...baseFields,
    login: z
      .string()
      .trim()
      .min(3, 'O login deve ter pelo menos 3 caracteres.')
      .max(80, 'O login deve ter no máximo 80 caracteres.'),
    senha: z
      .string()
      .min(6, 'A senha deve ter pelo menos 6 caracteres.')
      .max(100, 'A senha deve ter no máximo 100 caracteres.'),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'INSTRUMENTADOR' && data.filialId === GLOBAL_FILIAL_ID) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['filialId'],
        message: 'Apenas administradores podem possuir escopo global (-1).',
      });
    }
  });

export const updateInstrumentadorSchema = z
  .object({
    ...baseFields,
    senha: z
      .string()
      .max(100, 'A senha deve ter no máximo 100 caracteres.')
      .refine((val) => val.length === 0 || val.length >= 6, {
        message: 'Quando informada, a nova senha deve ter pelo menos 6 caracteres.',
      })
      .optional(),
    ativo: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'INSTRUMENTADOR' && data.filialId === GLOBAL_FILIAL_ID) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['filialId'],
        message: 'Apenas administradores podem possuir escopo global (-1).',
      });
    }
  });

export type CreateInstrumentadorFormInput = z.input<typeof createInstrumentadorSchema>;
export type CreateInstrumentadorFormOutput = z.output<typeof createInstrumentadorSchema>;
export type UpdateInstrumentadorFormInput = z.input<typeof updateInstrumentadorSchema>;
export type UpdateInstrumentadorFormOutput = z.output<typeof updateInstrumentadorSchema>;
