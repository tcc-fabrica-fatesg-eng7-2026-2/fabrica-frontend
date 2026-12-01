import { z } from 'zod';

export const loginSchema = z.object({
  login: z
    .string()
    .trim()
    .min(3, 'Informe pelo menos 3 caracteres no login.')
    .max(80, 'O login deve ter no máximo 80 caracteres.'),
  senha: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .max(100, 'A senha deve ter no máximo 100 caracteres.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
