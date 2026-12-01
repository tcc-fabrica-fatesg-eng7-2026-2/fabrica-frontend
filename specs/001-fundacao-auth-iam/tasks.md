---

description: "Lista de tarefas TDD para implementação da Spec 001-fundacao-auth-iam"
---

# Tasks: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores

**Input**: Design documents from `/specs/001-fundacao-auth-iam/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/iam-frontend-contracts.yaml`, `quickstart.md`

**Tests**: Obrigatórios em ordem **Test-First (TDD — Princípio IV da Constitution v1.0.0)**. Todos os testes de cada fase DEVEM ser escritos e verificados falhando (RED) antes da implementação correspondente (GREEN).

**Organization**: Tarefas organizadas por fase de infraestrutura e por User Story (US1–US4) para permitir validação independente e entrega incremental.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode executar em paralelo (arquivos distintos, sem dependência de tarefa incompleta)
- **[Story]**: User Story correspondente (`US1`, `US2`, `US3`, `US4`)
- Caminhos exatos a partir da raiz do repositório conforme `plan.md`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto React 19 + TypeScript `strict: true` + Vite + Tailwind CSS v4 + ESLint + suíte de testes Vitest/RTL/MSW v2.

- [X] T001 Inicializar projeto frontend (React 19, TypeScript `strict: true`, Vite 6+, Tailwind CSS v4 `@tailwindcss/vite`, React Router v7, TanStack Query v5, React Hook Form, Zod, `@hookform/resolvers`, `lucide-react`, Vitest, `jsdom`, React Testing Library, `@testing-library/user-event`, MSW v2) em `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `.env.example` e `src/index.css`
- [X] T002 [P] Configurar ESLint flat config (`eslint.config.js`) e scripts de quality gate (`dev`, `build`, `typecheck`, `lint`, `test`) em `package.json`
- [X] T003 [P] Criar infraestrutura de testes offline com `jest-dom`, ciclo de vida MSW v2 e handlers aderentes a `contracts/iam-frontend-contracts.yaml` em `src/test/setup.ts`, `src/test/renderWithProviders.tsx`, `src/test/msw/server.ts` e `src/test/msw/handlers.ts`
- [X] T004 [P] Criar configuração de ambiente (`VITE_API_BASE_URL`, padrão `http://localhost:8080`) em `src/shared/config/env.ts` e utilitários de formatação `pt-BR` / rótulo `Acesso Global` (`GLOBAL_FILIAL_ID` conforme `data-model.md` §1.1) em `src/shared/utils/formatters.ts`

---

## Phase 2: Foundational (Blocking Prerequisites — TDD First)

**Purpose**: Camada HTTP central (`fetch` + `X-Correlation-Id` + single-flight refresh + RFC 7807), storage encapsulado de sessão, tipos de domínio, primitivos UI acessíveis e clientes REST IAM.

**⚠️ CRITICAL**: Nenhuma User Story pode iniciar antes da conclusão desta fase.

