import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandLogo } from '../../src/shared/components/BrandLogo';
import { renderApp } from '../../src/test/renderWithProviders';

describe('US1 & US2 (Spec 006) — Identidade Vetorial SVG e Login Split-Screen com Grade Técnica', () => {
  it('disponibiliza favicon.svg valido em public/ e vincula o icone SVG no index.html', () => {
    const faviconPath = path.resolve(process.cwd(), 'public', 'favicon.svg');
    const htmlPath = path.resolve(process.cwd(), 'index.html');

    expect(fs.existsSync(faviconPath)).toBe(true);
    const svgContent = fs.readFileSync(faviconPath, 'utf8');
    expect(svgContent).toContain('<svg');
    expect(svgContent).toContain('viewBox=');

    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    expect(htmlContent).toMatch(/<link[^>]+rel="icon"[^>]+href="\/favicon\.svg"/i);
  });

  it('renderiza BrandLogo nos modos full e mark com SVG acessivel', () => {
    const { rerender } = render(<BrandLogo variant="full" theme="dark" size="md" />);
    expect(screen.getByRole('img', { name: /logotipo fábrica calibração/i })).toBeInTheDocument();
    expect(screen.getByText('Fábrica Calibração')).toBeInTheDocument();

    rerender(<BrandLogo variant="mark" theme="light" size="sm" />);
    expect(screen.getByRole('img', { name: /logotipo fábrica calibração/i })).toBeInTheDocument();
    expect(screen.queryByText('Fábrica Calibração')).not.toBeInTheDocument();
  });

  it('exibe tela de login split-screen com painel institucional a esquerda e fundo de grades tecnicas a direita', async () => {
    renderApp({ initialEntries: ['/login'] });

    expect(await screen.findByRole('heading', { name: /acesso ao sistema/i })).toBeInTheDocument();

    const institutionalPanel = screen.getByTestId('login-institutional-panel');
    expect(institutionalPanel).toBeInTheDocument();
    expect(institutionalPanel).toHaveTextContent(/automação metrológica/i);
    expect(institutionalPanel).toHaveTextContent(/an-nr-man-1001/i);

    const authGridArea = screen.getByTestId('login-grid-panel');
    expect(authGridArea).toHaveClass('bg-login-grid');

    expect(screen.getAllByRole('img', { name: /logotipo fábrica calibração/i }).length).toBeGreaterThan(0);
    expect(await screen.findByText(/plataforma operacional/i)).toBeInTheDocument();
  });

  it('documenta tecnologias, metodologia SDD e todos os 4 integrantes do TCC no README.md raiz', () => {
    const readmePath = path.resolve(process.cwd(), 'README.md');
    expect(fs.existsSync(readmePath)).toBe(true);

    const readme = fs.readFileSync(readmePath, 'utf8');
    expect(readme).toContain('Spec-Driven Development (SDD)');
    expect(readme).toContain('GitHub Spec Kit');
    expect(readme).toContain('Daniel Douglas Melo Gomes Neto');
    expect(readme).toContain('José Carlos Vaz Felipe');
    expect(readme).toContain('Lucas Alves dos Reis');
    expect(readme).toContain('Pedro Henrique Pereira Medeiros Spíndola');
  });
});
