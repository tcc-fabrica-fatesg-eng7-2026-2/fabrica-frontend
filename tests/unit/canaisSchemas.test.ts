import { describe, expect, it } from 'vitest';
import { canalNotificacaoSchema } from '../../src/modules/notificacoes/schemas/canaisSchemas';

describe('canaisSchemas (Spec 004 — Validação condicional WEBHOOK vs EMAIL_EXTRA)', () => {
  it('valida corretamente WEBHOOK com URL https e EMAIL_EXTRA com e-mail valido', () => {
    const webhookRes = canalNotificacaoSchema.safeParse({
      filialId: 'filial-neropolis',
      tipo: 'WEBHOOK',
      nome: 'Webhook Teams Manutenção',
      destino: 'https://hooks.fabrica.com.br/calibracao',
      segredoHeader: 'segredo-super-forte',
      eventosHabilitados: 'ALL',
    });
    expect(webhookRes.success).toBe(true);

    const emailRes = canalNotificacaoSchema.safeParse({
      filialId: 'filial-neropolis',
      tipo: 'EMAIL_EXTRA',
      nome: 'Qualidade Nerópolis',
      destino: 'qualidade@fabrica.com.br',
      segredoHeader: '',
      eventosHabilitados: 'CERTIFICADO_RECEBIDO,CALIBRACAO_VENCIDA',
    });
    expect(emailRes.success).toBe(true);
  });

  it('rejeita URL invalida para WEBHOOK, e-mail invalido para EMAIL_EXTRA e nome curto', () => {
    const badWebhook = canalNotificacaoSchema.safeParse({
      filialId: 'filial-neropolis',
      tipo: 'WEBHOOK',
      nome: 'Hook',
      destino: 'nao-e-url',
    });
    expect(badWebhook.success).toBe(false);
    if (!badWebhook.success) {
      expect(badWebhook.error.issues[0]?.path).toEqual(['destino']);
    }

    const badEmail = canalNotificacaoSchema.safeParse({
      filialId: 'filial-neropolis',
      tipo: 'EMAIL_EXTRA',
      nome: 'E-mail Gerência',
      destino: 'https://hooks.fabrica.com.br/errado',
    });
    expect(badEmail.success).toBe(false);
    if (!badEmail.success) {
      expect(badEmail.error.issues[0]?.path).toEqual(['destino']);
    }

    const shortName = canalNotificacaoSchema.safeParse({
      filialId: 'filial-neropolis',
      tipo: 'EMAIL_EXTRA',
      nome: 'A',
      destino: 'gerencia@fabrica.com.br',
    });
    expect(shortName.success).toBe(false);
  });
});
