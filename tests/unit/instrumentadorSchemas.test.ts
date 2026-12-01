import { describe, expect, it } from 'vitest';
import {
  createInstrumentadorSchema,
  updateInstrumentadorSchema,
} from '../../src/modules/iam/schemas/instrumentadorSchemas';

describe('instrumentadorSchemas (Zod)', () => {
  it('valida criacao com trim automatico e rejeita filialId -1 para INSTRUMENTADOR', () => {
    const valid = createInstrumentadorSchema.safeParse({
      nome: '  João Mendes  ',
      matricula: ' INST-100 ',
      email: ' joao@fabrica.com.br ',
      telefone: '  ',
      login: ' joao.mendes ',
      senha: 'password123',
      role: 'INSTRUMENTADOR',
      filialId: ' filial-neropolis ',
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.nome).toBe('João Mendes');
      expect(valid.data.login).toBe('joao.mendes');
      expect(valid.data.telefone).toBeNull();
      expect(valid.data.filialId).toBe('filial-neropolis');
    }

    const invalidGlobal = createInstrumentadorSchema.safeParse({
      nome: 'João Mendes',
      matricula: 'INST-101',
      email: 'joao2@fabrica.com.br',
      telefone: '',
      login: 'joao2',
      senha: 'password123',
      role: 'INSTRUMENTADOR',
      filialId: '-1',
    });

    expect(invalidGlobal.success).toBe(false);
  });

  it('permite edicao sem informar nova senha e valida quando senha e preenchida', () => {
    const withoutPassword = updateInstrumentadorSchema.safeParse({
      nome: 'Carlos Eduardo',
      matricula: 'INST-0042',
      email: 'carlos@fabrica.com.br',
      telefone: '(62) 99999-0000',
      senha: '',
      role: 'INSTRUMENTADOR',
      filialId: 'filial-neropolis',
      ativo: true,
    });
    expect(withoutPassword.success).toBe(true);

    const shortPassword = updateInstrumentadorSchema.safeParse({
      nome: 'Carlos Eduardo',
      matricula: 'INST-0042',
      email: 'carlos@fabrica.com.br',
      telefone: '',
      senha: '123',
      role: 'INSTRUMENTADOR',
      filialId: 'filial-neropolis',
      ativo: true,
    });
    expect(shortPassword.success).toBe(false);
  });
});
