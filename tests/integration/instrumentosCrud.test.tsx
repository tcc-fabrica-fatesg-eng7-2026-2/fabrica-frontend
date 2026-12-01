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

describe('US2 (Spec 002) — Gestão de Instrumentos AN-NR-MAN-1001', () => {
  it('filtra instrumentos por classificacao, exibe detalhes e permite admin cadastrar e inativar', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/cadastros/instrumentos'] });

    expect(await screen.findByText('TT-ENV-001')).toBeInTheDocument();
    expect(screen.getByText('PI-UTL-010')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/classificação/i), 'PCC');
    await waitFor(() => {
      expect(screen.getByText('TT-ENV-001')).toBeInTheDocument();
      expect(screen.queryByText('PI-UTL-010')).not.toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/classificação/i), '');
    await screen.findByText('PI-UTL-010');

    // Novo instrumento
    await user.click(screen.getByRole('button', { name: /novo instrumento/i }));
    const dialog = await screen.findByRole('dialog');
    await user.selectOptions(within(dialog).getByLabelText(/^filial/i), 'filial-neropolis');
    await waitFor(() => {
      expect(within(dialog).getByRole('option', { name: /linha de envase 01/i })).toBeInTheDocument();
    });
    await user.selectOptions(within(dialog).getByLabelText(/departamento/i), 'dept-envase-01');
    await user.type(within(dialog).getByLabelText(/^tag\s*\*$/i), 'PT-ENV-099');
    await user.type(within(dialog).getByLabelText(/nome do instrumento/i), 'Transmissor Pressão Tanque');
    await user.type(within(dialog).getByLabelText(/localização/i), 'Tanque Pulmão 02');
    await user.type(within(dialog).getByLabelText(/unidade de medida/i), 'bar');
    await user.type(within(dialog).getByLabelText(/range inicial/i), '0');
    await user.type(within(dialog).getByLabelText(/range final/i), '10');
    await user.click(within(dialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('PT-ENV-099')).toBeInTheDocument();

    // Inativar como admin
    const newRow = screen.getByText('PT-ENV-099').closest('tr')!;
    await user.click(within(newRow).getByRole('button', { name: /inativar/i }));
    const confirm = await screen.findByRole('dialog');
    await user.click(within(confirm).getByRole('button', { name: /confirmar inativação/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(within(screen.getByText('PT-ENV-099').closest('tr')!).getByText('Inativo')).toBeInTheDocument();
  });

  it('permite INSTRUMENTADOR editar na propria filial, mas oculta Inativar e Importar', async () => {
    loginAs('carlos.silva');

    renderApp({ initialEntries: ['/cadastros/instrumentos'] });

    expect(await screen.findByText('TT-ENV-001')).toBeInTheDocument();
    expect(screen.queryByText('PI-UTL-010')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /novo instrumento/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /inativar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /importar planilha/i })).not.toBeInTheDocument();
  });
});
