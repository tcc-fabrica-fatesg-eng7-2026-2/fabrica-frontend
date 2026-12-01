import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US1 (Spec 003) — Painel de Vencimentos, Cronograma e Monitoramento', () => {
  it('exibe indicadores de vencimento, ajusta cronograma base e dispara monitoramento sob demanda', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/painel'] });

    expect(await screen.findByText('TT-ENV-001')).toBeInTheDocument();
    expect(screen.getByText('PI-UTL-010')).toBeInTheDocument();

    // Filtrar por ATRASADO
    await user.selectOptions(screen.getByLabelText(/situação/i), 'ATRASADO');
    await waitFor(() => {
      expect(screen.getByText('TT-ENV-001')).toBeInTheDocument();
      expect(screen.queryByText('PI-UTL-010')).not.toBeInTheDocument();
    });

    // Ajustar cronograma
    const row = screen.getByText('TT-ENV-001').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: /cronograma/i }));
    const dialog = await screen.findByRole('dialog');
    const nextDate = within(dialog).getByLabelText(/próxima calibração/i);
    await user.clear(nextDate);
    await user.type(nextDate, '2027-04-01');
    await user.click(within(dialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Disparar monitoramento
    await user.click(screen.getByRole('button', { name: /executar monitoramento/i }));
    expect(await screen.findByText(/instrumentos analisados/i)).toBeInTheDocument();
  });
});
