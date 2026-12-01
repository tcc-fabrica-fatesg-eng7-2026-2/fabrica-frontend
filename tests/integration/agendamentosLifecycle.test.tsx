import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US2 (Spec 003) — Ciclo de Vida de Agendamentos', () => {
  it('cria agendamento manual, aprova pendente, reenvia falha e cancela com motivo obrigatorio', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/agendamentos'] });

    const table = await screen.findByRole('table');
    expect(await within(table).findByText('PENDENTE_APROVACAO')).toBeInTheDocument();
    expect(within(table).getByText('FALHA_INTEGRACAO')).toBeInTheDocument();

    // Aprovar ag-001
    const pendingRow = within(table).getByText('PENDENTE_APROVACAO').closest('tr')!;
    await user.click(within(pendingRow).getByRole('button', { name: /aprovar/i }));
    const approveDialog = await screen.findByRole('dialog');
    await user.click(within(approveDialog).getByRole('button', { name: /confirmar aprovação/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Reenviar ag-002 (FALHA_INTEGRACAO)
    const failRow = within(screen.getByRole('table')).getByText('FALHA_INTEGRACAO').closest('tr')!;
    await user.click(within(failRow).getByRole('button', { name: /reenviar/i }));

    await waitFor(() => {
      expect(within(screen.getByRole('table')).queryByText('FALHA_INTEGRACAO')).not.toBeInTheDocument();
    });

    // Novo agendamento manual para inst-pt-002
    await user.click(screen.getByRole('button', { name: /novo agendamento/i }));
    const newDialog = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(newDialog).getByRole('option', { name: /PI-UTL-010/i })).toBeInTheDocument();
    });
    await user.selectOptions(within(newDialog).getByLabelText(/instrumento/i), 'inst-pt-002');
    await user.type(within(newDialog).getByLabelText(/data prevista/i), '2026-12-22');
    await user.click(within(newDialog).getByRole('button', { name: /criar agendamento/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('PI-UTL-010')).toBeInTheDocument();

    // Cancelar o novo agendamento
    const manualRow = screen.getByText('PI-UTL-010').closest('tr')!;
    await user.click(within(manualRow).getByRole('button', { name: /cancelar/i }));
    const cancelDialog = await screen.findByRole('dialog');
    await user.type(
      within(cancelDialog).getByLabelText(/motivo/i),
      'Parada programada de manutenção'
    );
    await user.click(within(cancelDialog).getByRole('button', { name: /confirmar cancelamento/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(within(screen.getByText('PI-UTL-010').closest('tr')!).getByText('CANCELADO')).toBeInTheDocument();
  });
});