- [X] T005 [P] Escrever testes unitários (RED) do cliente HTTP (`Authorization: Bearer`, `X-Correlation-Id`, fila single-flight concorrente de `POST /api/v1/auth/refresh`, sem loop de retry e normalização RFC 7807) em `tests/unit/httpClient.test.ts` e de persistência/limpeza segura de sessão em `tests/unit/sessionStorage.test.ts`
- [X] T006 [P] Criar tipos TypeScript estritos em `src/modules/iam/types/iam.types.ts` citando as definições canônicas de `data-model.md`: `Role`, `GLOBAL_FILIAL_ID`, `HealthStatus.status`, `HealthStatus.service`, `HealthStatus.timestamp`, `AuthTokens.accessToken`, `AuthTokens.refreshToken`, `AuthTokens.tokenType`, `AuthTokens.expiresInSeconds`, `Instrumentador.id`, `Instrumentador.nome`, `Instrumentador.matricula`, `Instrumentador.email`, `Instrumentador.telefone`, `Instrumentador.login`, `Instrumentador.role`, `Instrumentador.filialId`, `Instrumentador.ativo`, `Instrumentador.createdAt`, `Instrumentador.updatedAt`, `PageMeta.page`, `PageMeta.size`, `PageMeta.totalElements`, `PageMeta.totalPages` e `InstrumentadorPageResponse`
- [X] T007 [P] Implementar tipos RFC 7807 e classe `ApiProblemError` em `src/shared/http/problemDetail.ts` citando `data-model.md` (`ProblemDetail.type`, `ProblemDetail.title`, `ProblemDetail.status`, `ProblemDetail.detail`, `ProblemDetail.instance`, `ProblemDetail.errors`, `ProblemDetail.correlationId`)
- [X] T008 [P] Implementar persistência encapsulada de credenciais em `sessionStorage` (com fallback seguro em memória e zero log de credenciais) em `src/modules/iam/storage/sessionStorage.ts`
- [X] T009 Implementar cliente HTTP central em `src/shared/http/httpClient.ts` (base URL via `env.ts`, `X-Correlation-Id`, `Authorization: Bearer`, fila single-flight de `POST /api/v1/auth/refresh`, callback `onSessionExpired` e normalização `ApiProblemError`) — depende de T004, T007, T008 e torna T005 GREEN
- [X] T010 [P] Implementar primitivos UI acessíveis em `src/shared/components/ui/Button.tsx`, `Input.tsx`, `Select.tsx`, `Badge.tsx`, `Alert.tsx`, `Spinner.tsx`, `EmptyState.tsx`, `Modal.tsx`, `ConfirmDialog.tsx`, `Pagination.tsx` e feedback transiente em `src/shared/components/ToastProvider.tsx`
- [X] T011 Implementar clientes REST de `contracts/iam-frontend-contracts.yaml` em `src/modules/iam/api/authApi.ts` (`/api/v1/health`, `/api/v1/auth/login`, `/api/v1/auth/refresh`, `/api/v1/auth/me`) e `src/modules/iam/api/instrumentadoresApi.ts` (`/api/v1/instrumentadores`, `/api/v1/instrumentadores/{id}`) — depende de T006, T009

**Checkpoint**: Fundação técnica pronta e testada; User Stories podem iniciar.

---

## Phase 3: User Story 1 — Acesso Seguro, Sessão Contínua e Encerramento (Priority: P1) 🎯 MVP

**Goal**: Entregar tela de login com indicador de disponibilidade pública, autenticação JWT, persistência e renovação transparente de sessão (inclusive sob requisições concorrentes), proteção de rotas e encerramento seguro (logout).

**Independent Test**: Testar redirecionamento de rota protegida para `/login`, badge de saúde operacional/indisponível + nova tentativa, login válido, erro `401` preservando login, restauração após reload, renovação transparente de token expirado, logout em falha de refresh com aviso de sessão expirada, logout voluntário e redirecionamento de usuário já autenticado em `/login`.

### Tests for User Story 1 (TDD — Write FIRST) ⚠️

- [X] T012 [P] [US1] Escrever testes de integração (RED) cobrindo cenários 1–7 da US1 e edge cases (`/login` autenticado, indisponibilidade de saúde, falha de refresh concorrente) em `tests/integration/authFlow.test.tsx`

### Implementation for User Story 1

- [X] T013 [P] [US1] Criar schema Zod `loginSchema` em `src/modules/iam/schemas/authSchemas.ts` (citando `data-model.md` §2 `loginSchema`: `login` e `senha`) e hook `useHealth` (`GET /api/v1/health`) em `src/modules/iam/hooks/useHealth.ts`
- [X] T014 [US1] Implementar `AuthContext` e `AuthProvider` em `src/modules/iam/context/AuthContext.tsx` seguindo a máquina de estados `AuthState` de `data-model.md` §3 (`BOOTSTRAPPING`, `UNAUTHENTICATED`, `AUTHENTICATED`, `REFRESHING`, bootstrap via `GET /api/v1/auth/me`, limpeza de `sessionStorage` + `queryClient.clear()` no logout/expiração) — depende de T008, T011
- [X] T015 [P] [US1] Implementar guards de rota `ProtectedRoute` (preserva rota de destino em `state.from`) em `src/modules/iam/guards/ProtectedRoute.tsx` e `PublicOnlyRoute` (redireciona usuário autenticado em `/login` para `/`) em `src/modules/iam/guards/PublicOnlyRoute.tsx`
- [X] T016 [US1] Implementar `HealthBadge` (com botão verificar novamente em falha) em `src/modules/iam/components/HealthBadge.tsx` e `LoginPage` (toggle exibir/ocultar senha, validação `loginSchema`, alerta de erro/sessão expirada) em `src/modules/iam/pages/LoginPage.tsx` — depende de T010, T013, T014
- [X] T017 [US1] Implementar `NotFoundPage` em `src/modules/iam/pages/NotFoundPage.tsx` e conectar provedores e rotas base em `src/App.tsx` e `src/main.tsx` — torna T012 GREEN

