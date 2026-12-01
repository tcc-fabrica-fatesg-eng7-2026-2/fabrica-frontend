import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US1 (Spec 004) — Monitoramento de Integrações Terceirizadas e Sincronização', () => {
  it('lista status de integracoes, dispara sincronizacao manual com alerta de erro e navega para logs filtrados por falha', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/integracoes'] });

    const table = await screen.findByRole('table');
    expect(await within(table).findByText('PT-ENV-001')).toBeInTheDocument();
    expect(within(table).getByText('TT-CAL-014')).toBeInTheDocument();
    expect(within(table).getByText(/MTK-CAL-8810/)).toBeInTheDocument();

    // Filtrar status por FALHA_ENVIO
    await user.selectOptions(screen.getByLabelText(/status da integração/i), 'FALHA_ENVIO');
    await waitFor(() => {
      expect(within(screen.getByRole('table')).queryByText('PT-ENV-001')).not.toBeInTheDocument();
    });
    expect(within(screen.getByRole('table')).getByText('TT-CAL-014')).toBeInTheDocument();

    // Limpar filtros e sincronizar sob demanda
    await user.click(screen.getByRole('button', { name: /limpar filtros/i }));
    expect(await within(screen.getByRole('table')).findByText('PT-ENV-001')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /sincronizar certificados agora/i }));

    expect(await screen.findByText(/resumo da última sincronização/i)).toBeInTheDocument();
    expect(await within(screen.getByRole('table')).findByText('CERT-2026-10001')).toBeInTheDocument();

    // Alerta de erro externo oferece atalho direto para logs com falha
    await user.click(screen.getByRole('button', { name: /ver logs com falha/i }));

    const logsTable = await screen.findByRole('table');
    expect(await within(logsTable).findByText('POLLING_ERROR')).toBeInTheDocument();
    expect(within(logsTable).getByText('BOOKING_FAILED')).toBeInTheDocument();
    expect(within(logsTable).queryByText('BOOKING_SENT')).not.toBeInTheDocument();
  });
});
