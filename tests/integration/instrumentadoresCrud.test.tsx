import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../src/test/renderWithProviders';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';

function loginAs(login: string) {
  sessionStorageService.setTokens({
    accessToken: `access-${login}`,
    refreshToken: `refresh-${login}`,
    tokenType: 'Bearer',
    expiresInSeconds: 3600,
  });
}

describe('US3 — Gestão Completa de Instrumentadores', () => {
  it('lista instrumentadores paginados e permite filtrar por busca textual, perfil e status como admin global', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/instrumentadores'] });

    expect(await screen.findByText('Carlos Eduardo Silva')).toBeInTheDocument();
    expect(screen.getByText('Ana Paula Souza')).toBeInTheDocument();
    expect(screen.getByText('Marcos Inativo')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/buscar/i);
    await user.type(searchInput, 'Ana Paula');

    await waitFor(() => {
      expect(screen.getByText('Ana Paula Souza')).toBeInTheDocument();
      expect(screen.queryByText('Carlos Eduardo Silva')).not.toBeInTheDocument();
    });

    await user.clear(searchInput);
    await user.selectOptions(screen.getByLabelText(/status/i), 'false');

    await waitFor(() => {
      expect(screen.getByText('Marcos Inativo')).toBeInTheDocument();
      expect(screen.queryByText('Carlos Eduardo Silva')).not.toBeInTheDocument();
    });
  });

  it('restringe escopo para INSTRUMENTADOR (somente ativos da propria filial, sem acoes administrativas)', async () => {
    loginAs('carlos.silva');

    renderApp({ initialEntries: ['/instrumentadores'] });

    const table = await screen.findByRole('table');
    expect(within(table).getByText('Carlos Eduardo Silva')).toBeInTheDocument();
    expect(within(table).getByText('Fernanda Gestora Local')).toBeInTheDocument();
    expect(within(table).queryByText('Ana Paula Souza')).not.toBeInTheDocument();
    expect(within(table).queryByText('Marcos Inativo')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /novo instrumentador/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^editar$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^inativar$/i })).not.toBeInTheDocument();
  });

  it('trava campo de filial para ADMINISTRADOR local ao cadastrar', async () => {
    const user = userEvent.setup();
    loginAs('admin.local');

    renderApp({ initialEntries: ['/instrumentadores'] });

    expect(await screen.findByText('Carlos Eduardo Silva')).toBeInTheDocument();
    expect(screen.queryByText('Ana Paula Souza')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /novo instrumentador/i }));

    const dialog = await screen.findByRole('dialog');
    const filialInput = within(dialog).getByLabelText(/filial/i);
    expect(filialInput).toHaveValue('filial-neropolis');
    expect(filialInput).toHaveAttribute('readonly');
  });

  it('cadastra novo instrumentador e trata conflito 409 preservando dados digitados', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/instrumentadores'] });
    await screen.findByText('Carlos Eduardo Silva');

    await user.click(screen.getByRole('button', { name: /novo instrumentador/i }));
    const dialog = await screen.findByRole('dialog');

    await user.type(within(dialog).getByLabelText(/nome completo/i), 'Lucas Pereira');
    await user.type(within(dialog).getByLabelText(/matrícula/i), 'INST-0042'); // duplicada
    await user.type(within(dialog).getByLabelText(/e-mail/i), 'lucas.pereira@fabrica.com.br');
    await user.type(within(dialog).getByLabelText(/^login/i), 'lucas.pereira');
    await user.type(within(dialog).getByLabelText(/^senha/i), 'senha123');
    await user.type(within(dialog).getByLabelText(/filial/i), 'filial-neropolis');
    await user.click(within(dialog).getByRole('button', { name: /salvar cadastro/i }));

    expect(await within(dialog).findByText(/esta matrícula já está em uso/i)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/nome completo/i)).toHaveValue('Lucas Pereira');

    const matriculaInput = within(dialog).getByLabelText(/matrícula/i);
    await user.clear(matriculaInput);
    await user.type(matriculaInput, 'INST-0500');
    await user.click(within(dialog).getByRole('button', { name: /salvar cadastro/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Lucas Pereira')).toBeInTheDocument();
  });

  it('edita instrumentador com login readonly e senha opcional, visualiza detalhes e inativa logicamente', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/instrumentadores'] });
    await screen.findByText('Carlos Eduardo Silva');

    // Propria linha do admin deve ter botao Inativar desabilitado
    const table = screen.getByRole('table');
    const adminRow = within(table).getByText('Administrador Global').closest('tr')!;
    expect(within(adminRow).getByRole('button', { name: /inativar/i })).toBeDisabled();

    // Visualizar detalhes
    const carlosRow = screen.getByText('Carlos Eduardo Silva').closest('tr')!;
    await user.click(within(carlosRow).getByRole('button', { name: /detalhes/i }));
    const detailDialog = await screen.findByRole('dialog');
    expect(within(detailDialog).getByText('carlos.silva@fabrica.com.br')).toBeInTheDocument();
    await user.click(within(detailDialog).getByRole('button', { name: /fechar diálogo/i }));

    // Editar sem alterar senha
    await user.click(within(carlosRow).getByRole('button', { name: /editar/i }));
    const editDialog = await screen.findByRole('dialog');
    expect(within(editDialog).getByLabelText(/^login/i)).toHaveAttribute('readonly');
    const nomeInput = within(editDialog).getByLabelText(/nome completo/i);
    await user.clear(nomeInput);
    await user.type(nomeInput, 'Carlos Eduardo Atualizado');
    await user.click(within(editDialog).getByRole('button', { name: /salvar alterações/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Carlos Eduardo Atualizado')).toBeInTheDocument();

    // Inativar logicamente com confirmacao explicita
    const updatedRow = screen.getByText('Carlos Eduardo Atualizado').closest('tr')!;
    await user.click(within(updatedRow).getByRole('button', { name: /inativar/i }));
    const confirmDialog = await screen.findByRole('dialog');
    expect(within(confirmDialog).getByText(/preserva o histórico/i)).toBeInTheDocument();
    await user.click(within(confirmDialog).getByRole('button', { name: /confirmar inativação/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    const finalRow = screen.getByText('Carlos Eduardo Atualizado').closest('tr')!;
    expect(within(finalRow).getByText('Inativo')).toBeInTheDocument();
  });
});