**Checkpoint**: User Story 1 (MVP de acesso e sessão segura) 100% funcional e testada de forma independente.

---

## Phase 4: User Story 2 — Navegação Corporativa Adaptada ao Perfil e Filial (Priority: P1)

**Goal**: Entregar o shell industrial responsivo (`AppShell`) exibindo nome, perfil e filial (`Acesso Global` para `filialId = '-1'`), mapa de módulos ativos e "Em breve", tela `Visão Geral`, tela `Meu Perfil` (somente leitura, sem senha) e proteção RBAC para rotas administrativas.

**Independent Test**: Autenticar como `ADMINISTRADOR` (global e local) e `INSTRUMENTADOR`, validando cabeçalho/sidebar, exibição de `Acesso Global`, visualização completa de `/perfil` sem senha, módulos "Em breve" sinalizados, menu responsivo e bloqueio de rota administrativa com `ForbiddenPage`.

### Tests for User Story 2 (TDD — Write FIRST) ⚠️

- [X] T018 [P] [US2] Escrever testes de integração (RED) cobrindo cenários 1–5 da US2 (identidade/perfil/filial global e local no shell, módulos ativos vs "Em breve", tela `/perfil` sem senha, bloqueio RBAC de rotas administrativas para `INSTRUMENTADOR` e menu responsivo) em `tests/integration/navigationRbac.test.tsx`

### Implementation for User Story 2

- [X] T019 [P] [US2] Implementar `RoleGuard` em `src/modules/iam/guards/RoleGuard.tsx` e `ForbiddenPage` em `src/modules/iam/pages/ForbiddenPage.tsx` conforme `contracts/iam-frontend-contracts.yaml` (`x-spa-routes`)
- [X] T020 [US2] Implementar `AppShell` responsivo (sidebar desktop + drawer recolhível tablet/mobile, topbar com nome, badge de perfil, filial / `Acesso Global`, botão Sair e itens de navegação ativos + sinalização "Em breve" para Specs 002–004) em `src/shared/layout/AppShell.tsx` — depende de T004, T010, T014
- [X] T021 [P] [US2] Implementar `OverviewPage` (boas-vindas operacionais, resumo de sessão/filial, status de disponibilidade e atalhos rápidos) em `src/modules/iam/pages/OverviewPage.tsx` e `ProfilePage` (leitura completa dos atributos públicos de `Instrumentador` em `data-model.md` §1.4 sem exibir senha) em `src/modules/iam/pages/ProfilePage.tsx`
- [X] T022 [US2] Integrar `AppShell`, `RoleGuard`, `OverviewPage`, `ProfilePage` e `ForbiddenPage` no roteamento de `src/App.tsx` — torna T018 GREEN

**Checkpoint**: User Stories 1 e 2 funcionais e verificadas independentemente.

---

## Phase 5: User Story 3 — Gestão Completa de Instrumentadores (Priority: P1)

**Goal**: Entregar CRUD completo e paginado de Instrumentadores com filtros combinados respeitando RBAC e escopo multi-filial, visualização detalhada, criação, edição parcial (login somente leitura, senha opcional) e inativação lógica com modal de confirmação e proteção contra auto-inativação / último administrador.

