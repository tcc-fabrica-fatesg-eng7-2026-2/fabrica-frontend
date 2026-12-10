# Tasks: Modernização Visual, Identidade Vetorial, Login Split-Screen, Navegação Colapsável e Documentação TCC

**Input**: Design documents from `/specs/006-modernizacao-ui-marca-readme/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ui-brand-contracts.yaml`, `quickstart.md`

**Tests**: Obrigatórios (Princípio IV — TDD Red-Green-Refactor da `Constitution v1.0.0`). Toda história de usuário inicia pela escrita dos testes no estado vermelho antes da implementação.

**Organization**: Tarefas agrupadas por User Story (`US1`–`US4`) para implementação e validação independentes.

## Phase 1: Setup (Estilos Base & Utilitários de Grade)

**Purpose**: Preparar utilitários visuais de fundo em grade técnica e refinamentos base do tema.

- [ ] T001 Adicionar classes utilitárias `.bg-login-grid`, `.bg-brand-grid-dark` e refinamentos de tipografia/rolagem no tema global em `src/index.css`

---

## Phase 2: Foundational (Preferência Segura de Sidebar & Primitivos UI)

**Purpose**: Infraestrutura técnica compartilhada que sustenta a navegação colapsável e a coerência visual das telas.

- [ ] T002 [P] Escrever testes unitários (TDD) para persistência segura e fallback de `SidebarPreference.collapsed` e `SidebarPreference.STORAGE_KEY` (`data-model.md`) em `tests/unit/sidebarPreference.test.ts`
- [ ] T003 Implementar módulo de persistência segura `sidebarPreference.ts` conforme `SidebarPreference.STORAGE_KEY` e `SidebarPreference.collapsed` em `data-model.md` no arquivo `src/shared/layout/sidebarPreference.ts`
- [ ] T004 [P] Refinar acabamento visual moderno (contraste, bordas, foco acessível e micro-interações) nos componentes compartilhados em `src/shared/components/ui/Button.tsx`, `src/shared/components/ui/Input.tsx`, `src/shared/components/ui/Select.tsx` e `src/shared/components/ui/Badge.tsx`
- [ ] T005 [P] Refinar acabamento visual moderno nos componentes de feedback e suporte em `src/shared/components/ui/Alert.tsx`, `src/shared/components/ui/Modal.tsx`, `src/shared/components/ui/EmptyState.tsx`, `src/shared/components/ui/Pagination.tsx` e `src/modules/iam/components/HealthBadge.tsx`

**Checkpoint**: Fundação visual e persistência de preferência validadas.

---

## Phase 3: User Story 1 & User Story 2 — Identidade Vetorial SVG e Login Split-Screen com Fundo de Grades (Priority: P1) 🎯 MVP

**Goal**: Entregar a marca vetorial proprietária (`favicon.svg` + `BrandLogo.tsx`) e modernizar a tela de login para layout split-screen (painel institucional escuro à esquerda + cartão de login limpo sobre fundo de grades técnicas à direita).

**Independent Test**: Renderizar `/login` verificando presença da marca SVG, painel institucional à esquerda, container de grades técnicas à direita, favicon vinculado em `index.html` e preservação integral dos fluxos de login/erro/health.

### Tests for US1 & US2 (TDD — escrever antes da implementação) ⚠️

- [ ] T006 [P] [US1] Escrever testes de integração/renderização (TDD) validando `BrandLogo` (`BrandLogoProps.variant`, `BrandLogoProps.theme`, `BrandLogoProps.size` de `data-model.md`), vínculo do `favicon.svg` em `index.html` e layout split-screen com painel institucional e área de grades técnicas em `tests/integration/brandAndLoginModernization.test.tsx`

### Implementation for US1 & US2

- [ ] T007 [P] [US1] Criar ícone vetorial SVG oficial da plataforma (mostrador metrológico calibrado) em `public/favicon.svg`
- [ ] T008 [P] [US1] Vincular `favicon.svg` e metadados corporativos (`theme-color` e `description`) em `index.html`
- [ ] T009 [P] [US1] Criar componente vetorial reutilizável `BrandLogo` atendendo `BrandLogoProps.variant`, `BrandLogoProps.theme` e `BrandLogoProps.size` (`data-model.md`) em `src/shared/components/BrandLogo.tsx`
- [ ] T010 [US2] Reconstruir `LoginPage` em layout split-screen (painel institucional à esquerda com `BrandLogo` e destaques metrológicos; área de login limpa à direita com `.bg-login-grid`, `HealthBadge` e preservação de acessibilidade/erros RFC 7807) em `src/modules/iam/pages/LoginPage.tsx`

**Checkpoint**: Identidade vetorial e tela de login split-screen operacionais e testadas.

---

## Phase 4: User Story 3 — Menu Lateral Agrupado/Colapsável, Visão Geral Renovada e Páginas Auxiliares (Priority: P1)

