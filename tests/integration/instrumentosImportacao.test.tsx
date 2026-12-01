import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US3 (Spec 002) — Importação em Lote AN-NR-MAN-1001', () => {
  it('permite admin global selecionar filial, enviar planilha .xlsx/.csv e visualizar relatorio com erros por linha', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/cadastros/instrumentos'] });
    await screen.findByText('TT-ENV-001');

    await user.click(screen.getByRole('button', { name: /importar planilha/i }));
    const dialog = await screen.findByRole('dialog');

    await user.selectOptions(within(dialog).getByLabelText(/filial de destino/i), 'filial-neropolis');

    const fileInput = within(dialog).getByLabelText(/arquivo/i) as HTMLInputElement;
    const csvFile = new File(['tag,nome\nPT-01,Manometro'], 'AN-NR-MAN-1001.csv', {
      type: 'text/csv',
    });
    await user.upload(fileInput, csvFile);

    await user.click(within(dialog).getByRole('button', { name: /iniciar importação/i }));

    expect(await within(dialog).findByText(/total lido/i)).toBeInTheDocument();
    expect(within(dialog).getByText('ERR-04')).toBeInTheDocument();
    expect(within(dialog).getByText(/departamento não encontrado na filial/i)).toBeInTheDocument();
  });
});
