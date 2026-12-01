import { describe, expect, it } from 'vitest';
import {
  cancelarAgendamentoSchema,
  createAgendamentoSchema,
  cronogramaSchema,
  validarCertificadoSchema,
} from '../../src/modules/agendamentos/schemas/schedulingSchemas';

describe('schedulingSchemas (Zod)', () => {
  it('valida criacao e cancelamento de agendamento com motivo minimo de 3 caracteres', () => {
    expect(
      createAgendamentoSchema.safeParse({
        instrumentoId: 'inst-pt-002',
        terceirizadaId: '',
        dataPrevista: '2026-12-20',
        enviarImediatamente: true,
        observacao: 'Urgente',
      }).success
    ).toBe(true);

    expect(cancelarAgendamentoSchema.safeParse({ motivo: 'ab' }).success).toBe(false);
    expect(
      cancelarAgendamentoSchema.safeParse({ motivo: 'Equipamento em manutenção corretiva' }).success
    ).toBe(true);
  });

  it('valida cronograma e parecer metrologico com normalizacao numerica', () => {
    expect(
      cronogramaSchema.safeParse({
        dataUltimaCalibracao: '2026-11-01',
        dataProximaCalibracao: '2027-05-01',
        ultimoNumeroCertificado: 'CERT-123',
      }).success
    ).toBe(true);

    const parsed = validarCertificadoSchema.safeParse({
      statusValidacao: 'REPROVADO',
      erroMaximoEncontrado: '1.5',
      pontoMaiorErro: '100 °C',
      erro: '1.2',
      erroMaximoAceitavel: '0.5',
      unidadeMedida: '°C',
      requerCorrecao: true,
      reagendarCorretiva: true,
      observacao: 'Fora da tolerância',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.erroMaximoEncontrado).toBe(1.5);
      expect(parsed.data.reagendarCorretiva).toBe(true);
    }
  });
});
