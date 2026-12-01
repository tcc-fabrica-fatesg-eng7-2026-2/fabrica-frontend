import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../src/test/msw/server';
import { renderApp } from '../../src/test/renderWithProviders';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';

describe('US4 — Estados Operacionais, Erros Padronizados e Zero Vazamento', () => {
  it('exibe estado vazio com botao Limpar filtros quando busca nao encontra registros', async () => {
    const user = userEvent.setup();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/instrumentadores'] });
    await screen.findByText('Carlos Eduardo Silva');

    await user.type(screen.getByLabelText(/buscar/i), 'inexistente-xyz');
    expect(await screen.findByText(/nenhum instrumentador encontrado/i)).toBeInTheDocument();

    const clearButtons = screen.getAllByRole('button', { name: /limpar filtros/i });
    await user.click(clearButtons[clearButtons.length - 1]!);
    expect(await screen.findByText('Carlos Eduardo Silva')).toBeInTheDocument();
  });

  it('exibe alerta com codigo de correlacao e botao Tentar novamente em falha do servidor', async () => {
    const user = userEvent.setup();
    let failOnce = true;

    server.use(
      http.get('http://localhost:8080/api/v1/instrumentadores', () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json(
            {
              type: 'https://fabrica.local/problems/internal',
              title: 'Serviço indisponível',
              status: 503,
              detail: 'O serviço de identidade está temporariamente indisponível.',
            },
            {
              status: 503,
              headers: {
                'Content-Type': 'application/problem+json',
                'X-Correlation-Id': 'corr-suporte-777',
              },
            }
          );
        }
        return undefined;
      })
    );

    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });

    renderApp({ initialEntries: ['/instrumentadores'] });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/temporariamente indisponível/i);
    expect(alert).toHaveTextContent('corr-suporte-777');

    await user.click(screen.getByRole('button', { name: /tentar novamente/i }));
    expect(await screen.findByText('Carlos Eduardo Silva')).toBeInTheDocument();
  });

  it('nunca expoe senha ou tokens em logs de console durante login com sucesso ou falha (FR-020)', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const user = userEvent.setup();
    renderApp({ initialEntries: ['/login'] });

    await user.type(await screen.findByLabelText(/login/i), 'admin');
    await user.type(screen.getByLabelText(/^senha/i), 'senha-super-secreta');
    await user.click(screen.getByRole('button', { name: /entrar/i }));

    await screen.findByRole('alert');

    const allLogged = [
      ...logSpy.mock.calls,
      ...warnSpy.mock.calls,
      ...errorSpy.mock.calls,
    ]
      .flat()
      .map(String)
      .join(' ');

    expect(allLogged).not.toContain('senha-super-secreta');
    expect(allLogged).not.toContain('access-admin');
    expect(allLogged).not.toContain('refresh-admin');

    await waitFor(() => {
      expect(window.location.search).not.toContain('senha-super-secreta');
    });
  });
});
