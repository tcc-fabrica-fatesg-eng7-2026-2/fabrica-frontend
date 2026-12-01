import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US3 (Spec 005) — Suíte de Regressão Ponta a Ponta (Specs 001 → 004)', () => {
  it('percorre jornada completa: Login -> Cadastros -> Painel -> Agendamentos -> Certificados -> Integracoes -> Notificacoes -> Logout', async () => {
    const user = userEvent.setup();

    renderApp({ initialEntries: ['/'] });

    // 1. Spec 001 — Redireciona para /login e autentica como admin
    expect(await screen.findByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/login/i), 'admin');
    await user.type(screen.getByLabelText(/^senha/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /^entrar$/i }));

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: /navegação principal/i });

    // 2. Spec 002 — Cadastros e Instrumentos AN-NR-MAN-1001
    await user.click(within(nav).getByRole('link', { name: /filiais e equipamentos/i }));
    expect(await screen.findByText('TT-ENV-001')).toBeInTheDocument();

    // 3. Spec 003 — Painel de Vencimentos + Monitoramento
    await user.click(within(nav).getByRole('link', { name: /painel de vencimentos/i }));
    expect(await screen.findByRole('heading', { name: /painel de vencimentos/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /executar monitoramento/i }));
    expect(await screen.findByText(/instrumentos analisados/i)).toBeInTheDocument();

    // 4. Spec 003 — Agendamentos
    await user.click(within(nav).getByRole('link', { name: /agendamentos/i }));
    expect(await within(await screen.findByRole('table')).findByText('PENDENTE_APROVACAO')).toBeInTheDocument();

    // 5. Spec 003 — Certificados
    await user.click(within(nav).getByRole('link', { name: /certificados/i }));
    expect(await screen.findByText('CERT-2026-09994')).toBeInTheDocument();

    // 6. Spec 004 — Integrações Terceirizadas
    await user.click(within(nav).getByRole('link', { name: /integrações/i }));
    expect(await within(await screen.findByRole('table')).findByText('PT-ENV-001')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /sincronizar certificados agora/i }));
    expect(await screen.findByText(/resumo da última sincronização/i)).toBeInTheDocument();

    // 7. Spec 004 — Notificações e Canais Externos com segredo mascarado
    await user.click(within(nav).getByRole('link', { name: /notificações/i }));
    expect(await within(await screen.findByRole('table')).findByText('CALIBRACAO_VENCIDA')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /canais externos/i }));
    expect(await within(await screen.findByRole('table')).findByText('Webhook Teams Manutenção')).toBeInTheDocument();
    expect(screen.queryByText('segredo-inicial-nao-vazar')).not.toBeInTheDocument();

    // 8. Spec 001 — Encerramento seguro da sessão
    await user.click(screen.getByRole('button', { name: /sair/i }));
    expect(await screen.findByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();
  });
});
