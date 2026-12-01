import { describe, expect, it } from 'vitest';
import {
  departamentoSchema,
  filialSchema,
  instrumentoSchema,
  terceirizadaSchema,
} from '../../src/modules/cadastros/schemas/cadastrosSchemas';

describe('cadastrosSchemas (Zod)', () => {
  it('valida filial, departamento e terceirizada com trim e normalizacao de nulos', () => {
    const f = filialSchema.safeParse({
      nome: '  Filial Goiânia  ',
      cnpj: ' 12.345.678/0001-99 ',
      endereco: '  ',
    });
    expect(f.success).toBe(true);
    if (f.success) {
      expect(f.data.nome).toBe('Filial Goiânia');
      expect(f.data.endereco).toBeNull();
    }

    const d = departamentoSchema.safeParse({
      filialId: 'filial-neropolis',
      nome: 'Qualidade',
      codigo: '',
      descricao: '',
    });
    expect(d.success).toBe(true);

    const t = terceirizadaSchema.safeParse({
      nome: 'Lab Metrologia',
      cnpj: '11.222.333/0001-81',
      emailContato: 'invalido',
      telefoneContato: '',
      codigoExterno: '',
    });
    expect(t.success).toBe(false);
  });

  it('valida intervalos numericos e periodicidadeDias obrigatoria quando PERSONALIZADA', () => {
    const base = {
      filialId: 'filial-neropolis',
      departamentoId: 'dept-envase-01',
      terceirizadaPadraoId: '',
      tag: 'PT-01',
      tagAnterior: '',
      corEtiqueta: 'AZUL',
      nome: 'Manômetro',
      localizacao: 'Linha 1',
      equipamentoAssociado: '',
      descricao: '',
      rangeInicial: '0',
      rangeFinal: '100',
      faixaUsoInicial: '10',
      faixaUsoFinal: '80',
      unidadeMedida: 'bar',
      classificacao: 'PCC' as const,
      equipamentoCritico: true,
      frequencia: 'SEMESTRAL' as const,
      periodicidadeDias: '',
      numeroSap: '',
      numeroPlano: '',
      agendamentoAutomatico: true,
    };

    expect(instrumentoSchema.safeParse(base).success).toBe(true);

    // rangeInicial >= rangeFinal -> invalido
    expect(
      instrumentoSchema.safeParse({ ...base, rangeInicial: '100', rangeFinal: '50' }).success
    ).toBe(false);

    // faixaUsoInicial >= faixaUsoFinal -> invalido
    expect(
      instrumentoSchema.safeParse({ ...base, faixaUsoInicial: '80', faixaUsoFinal: '80' }).success
    ).toBe(false);

    // PERSONALIZADA sem periodicidadeDias -> invalido
    expect(
      instrumentoSchema.safeParse({ ...base, frequencia: 'PERSONALIZADA', periodicidadeDias: '' })
        .success
    ).toBe(false);

    // PERSONALIZADA com periodicidadeDias valida -> valido
    expect(
      instrumentoSchema.safeParse({ ...base, frequencia: 'PERSONALIZADA', periodicidadeDias: '90' })
        .success
    ).toBe(true);
  });
});
