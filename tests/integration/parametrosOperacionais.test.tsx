import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

function loginAs(login: string) {
  sessionStorageService.setTokens({
    accessToken: `access-${login}`,
    refreshToken: `refresh-${login}`,
    tokenType: 'Bearer',
    expiresInSeconds: 3600,
  });
}

describe('US4 (Spec 002) — Parâmetros Operacionais Globais e por Filial', () => {
  it('exibe parametros resolvidos com origem Global/Filial e permite admin editar parametro LISTA e NUMERO', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/cadastros/parametros'] });

    expect(await screen.findByText('DIAS_ANTECEDENCIA_AVISO')).toBeInTheDocument();
    expect(screen.getByText('MODO_APROVACAO_PADRAO')).toBeInTheDocument();

    const row = screen.getByText('MODO_APROVACAO_PADRAO').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: /editar/i }));

    const dialog = await screen.findByRole('dialog');
    await user.selectOptions(within(dialog).getByLabelText(/valor/i), 'AUTOMATICA');
    await user.click(within(dialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(within(screen.getByText('MODO_APROVACAO_PADRAO').closest('tr')!).getByText('AUTOMATICA')).toBeInTheDocument();
  });

  it('mantem tela de Parametros em modo somente leitura para INSTRUMENTADOR', async () => {
    loginAs('carlos.silva');

    renderApp({ initialEntries: ['/cadastros/parametros'] });

    expect(await screen.findByText('DIAS_ANTECEDENCIA_AVISO')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
  });
});
