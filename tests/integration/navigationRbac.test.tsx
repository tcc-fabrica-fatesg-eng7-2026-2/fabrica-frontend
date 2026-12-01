import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../src/test/renderWithProviders';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';

describe('US2 — Navegação Corporativa Adaptada ao Perfil e Filial', () => {
  it('exibe identidade, perfil Administrador, Acesso Global e todos os modulos ativos no shell', async () => {
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/'] });

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();
    expect(screen.getAllByText('Administrador Global').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Acesso Global').length).toBeGreaterThan(0);
    const nav = screen.getByRole('navigation', { name: /navegação principal/i });
    expect(within(nav).getByRole('link', { name: /integrações/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /notificações/i })).toBeInTheDocument();
  });

  it('exibe Meu Perfil completo em modo leitura sem expor senha', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-carlos.silva',
      refreshToken: 'refresh-carlos.silva',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/'] });

    const nav = await screen.findByRole('navigation', { name: /navegação principal/i });
    await user.click(within(nav).getByRole('link', { name: /meu perfil/i }));

    expect(await screen.findByRole('heading', { name: /meu perfil/i })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByText('INST-0042')).toBeInTheDocument();
    expect(screen.getByText('carlos.silva@fabrica.com.br')).toBeInTheDocument();
    expect(screen.getAllByText('filial-neropolis').length).toBeGreaterThan(0);
    expect(screen.queryByText('senha123')).not.toBeInTheDocument();
  });

  it('bloqueia acesso direto de INSTRUMENTADOR a rota administrativa exibindo Acesso Nao Autorizado', async () => {
    sessionStorageService.setTokens({
      accessToken: 'access-carlos.silva',
      refreshToken: 'refresh-carlos.silva',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/instrumentadores/novo'] });

    expect(await screen.findByRole('heading', { name: /acesso não autorizado/i })).toBeInTheDocument();
  });

  it('exibe pagina amigavel 404 para rota inexistente', async () => {
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/rota-que-nao-existe'] });

    expect(await screen.findByRole('heading', { name: /página não encontrada/i })).toBeInTheDocument();
  });

  it('permite abrir e fechar o menu lateral recolhivel em telas menores', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/'] });

    const menuBtn = await screen.findByRole('button', { name: /abrir menu/i });
    await user.click(menuBtn);
    expect(screen.getByRole('button', { name: /fechar menu/i })).toBeInTheDocument();
  });
});
