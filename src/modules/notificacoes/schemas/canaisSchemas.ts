import { z } from 'zod';

// Regras de validação derivadas de specs/004-integracoes-notificacoes/data-model.md §2
// CanalNotificacao.filialId, CanalNotificacao.tipo, CanalNotificacao.nome, CanalNotificacao.destino

const emailValidator = z.string().email('Informe um endereço de e-mail válido.');

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const canalNotificacaoSchema = z
  .object({
    filialId: z.string().trim().min(1, 'Filial é obrigatória.'),
    tipo: z.enum(['WEBHOOK', 'EMAIL_EXTRA'], {
      message: 'Tipo deve ser WEBHOOK ou EMAIL_EXTRA.',
    }),
    nome: z
      .string()
      .trim()
      .min(2, 'Nome deve ter pelo menos 2 caracteres.')
      .max(120, 'Nome deve ter no máximo 120 caracteres.'),
    destino: z
      .string()
      .trim()
      .min(1, 'Destino é obrigatório.')
      .max(500, 'Destino deve ter no máximo 500 caracteres.'),
    segredoHeader: z
      .string()
      .trim()
      .max(255, 'Segredo deve ter no máximo 255 caracteres.')
      .optional()
      .or(z.literal('')),
    eventosHabilitados: z
      .string()
      .trim()
      .max(300, 'Eventos habilitados deve ter no máximo 300 caracteres.')
      .optional()
      .or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === 'WEBHOOK' && !isValidHttpUrl(data.destino)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['destino'],
        message: 'Para WEBHOOK, informe uma URL HTTP/HTTPS válida (ex: https://...).',
      });
    }
    if (data.tipo === 'EMAIL_EXTRA' && !emailValidator.safeParse(data.destino).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['destino'],
        message: 'Para EMAIL_EXTRA, informe um endereço de e-mail válido.',
      });
    }
  });

export type CanalNotificacaoFormValues = z.infer<typeof canalNotificacaoSchema>;
