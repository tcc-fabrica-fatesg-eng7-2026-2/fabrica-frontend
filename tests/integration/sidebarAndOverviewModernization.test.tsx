import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { sessionStorageService } from '../../src/modules/iam/storage/sessionStorage';
import { SIDEBAR_PREFERENCE_KEY } from '../../src/shared/layout/sidebarPreference';
import { server } from '../../src/test/msw/server';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US3 (Spec 006) — Sidebar Agrupada/Colapsável e Visão Geral Executiva', () => {
  beforeEach(() => {
    window.localStorage.clear();
    sessionStorageService.setTokens({
      accessToken: 'access-admin',
      refreshToken: 'refresh-admin',
      tokenType: 'Bearer',
      expiresInSeconds: 3600,
    });
  });

  it('organiza a barra lateral em grupos tematicos e permite recolher/expandir com persistencia', async () => {
    const user = userEvent.setup();
    renderApp({ initialEntries: ['/'] });

    const nav = await screen.findByRole('navigation', { name: /navegação principal/i });
    expect(within(nav).getByText(/operação metrológica/i)).toBeInTheDocument();
    expect(within(nav).getByText(/cadastros & infraestrutura/i)).toBeInTheDocument();
    expect(within(nav).getByText(/governança & conta/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /logotipo fábrica calibração/i })).toBeInTheDocument();

    const collapseBtn = screen.getByRole('button', { name: /recolher menu lateral/i });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(collapseBtn);

    const expandBtn = screen.getByRole('button', { name: /expandir menu lateral/i });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    expect(window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe('true');

    // Links continuam acessiveis pelo nome mesmo no modo recolhido
    expect(within(nav).getByRole('link', { name: /painel de vencimentos/i })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /certificados/i })).toBeInTheDocument();

    await user.click(expandBtn);
    expect(screen.getByRole('button', { name: /recolher menu lateral/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY)).toBe('false');
  });

  it('exibe indicadores operacionais resumidos e atalhos para todos os 8 modulos na Visao Geral', async () => {
    renderApp({ initialEntries: ['/'] });

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();

    const kpiSection = screen.getByTestId('overview-kpis');
    expect(await within(kpiSection).findByText(/vencidos \/ atrasados/i)).toBeInTheDocument();
    expect(within(kpiSection).getByText(/a calibrar/i)).toBeInTheDocument();
    expect(within(kpiSection).getByText(/agendamentos pendentes/i)).toBeInTheDocument();
    expect(within(kpiSection).getByText(/certificados p\/ validação/i)).toBeInTheDocument();

    // Verifica que os valores vindos do MSW foram carregados (1 atrasado, 1 a calibrar, 1 pendente, 2 certificados)
    expect(await within(kpiSection).findByTestId('kpi-atrasados')).toHaveTextContent('1');
    expect(within(kpiSection).getByTestId('kpi-calibrar')).toHaveTextContent('1');
    expect(within(kpiSection).getByTestId('kpi-agendamentos')).toHaveTextContent('1');
    expect(within(kpiSection).getByTestId('kpi-certificados')).toHaveTextContent('2');

    // Grade completa de atalhos na secao de modulos
    const modulesSection = screen.getByRole('region', { name: /módulos da plataforma/i });
    expect(within(modulesSection).getByRole('link', { name: /painel de vencimentos/i })).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /agendamentos/i })).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /certificados/i })).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /filiais e equipamentos/i })).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /integrações/i })).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /notificações/i })).toBeInTheDocument();
    expect(
      within(modulesSection).getByRole('link', { name: /gestão de instrumentadores/i })
    ).toBeInTheDocument();
    expect(within(modulesSection).getByRole('link', { name: /meu perfil/i })).toBeInTheDocument();
  });

  it('mantem a Visao Geral funcional com fallback gracioso quando um indicador falha', async () => {
    server.use(
      http.get('http://localhost:8080/api/v1/certificados', () => {
        return HttpResponse.json(
          { title: 'Erro temporario', status: 503, detail: 'Servico indisponivel' },
          { status: 503, headers: { 'Content-Type': 'application/problem+json' } }
        );
      })
    );

    renderApp({ initialEntries: ['/'] });

    expect(await screen.findByRole('heading', { name: /visão geral/i })).toBeInTheDocument();
    const kpiCerts = await screen.findByTestId('kpi-certificados');
    expect(kpiCerts).toHaveTextContent('—');
  });
});
