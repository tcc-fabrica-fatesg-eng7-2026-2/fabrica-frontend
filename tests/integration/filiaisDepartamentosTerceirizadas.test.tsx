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

describe('US1 (Spec 002) — Filiais, Departamentos e Terceirizadas', () => {
  it('permite admin global criar filial e exibe conflito 409 ao tentar inativar filial com dependencia ativa', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/cadastros/filiais'] });

    expect(await screen.findByText('Unidade Nerópolis')).toBeInTheDocument();
    expect(screen.getByText('Unidade Anápolis')).toBeInTheDocument();

    // Tentar inativar Neropolis (tem departamento/instrumento ativo) -> 409
    const neropolisRow = screen.getByText('Unidade Nerópolis').closest('tr')!;
    await user.click(within(neropolisRow).getByRole('button', { name: /inativar/i }));
    const confirm = await screen.findByRole('dialog');
    await user.click(within(confirm).getByRole('button', { name: /confirmar inativação/i }));

    expect(await screen.findByText(/departamentos ou instrumentos ativos/i)).toBeInTheDocument();

    // Criar nova filial
    await user.click(screen.getByRole('button', { name: /nova filial/i }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/nome/i), 'Unidade Goiânia');
    await user.type(within(dialog).getByLabelText(/cnpj/i), '33.444.555/0001-66');
    await user.type(within(dialog).getByLabelText(/endereço/i), 'Av. Perimetral Norte, 100');
    await user.click(within(dialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Unidade Goiânia')).toBeInTheDocument();
  });

  it('restringe escrita em Filiais para admin local e oculta acoes administrativas para INSTRUMENTADOR', async () => {
    loginAs('carlos.silva');
    renderApp({ initialEntries: ['/cadastros/filiais'] });

    expect(await screen.findByText('Unidade Nerópolis')).toBeInTheDocument();
    expect(screen.queryByText('Unidade Anápolis')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /nova filial/i })).not.toBeInTheDocument();
  });

  it('permite admin cadastrar departamento e empresa terceirizada', async () => {
    const user = userEvent.setup();
    loginAs('admin');

    renderApp({ initialEntries: ['/cadastros/departamentos'] });
    expect(await screen.findByText('Linha de Envase 01')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /novo departamento/i }));
    const deptDialog = await screen.findByRole('dialog');
    await user.selectOptions(within(deptDialog).getByLabelText(/filial/i), 'filial-neropolis');
    await user.type(within(deptDialog).getByLabelText(/nome/i), 'Controle de Qualidade');
    await user.type(within(deptDialog).getByLabelText(/código/i), 'CQ-01');
    await user.click(within(deptDialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Controle de Qualidade')).toBeInTheDocument();

    // Navegar para aba Terceirizadas
    await user.click(screen.getByRole('link', { name: /terceirizadas/i }));
    expect(await screen.findByText('Metrika Calibrações Ltda')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /nova terceirizada/i }));
    const tercDialog = await screen.findByRole('dialog');
    await user.type(within(tercDialog).getByLabelText(/nome/i), 'CalibraTech S/A');
    await user.type(within(tercDialog).getByLabelText(/cnpj/i), '44.555.666/0001-77');
    await user.type(within(tercDialog).getByLabelText(/e-mail/i), 'contato@calibratec.com.br');
    await user.click(within(tercDialog).getByRole('button', { name: /salvar/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('CalibraTech S/A')).toBeInTheDocument();
  });
});