**Independent Test**: Testar paginação, busca e filtros combinados (resetando `page=0`), restrição de filial para admin local, modo somente leitura/ativos para `INSTRUMENTADOR`, cadastro com validação Zod e tratamento de `422`/`409` preservando formulário, edição sem alterar senha, visualização de detalhes e inativação lógica com confirmação e desabilitação na própria linha.

### Tests for User Story 3 (TDD — Write FIRST) ⚠️

- [X] T023 [P] [US3] Escrever testes unitários (RED) das regras Zod em `tests/unit/instrumentadorSchemas.test.ts` e testes de integração (RED) cobrindo cenários 1–10 da US3 (listagem paginada, filtros combinados, escopo admin global/local/instrumentador, criar, editar com login readonly e senha opcional, erros `422`/`409`, detalhes e inativação lógica com proteção de auto-inativação e último admin) em `tests/integration/instrumentadoresCrud.test.tsx`

### Implementation for User Story 3

- [X] T024 [P] [US3] Implementar schemas Zod `createInstrumentadorSchema` e `updateInstrumentadorSchema` em `src/modules/iam/schemas/instrumentadorSchemas.ts` citando explicitamente cada campo restrito de `data-model.md` §1.4 e §2 (`Instrumentador.nome`, `Instrumentador.matricula`, `Instrumentador.email`, `Instrumentador.telefone`, `Instrumentador.login`, `Instrumentador.role`, `Instrumentador.filialId`, `Instrumentador.ativo`, `createInstrumentadorSchema.senha` e `updateInstrumentadorSchema.senha`)
- [X] T025 [P] [US3] Implementar hooks TanStack Query (`useInstrumentadoresList`, `useInstrumentadorDetail`, `useCreateInstrumentador`, `useUpdateInstrumentador`, `useDeactivateInstrumentador`) com invalidação de cache em `src/modules/iam/hooks/useInstrumentadores.ts` — depende de T011
- [X] T026 [P] [US3] Implementar `InstrumentadorFiltersBar` em `src/modules/iam/components/InstrumentadorFiltersBar.tsx` aplicando a matriz RBAC/multi-filial de `data-model.md` §4 e reset de `InstrumentadorFilters.page = 0` ao alterar `q`, `filialId`, `role`, `ativo` ou `size` (conforme `data-model.md` §2)
- [X] T027 [P] [US3] Implementar `InstrumentadorFormModal` em `src/modules/iam/components/InstrumentadorFormModal.tsx` (criação e edição parcial com `login` readonly na edição, `senha` opcional omitida quando vazia, `filialId` travado para admin local e bind automático de `ProblemDetail.errors` nos campos) e `InstrumentadorDetailModal` em `src/modules/iam/components/InstrumentadorDetailModal.tsx` — depende de T010, T024
- [X] T028 [US3] Implementar `InstrumentadoresPage` em `src/modules/iam/pages/InstrumentadoresPage.tsx` integrando `InstrumentadorFiltersBar`, tabela paginada, modais de detalhe/formulário, `ConfirmDialog` de inativação lógica (botão desabilitado na linha do usuário autenticado) e notificações toast — depende de T025, T026, T027
- [X] T029 [US3] Conectar rotas `/instrumentadores`, `/instrumentadores/novo` e `/instrumentadores/:id/editar` com `RoleGuard` (`ADMINISTRADOR`) em `src/App.tsx` — torna T023 GREEN

**Checkpoint**: User Stories 1, 2 e 3 completas e testadas.

---

## Phase 6: User Story 4 — Estados Operacionais, Erros Padronizados e Rastreabilidade de Suporte (Priority: P2)

**Goal**: Garantir feedback consistente de carregamento sem travar a navegação, estado vazio acionável, alertas de erro de rede/servidor com botão "Tentar novamente" e exibição do `X-Correlation-Id`, além de garantia verificada de zero vazamento de credenciais em console/URLs.

**Independent Test**: Simular resposta lenta (loading), busca sem resultados (estado vazio com limpar filtros + atalho criar para admin), falha de rede/500 com `X-Correlation-Id` e botão tentar novamente, erro 404/403 em detalhe de instrumentador e inspeção de logs de console para confirmar ausência de senhas/tokens.