**Goal**: Modernizar o `AppShell` com navegação agrupada por contexto, controle colapsável no desktop com persistência segura e cabeçalho contextual, além de renovar a `OverviewPage` com indicadores operacionais resumidos (via contratos `/api/v1` existentes) e grade completa de atalhos, e polir `ProfilePage`, `ForbiddenPage` e `NotFoundPage`.

**Independent Test**: Autenticar usuário, validar os 3 grupos da sidebar, alternar recolher/expandir verificando persistência e acessibilidade, validar o cabeçalho contextual e confirmar KPIs + grade completa de módulos (incluindo fallback gracioso em erro parcial) na `OverviewPage`.

### Tests for US3 & US4 (TDD — escrever antes da implementação) ⚠️

- [ ] T011 [P] [US3] Escrever testes de integração (TDD) para navegação agrupada (`NavigationGroup.label`, `NavigationItem.label` de `data-model.md`), colapso/expansão persistido da sidebar, `OverviewSummaryMetrics` com fallback gracioso e grade completa de atalhos em `tests/integration/sidebarAndOverviewModernization.test.tsx`

### Implementation for US3

- [ ] T012 [US3] Modernizar `AppShell` com `BrandLogo` adaptável (`full`/`mark`), 3 grupos lógicos conforme `NavigationGroup` e `NavigationItem` (`data-model.md`), controle de recolher/expandir persistido via `sidebarPreference.ts`, avatar de iniciais do usuário e cabeçalho contextual em `src/shared/layout/AppShell.tsx`
- [ ] T013 [US3] Renovar `OverviewPage` com cabeçalho executivo, cartões de contexto do operador, cartões de indicadores operacionais (`OverviewSummaryMetrics` de `data-model.md` via `usePainelVencimentos`, `useAgendamentos` e `useCertificados` com fallback gracioso) e grade completa dos 8 módulos ativos em `src/modules/iam/pages/OverviewPage.tsx`
- [ ] T014 [P] [US3] Refinar acabamento visual das páginas auxiliares mantendo semântica e acessibilidade em `src/modules/iam/pages/ProfilePage.tsx`, `src/modules/iam/pages/ForbiddenPage.tsx` e `src/modules/iam/pages/NotFoundPage.tsx`

**Checkpoint**: Experiência autenticada (sidebar, cabeçalho, home e páginas auxiliares) modernizada e testada sem regressões.

---

## Phase 5: User Story 4 — Documentação Profissional `README.md` para TCC I (Priority: P2)

**Goal**: Criar `README.md` raiz completo e profissional documentando o projeto para o TCC I (tecnologias, arquitetura, metodologia SDD, GitHub Spec Kit, métricas empíricas, execução local/Docker, testes/CI e os 4 integrantes).

**Independent Test**: Validar existência e completude das seções obrigatórias, aderência aos scripts/caminhos reais do projeto e presença exata dos 4 integrantes do TCC.

- [ ] T015 [US4] Criar documentação profissional raiz `README.md` cobrindo visão geral, TCC I, arquitetura Mermaid, stack tecnológica, metodologia SDD (GitHub Spec Kit, Constitution, Specs `001`–`006`), métricas empíricas, execução local/Docker, testes/CI e equipe completa dos 4 integrantes em `README.md`

---

## Phase 6: Polish, Quality Gates & Rastreabilidade TCC

**Purpose**: Garantir conformidade integral com os portões de qualidade da `Constitution v1.0.0` e atualizar evidências empíricas do TCC.

- [ ] T016 Executar todos os quality gates obrigatórios (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run tcc:test`) e confirmar 0 erros/regressões
- [ ] T017 Atualizar evidências acadêmicas do TCC (`docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md`) e sincronizar tokens reais via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv` (atualizando `docs/tcc/metrics.json`, `docs/tcc/metrics.csv` e `docs/tcc/04-metricas-consumo-e-qualidade.md`)
- [ ] T018 Sincronizar números consolidados finais de métricas e testes no `README.md` e reexecutar `npm test` + `npm run tcc:test` para fechamento final

---

## Dependencies & Execution Order

- **Phase 1 (`T001`)** → habilita utilitários de grade usados na **Phase 3 (`T010`)** e **Phase 4 (`T013`)**.
- **Phase 2 (`T002` → `T003`, `T004`, `T005`)** → desbloqueia `AppShell` (`T012`) e eleva os componentes usados por todas as telas.
- **Phase 3 (`T006` → `T007`, `T008`, `T009` → `T010`)** → entrega MVP visual (marca SVG + login split-screen).
- **Phase 4 (`T011` → `T012`, `T013`, `T014`)** → entrega navegação agrupada/colapsável + Home executiva + páginas auxiliares.
- **Phase 5 (`T015`)** → pode rodar após definição final de artefatos e ser revisado em `T018` com os números finais do tracker TCC.
- **Phase 6 (`T016` → `T017` → `T018`)** → validação final e fechamento SDD/TCC.
