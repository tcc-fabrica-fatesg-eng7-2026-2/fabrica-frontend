# Implementation Plan: Modernização Visual, Identidade Vetorial, Login Split-Screen, Navegação Colapsável e Documentação TCC

**Branch**: `feat/006-modernizacao-ui-marca-readme` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/006-modernizacao-ui-marca-readme/spec.md`

## Summary

Elevar o acabamento visual e a identidade do `fabrica-frontend` com uma marca vetorial proprietária (`public/favicon.svg` + `BrandLogo.tsx`), tela de login split-screen (painel institucional escuro à esquerda + cartão limpo sobre fundo de grades técnicas à direita), menu lateral esquerdo agrupado e colapsável com persistência segura e cabeçalho contextual (`AppShell.tsx`), tela inicial `Visão Geral` renovada com indicadores operacionais resumidos (reutilizando os contratos `/api/v1` existentes) e grade completa de atalhos, refinamento coerente dos primitivos UI e páginas auxiliares, e criação de um `README.md` raiz profissional para apresentação do TCC I contendo stack, arquitetura, metodologia SDD, métricas empíricas e os 4 integrantes do grupo.

## Technical Context

**Language/Version**: TypeScript ~5.8.3 (`strict: true`) + React 19.1 + Vite 6.3 + Tailwind CSS v4.1  
**Primary Dependencies**: `react-router-dom`, `@tanstack/react-query`, `react-hook-form`, `zod`, `lucide-react` (sem adição de dependências externas pesadas)  
**Storage**: `window.localStorage` encapsulado com fallback seguro em memória apenas para preferência visual de colapso da sidebar (`fabrica.ui.sidebarCollapsed`)  
**Testing**: Vitest 3.1 + React Testing Library 16.3 + `@testing-library/user-event` + MSW v2 + `node:test` (`tcc:test`)  
**Target Platform**: Navegadores modernos desktop e mobile (SPA Vite + Nginx container)  
**Project Type**: Frontend Web SPA corporativo industrial  
**Performance Goals**: Renderização instantânea de SVGs inline e gradientes CSS nativos de grade (0 requisições adicionais de imagem), sem impacto no bundle ou tempo de carregamento  
**Constraints**: Zero regressões nos 51 testes Vitest + 6 testes CLI existentes; zero alteração em contratos OpenAPI do backend; acessibilidade WCAG AA e navegação por teclado preservadas  
**Scale/Scope**: Identidade vetorial global, `LoginPage`, `AppShell`, `OverviewPage`, primitivos `shared/components/ui/*`, páginas auxiliares (`ProfilePage`, `ForbiddenPage`, `NotFoundPage`), `index.html`, `src/index.css`, `README.md` raiz e documentação empírica `docs/tcc/`

## Constitution Check

*GATE: Evaluated before Phase 0 research and re-checked after Phase 1 design.*

| Princípio | Status | Justificativa / Evidência |
|---|---|---|
| **I. Spec-First Obrigatório (SDD)** | **PASS** | `spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/ui-brand-contracts.yaml`, `quickstart.md` e `tasks.md` produzidos integralmente antes de qualquer alteração de código. |
| **II. Arquitetura Modular & Ponto Único Gateway** | **PASS** | Reutiliza exclusivamente os hooks/APIs de leitura existentes via `api-gateway:8080` (`usePainelVencimentos`, `useAgendamentos`, `useCertificados`, `useHealth`); nenhum componente técnico em `shared/` acopla regra de negócio. |
| **III. Contratos Tipados & RFC 7807** | **PASS** | TypeScript `strict: true` sem `any`; tratamento de falhas e exibição de `X-Correlation-Id` preservados em `LoginPage`, `Alert` e fallback gracioso na `OverviewPage`. |
| **IV. Test-First (TDD)** | **PASS** | Novas suítes unitárias e de integração (`brandAndLoginModernization.test.tsx`, `sidebarAndOverviewModernization.test.tsx`, `sidebarPreference.test.ts`) escritas antes da implementação (Red-Green-Refactor) + todos os quality gates (`typecheck`, `lint`, `test`, `build`, `tcc:test`). |
| **V. Segurança Frontend, RBAC & Multi-Tenant** | **PASS** | Nenhum token armazenado em `localStorage` (somente flag booleana visual da sidebar); indicadores da `OverviewPage` respeitam estritamente `filialId` do usuário autenticado; rotas RBAC inalteradas. |
| **VI. Usabilidade Industrial & Acessibilidade** | **PASS** | Alto contraste sobre fundo de grades sutis, sidebar agrupada e colapsável com `aria-expanded`/`title`/`aria-label`, estados de carregamento/erro/vazio preservados e layout responsivo desktop/mobile. |
| **VII. Rastreabilidade Acadêmica & Tokens (TCC)** | **PASS** | Atualização completa de `docs/tcc/01-diario-de-bordo-sdd.md`, `ADR-004`, `05-comparativo-antes-vs-sdd.md` e sincronização real de tokens via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`. |

**Gate Result**: **7/7 PASS** (pré e pós-design, sem violações).

## Project Structure

### Documentation (this feature)

```text
specs/006-modernizacao-ui-marca-readme/
├── spec.md                              # Especificação funcional (US1–US4, FR-001–FR-011, SC-001–SC-005)
├── checklists/
│   └── requirements.md                  # Checklist de qualidade da especificação (100% PASS)
├── plan.md                              # Este plano de implementação
├── research.md                          # Decisões técnicas e alternativas avaliadas
├── data-model.md                        # Modelos de preferência visual, navegação, marca e resumo executivo
├── quickstart.md                        # Guia de validação offline e visual
├── contracts/
│   └── ui-brand-contracts.yaml          # Contratos de marca SVG, layout split-screen, sidebar, home e README
└── tasks.md                             # Lista ordenada de tarefas TDD (/speckit-tasks)
```

### Source Code (repository root)

```text
public/
└── favicon.svg                          # Novo ícone vetorial SVG do site

index.html                               # Vínculo do favicon SVG e metadados visuais
README.md                                # Nova documentação profissional do projeto para o TCC I

src/
├── index.css                            # Utilitários .bg-login-grid, .bg-brand-grid-dark e refinamentos base
├── shared/
│   ├── components/
│   │   ├── BrandLogo.tsx                # Novo componente vetorial reutilizável (full / mark, dark / light)
│   │   └── ui/
│   │       ├── Alert.tsx                # Refinamento visual de cartões de alerta
│   │       ├── Badge.tsx                # Refinamento visual de badges/pills
│   │       ├── Button.tsx               # Refinamento visual de botões (profundidade e micro-interações)
│   │       ├── EmptyState.tsx           # Refinamento visual de estado vazio
│   │       ├── Input.tsx                # Refinamento visual de inputs
│   │       ├── Modal.tsx                # Refinamento visual de diálogos modais
│   │       ├── Pagination.tsx           # Refinamento visual de paginação
│   │       └── Select.tsx               # Refinamento visual de selects
│   └── layout/
│       ├── sidebarPreference.ts         # Persistência segura de estado colapsado da sidebar
│       └── AppShell.tsx                 # Sidebar agrupada/colapsável + cabeçalho contextual + BrandLogo
└── modules/
    └── iam/
        ├── components/
        │   └── HealthBadge.tsx          # Indicador de saúde com pulso visual operacional
        └── pages/
            ├── LoginPage.tsx            # Split-screen: painel institucional à esquerda + grid técnico à direita
            ├── OverviewPage.tsx         # Home executiva com KPIs operacionais e grade de 8 módulos
            ├── ProfilePage.tsx          # Refinamento visual da página de perfil
            ├── ForbiddenPage.tsx        # Refinamento visual da página 403
            └── NotFoundPage.tsx         # Refinamento visual da página 404

tests/
├── unit/
│   └── sidebarPreference.test.ts        # Testes unitários da persistência segura da sidebar
└── integration/
    ├── brandAndLoginModernization.test.tsx      # Testes US1 + US2 (BrandLogo, favicon, login split-screen + grid)
    └── sidebarAndOverviewModernization.test.tsx # Testes US3 + US4 (sidebar agrupada/colapsável, Home KPIs/atalhos, README)

docs/tcc/
├── 01-diario-de-bordo-sdd.md            # Registro da Spec 006
├── 03-registro-decisoes-adrs/
│   └── ADR-004-identidade-visual-modernizacao-ui-e-readme-tcc.md
├── 04-metricas-consumo-e-qualidade.md   # Regenerado via tcc-token-tracker.mjs
├── 05-comparativo-antes-vs-sdd.md       # Linha adicional da Spec 006
├── metrics.json                         # Atualizado com tokens reais da Spec 006
└── metrics.csv                          # Exportado via tcc-token-tracker.mjs
```

**Structure Decision**: Mantém 100% a arquitetura modular por domínio estabelecida nas Specs `001`–`005` (`src/shared/` + `src/modules/<domínio>/`), adicionando apenas ativos estáticos em `public/`, o componente técnico `BrandLogo.tsx` e o helper visual `sidebarPreference.ts` em `src/shared/`, sem introduzir acoplamentos entre módulos de domínio.

## Complexity Tracking

Nenhuma violação à `Constitution v1.0.0` identificada.