### Tests for User Story 4 (TDD — Write FIRST) ⚠️

- [X] T030 [P] [US4] Escrever testes de integração (RED) cobrindo cenários 1–3 da US4, edge cases de detalhe 404/403 e verificação de zero vazamento de senhas/tokens em console/URL (FR-020 / SC-006) em `tests/integration/operationalStates.test.tsx`

### Implementation for User Story 4

- [X] T031 [US4] Refinar tratamento de estados de carregamento, estado vazio acionável, exibição padronizada de `ProblemDetail.correlationId` em `src/shared/components/ui/Alert.tsx`, `src/shared/components/ui/EmptyState.tsx`, `src/modules/iam/pages/InstrumentadoresPage.tsx` e `src/modules/iam/pages/ProfilePage.tsx` com ação de nova tentativa sem perda de formulário — torna T030 GREEN
- [X] T032 [P] [US4] Revisar e blindar `src/shared/http/httpClient.ts` e `src/modules/iam/context/AuthContext.tsx` garantindo sanitização de erros e ausência absoluta de senhas ou tokens em mensagens, URLs e `console.*` (FR-020 / SC-006)

**Checkpoint**: Todas as 4 User Stories e edge cases da Spec 001 atendidos e testados.

---

## Phase 7: Polish, Quality Gates & TCC Traceability

**Purpose**: Validação final de todos os Quality Gates da Constitution, conformidade com `quickstart.md` e registro empírico no TCC.

- [X] T033 Executar integralmente os Quality Gates (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `node --test scripts/tcc-token-tracker.test.mjs`) corrigindo quaisquer alertas ou regressões
- [X] T034 Revisar conformidade com `specs/001-fundacao-auth-iam/quickstart.md` e atualizar status de `docs/tcc/03-registro-decisoes-adrs/ADR-002-arquitetura-base-auth-http-e-iam.md` para `Aceito`
- [X] T035 Atualizar documentação empírica da implementação da Spec `001` em `docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md` e sincronizar tokens reais via `node scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sem dependências — inicia imediatamente.
- **Phase 2 (Foundational)**: Depende da Phase 1 — **bloqueia** todas as User Stories.
- **Phase 3 (US1 — MVP)**: Depende da Phase 2.
- **Phase 4 (US2 — Shell/RBAC/Perfil)**: Depende da Phase 2 e integra com `AuthContext` da US1 (T014).
- **Phase 5 (US3 — CRUD Instrumentadores)**: Depende da Phase 2 e usa `AppShell`/`RoleGuard` da US2 (T019–T020).
- **Phase 6 (US4 — Estados Operacionais & Rastreabilidade)**: Depende das Phases 3–5 para validação ponta a ponta.
- **Phase 7 (Polish & TCC Gates)**: Depende da conclusão de US1–US4.

### Parallel Opportunities

- **Phase 1**: `T002`, `T003`, `T004` em paralelo após `T001`.
- **Phase 2**: `T005`, `T006`, `T007`, `T008`, `T010` em paralelo antes de `T009` e `T011`.
- **Phase 3 (US1)**: `T012`, `T013`, `T015` em paralelo; depois `T014` → `T016` → `T017`.
- **Phase 4 (US2)**: `T018`, `T019`, `T021` em paralelo; depois `T020` → `T022`.
- **Phase 5 (US3)**: `T023`, `T024`, `T025`, `T026`, `T027` em paralelo; depois `T028` → `T029`.
- **Phase 6 (US4)**: `T030` e `T032` em paralelo antes de `T031`.

### Implementation Strategy

1. **MVP First**: Phases 1 + 2 + 3 entregam autenticação completa, health check, refresh single-flight e proteção de rotas testáveis de forma independente.
2. **Incremental Delivery**: Adicionar US2 (Shell RBAC + Meu Perfil) → US3 (CRUD completo de Instrumentadores) → US4 (estados operacionais e blindagem de logs) mantendo 100% dos testes verdes em cada checkpoint.
