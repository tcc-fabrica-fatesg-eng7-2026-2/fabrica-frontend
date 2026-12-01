import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US2 & US3 (Spec 004) — Central de Notificações, Reenvio e Canais Externos', () => {
  it('permite ADMINISTRADOR reenviar notificacao FALHA e gerenciar canais externos mantendo segredo mascarado', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/notificacoes'] });

    const histTable = await screen.findByRole('table');
    expect(await within(histTable).findByText('CALIBRACAO_VENCIDA')).toBeInTheDocument();

    // Apenas linha FALHA exibe botão Reenviar
    const failRow = within(histTable).getByText('CALIBRACAO_VENCIDA').closest('tr')!;
    const sentRow = within(histTable).getByText('AGENDAMENTO_CRIADO').closest('tr')!;
    expect(within(sentRow).queryByRole('button', { name: /reenviar/i })).not.toBeInTheDocument();
    await user.click(within(failRow).getByRole('button', { name: /reenviar/i }));

    await waitFor(() => {
      const updatedFailRow = within(screen.getByRole('table'))
        .getByText('CALIBRACAO_VENCIDA')
        .closest('tr')!;
      expect(within(updatedFailRow).getByText('ENVIADA')).toBeInTheDocument();
    });

    // Trocar para aba Canais Externos
    await user.click(screen.getByRole('tab', { name: /canais externos/i }));
    const canaisTable = await screen.findByRole('table');
    expect(await within(canaisTable).findByText('Webhook Teams Manutenção')).toBeInTheDocument();
    expect(screen.queryByText('segredo-inicial-nao-vazar')).not.toBeInTheDocument();

    // Cadastrar novo canal WEBHOOK com segredo e confirmar mascaramento
    await user.click(screen.getByRole('button', { name: /novo canal/i }));
    const createDialog = await screen.findByRole('dialog');
    await waitFor(() => {
      expect(within(createDialog).getByRole('option', { name: /nerópolis/i })).toBeInTheDocument();
    });
    await user.selectOptions(within(createDialog).getByLabelText(/filial/i), 'filial-neropolis');
    await user.type(within(createDialog).getByLabelText(/nome do canal/i), 'Webhook ERP Planta');
    await user.type(
      within(createDialog).getByLabelText(/url do webhook/i),
      'https://erp.fabrica.com.br/hooks?apiKey=12345'
    );
    await user.type(
      within(createDialog).getByLabelText(/segredo/i),
      'segredo-ultra-confidencial-999'
    );
    await user.click(within(createDialog).getByRole('button', { name: /cadastrar canal/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await within(screen.getByRole('table')).findByText('Webhook ERP Planta')).toBeInTheDocument();
    expect(screen.queryByText('segredo-ultra-confidencial-999')).not.toBeInTheDocument();
    expect(screen.queryByText('apiKey=12345')).not.toBeInTheDocument();

    // Inativar logicamente o canal criado
    const createdRow = within(screen.getByRole('table'))
      .getByText('Webhook ERP Planta')
      .closest('tr')!;
    await user.click(within(createdRow).getByRole('button', { name: /inativar/i }));
    const confirmDialog = await screen.findByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: /confirmar inativação/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    const inactiveRow = within(screen.getByRole('table'))
      .getByText('Webhook ERP Planta')
      .closest('tr')!;
    expect(within(inactiveRow).getByText('Inativo')).toBeInTheDocument();
  });

  it('restringe INSTRUMENTADOR ao modo somente leitura sem botoes de reenvio ou CRUD de canais', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-carlos.silva',
      refreshToken: 'refresh-carlos.silva',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/notificacoes'] });

    const histTable = await screen.findByRole('table');
    expect(await within(histTable).findByText('CALIBRACAO_VENCIDA')).toBeInTheDocument();
    // Não vê botão Reenviar mesmo havendo notificação FALHA
    expect(screen.queryByRole('button', { name: /reenviar/i })).not.toBeInTheDocument();
    // Não vê notificações de outra filial (Anápolis)
    expect(within(histTable).queryByText('CERTIFICADO_RECEBIDO')).not.toBeInTheDocument();

    // Aba Canais Externos em modo somente leitura apenas da própria filial
    await user.click(screen.getByRole('tab', { name: /canais externos/i }));
    const canaisTable = await screen.findByRole('table');
    expect(await within(canaisTable).findByText('Webhook Teams Manutenção')).toBeInTheDocument();
    expect(within(canaisTable).queryByText('Qualidade Anápolis')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /novo canal/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /inativar/i })).not.toBeInTheDocument();
  });
});
