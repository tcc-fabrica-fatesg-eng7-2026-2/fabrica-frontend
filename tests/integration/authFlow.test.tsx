import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../src/test/msw/server';
import { renderApp } from '../../src/test/renderWithProviders';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';

describe('US1 — Acesso Seguro, Sessão Contínua e Encerramento', () => {
  it('redireciona rota protegida para /login, exibe saude operacional e retorna a rota original apos login', async () => {
    const user = userEvent.setup();
    renderApp({ initialEntries: ['/perfil'] });

    expect(await screen.findByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();
    expect(await screen.findByText(/plataforma operacional/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/login/i), 'admin');
    await user.type(screen.getByLabelText(/^senha/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByRole('heading', { name: /meu perfil/i })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByText('ADM-0001')).toBeInTheDocument();
  });

  it('exibe erro claro sem limpar o login quando credenciais sao invalidas ou usuario inativo', async () => {
    const user = userEvent.setup();
    renderApp({ initialEntries: ['/login'] });

    const loginInput = await screen.findByLabelText(/login/i);
    await user.type(loginInput, 'marcos.inativo');
    await user.type(screen.getByLabelText(/^senha/i), 'senha123');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/credenciais inválidas ou usuário inativo/i);
    expect(loginInput).toHaveValue('marcos.inativo');
  });

  it('sinaliza plataforma indisponivel no health check e permite verificar novamente', async () => {
    const user = userEvent.setup();
    let failFirst = true;

    server.use(
      http.get('http://localhost:8080/api/v1/health', () => {
        if (failFirst) {
          failFirst = false;
          return HttpResponse.error();
        }
        return HttpResponse.json({
          status: 'UP',
          service: 'api-gateway',
          timestamp: '2026-12-01T15:00:00Z',
        });
      })
    );

    renderApp({ initialEntries: ['/login'] });

    expect(await screen.findByText(/plataforma indisponível/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /verificar novamente/i }));
    expect(await screen.findByText(/plataforma operacional/i)).toBeInTheDocument();
  });

  it('renova sessao transparentemente ao inicializar com accessToken expirado e refreshToken valido', async () => {
    sessionStorageService.setTokens({
      accessToken: 'expired-access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/'] });

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();
    expect(sessionStorageService.getAccessToken()).toBe('access-admin');
  });

  it('encerra sessao e exibe aviso de sessao expirada quando o refresh falha', async () => {
    sessionStorageService.setTokens({
      accessToken: 'expired-access-admin',
      refreshToken: 'refresh-invalido',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/'] });

    expect(await screen.findByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent(/sessão expirou/i);
    expect(sessionStorageService.hasSession()).toBe(false);
  });

  it('redireciona usuario ja autenticado que acessa /login e permite logout completo', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/login'] });

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /sair/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();
    });
    expect(sessionStorageService.hasSession()).toBe(false);
  });
});
