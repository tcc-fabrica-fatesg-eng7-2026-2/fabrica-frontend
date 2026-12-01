# Implementation Plan: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores

**Branch**: `001-fundacao-auth-iam` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-fundacao-auth-iam/spec.md`

## Summary

Construir a fundação completa da SPA `fabrica-frontend` (React 19 + TypeScript `strict: true` + Vite + Tailwind CSS v4 + React Router + TanStack Query + React Hook Form + Zod) integrada exclusivamente ao `api-gateway` (`http://localhost:8080/api/v1/...`), entregando:
1. Cliente HTTP central sobre `fetch` nativo com `X-Correlation-Id`, injeção de `Bearer JWT`, fila única (*single-flight*) de renovação de sessão (`POST /api/v1/auth/refresh`) e normalização estrita de erros RFC 7807 (`application/problem+json` → `ApiProblemError`).
2. Fluxo completo de acesso (tela de login com indicador público `GET /api/v1/health`, persistência em `sessionStorage`, restauração via `GET /api/v1/auth/me`, logout com limpeza de cache e proteção de rotas por autenticação e RBAC).
3. Shell industrial responsivo (`AppShell`) com exibição permanente de perfil e filial (`Acesso Global` quando `filialId === '-1'`), tela de `Visão Geral`, tela `Meu Perfil`, mapa dos módulos futuros sinalizados como "Em breve" e telas dedicadas de `Acesso Negado` e `Página Não Encontrada`.
4. Módulo completo de gestão de **Instrumentadores** (listagem paginada, busca por texto e filtros por filial/perfil/status respeitando RBAC e escopo multi-filial, visualização de detalhes, cadastro, edição parcial com senha opcional e login somente leitura, e inativação lógica com modal de confirmação e proteção contra auto-inativação).
5. Suíte TDD determinística offline com **Vitest + React Testing Library + `@testing-library/user-event` + MSW v2** cobrindo 100% dos cenários Given/When/Then e edge cases da `spec.md`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`, `noUncheckedIndexedAccess: true`) sobre Node.js 24 LTS / npm 11+  
**Primary Dependencies**: React 19, React DOM 19, Vite 6+, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `react-router-dom` v7, `@tanstack/react-query` v5, `react-hook-form`, `zod`, `@hookform/resolvers`  
**Storage**: `sessionStorage` no navegador para credenciais de sessão (`accessToken`, `refreshToken`, `expiresAt`), encapsulado em `src/modules/iam/storage/sessionStorage.ts`; estado de negócio 100% no `fabrica-backend` via `api-gateway`  
**Testing**: Vitest + `jsdom` + `@testing-library/react` + `@testing-library/jest-dom` + `@testing-library/user-event` + MSW v2 (`msw/node`); ESLint + `tsc --noEmit`  
**Target Platform**: Navegadores modernos desktop e tablet (Chrome/Edge/Firefox/Safari) em ambiente corporativo/industrial (`http://localhost:5173` em desenvolvimento)  
**Project Type**: Single-Page Web Application (SPA) modular por domínio  
**Performance Goals**: Renderização inicial interativa < 1s em ambiente local; feedback de validação de formulário imediato (< 50ms); suíte completa de testes executando offline em < 15s  
**Constraints**: Comunicação HTTP estritamente via `api-gateway` (`VITE_API_BASE_URL`, padrão `http://localhost:8080`); zero exposição de tokens/senhas em logs ou URLs; 100% aderente aos contratos `/api/v1/...` e RFC 7807  
**Scale/Scope**: Spec 001 (fundação + 6 telas/rotas principais + 10 componentes UI reutilizáveis + 1 módulo de domínio IAM), preparando a base extensível para as Specs `002` a `005`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio da Constitution v1.0.0 | Gate Pré-Pesquisa | Gate Pós-Design | Evidência de Conformidade |
|---|---|---|---|
| **I. Spec-First Obrigatório (SDD)** | PASS | PASS | `specs/001-fundacao-auth-iam/spec.md` e `checklists/requirements.md` aprovados antes de `plan.md`, `research.md`, `data-model.md`, `contracts/` e `quickstart.md`; nenhum código de aplicação criado antes de `tasks.md` e `/speckit-analyze`. |
| **II. Arquitetura Modular e API Gateway Único** | PASS | PASS | Todo tráfego HTTP passa por `src/shared/http/httpClient.ts` apontando exclusivamente para `VITE_API_BASE_URL` (`http://localhost:8080`); domínio isolado em `src/modules/iam/` e infraestrutura neutra em `src/shared/`. |
| **III. Contratos Tipados e RFC 7807** | PASS | PASS | Tipos TS `strict: true` + schemas Zod derivados de `contracts/iam-frontend-contracts.yaml`; `ApiProblemError` normaliza `application/problem+json` e preserva `X-Correlation-Id`. |
| **IV. Test-First (TDD — NON-NEGOTIABLE)** | PASS | PASS | `tasks.md` será estruturado em ordem Red-Green-Refactor com Vitest + RTL + MSW v2 cobrindo cada User Story (US1–US4) e edge cases antes da implementação; gates `typecheck`, `lint`, `test` e `build`. |
| **V. Segurança Frontend, RBAC e Multi-Tenant** | PASS | PASS | `ProtectedRoute` + `RoleGuard`, fila single-flight de `POST /api/v1/auth/refresh`, `sessionStorage` limpo no logout/expiração + `queryClient.clear()`, isolamento de `filialId` e zero log de credenciais. |
| **VI. Usabilidade Industrial e Acessibilidade** | PASS | PASS | Paleta industrial de alto contraste, estados explícitos de loading/vazio/erro/confirmação, layout responsivo desktop/tablet, HTML semântico (`<main>`, `<nav>`, `role="dialog"`, `role="alert"`, `aria-invalid`). |
| **VII. Rastreabilidade TCC e Tokens** | PASS | PASS | `ADR-002` criado, `01-diario-de-bordo-sdd.md` atualizado e tokens reais sincronizados por fase via `scripts/tcc-token-tracker.mjs sync-transcript`. |

## Project Structure

### Documentation (this feature)

```text
specs/001-fundacao-auth-iam/
├── spec.md                                 # Especificação funcional aprovada (/speckit-specify)
├── checklists/
│   └── requirements.md                     # Checklist de qualidade (16/16 PASS)
├── plan.md                                 # Este plano técnico (/speckit-plan)
├── research.md                             # Decisões técnicas e alternativas avaliadas
├── data-model.md                           # DTOs TS, schemas Zod, máquina de estados e matriz RBAC
├── quickstart.md                           # Guia de execução local e cenários de validação
├── contracts/
│   └── iam-frontend-contracts.yaml         # Contratos HTTP (/api/v1) e rotas SPA/RBAC
└── tasks.md                                # Lista de tarefas TDD (gerada em /speckit-tasks)
```

### Source Code (repository root)

```text
.
├── .env.example                            # VITE_API_BASE_URL=http://localhost:8080
├── index.html                              # Documento HTML raiz (lang="pt-BR")
├── package.json                            # Scripts dev, build, typecheck, lint, test
├── tsconfig.json                           # TypeScript strict: true
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts                          # Vite + React + Tailwind v4 + configuração Vitest
├── eslint.config.js                        # ESLint flat config (TS + React Hooks)
├── src/
│   ├── main.tsx                            # Bootstrap React + QueryClientProvider + BrowserRouter
│   ├── App.tsx                             # Definição central de rotas públicas, protegidas e RBAC
│   ├── index.css                           # Tailwind v4 + tokens visuais industriais
│   ├── shared/                             # Infraestrutura técnica neutra (sem regras de domínio)
│   │   ├── config/
│   │   │   └── env.ts                      # Leitura validada de VITE_API_BASE_URL
│   │   ├── http/
│   │   │   ├── problemDetail.ts            # Tipos RFC 7807 + classe ApiProblemError
│   │   │   └── httpClient.ts               # Cliente fetch + X-Correlation-Id + Single-Flight Refresh
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Alert.tsx               # Banner de erro/info/sucesso (exibe correlationId)
│   │   │   │   ├── Badge.tsx               # Badges semânticos de status e perfil
│   │   │   │   ├── Button.tsx              # Botão acessível com estado loading
│   │   │   │   ├── ConfirmDialog.tsx       # Modal acessível de confirmação destrutiva
│   │   │   │   ├── EmptyState.tsx          # Estado vazio com ação de recuperação
│   │   │   │   ├── Input.tsx               # Campo de formulário com label, erro e aria-invalid
│   │   │   │   ├── Modal.tsx               # Container modal acessível (ESC / focus)
│   │   │   │   ├── Pagination.tsx          # Paginação base-0 com totalizador e tamanho de página
│   │   │   │   ├── Select.tsx              # Select acessível com erro por campo
│   │   │   │   └── Spinner.tsx             # Indicador visual de carregamento
│   │   │   └── ToastProvider.tsx           # Feedback transiente de sucesso/erro
│   │   ├── layout/
│   │   │   └── AppShell.tsx                # Sidebar responsiva + topbar (perfil, filial, logout)
│   │   └── utils/
│   │       └── formatters.ts               # Datas pt-BR, labels de perfil e filial (Acesso Global)
│   ├── modules/
│   │   └── iam/                            # Bounded Context IAM no frontend
│   │       ├── types/
│   │       │   └── iam.types.ts            # Role, AuthTokens, Instrumentador, PageResponse, Health
│   │       ├── schemas/
│   │       │   ├── authSchemas.ts          # Zod loginSchema
│   │       │   └── instrumentadorSchemas.ts # Zod create/updateInstrumentadorSchema
│   │       ├── storage/
│   │       │   └── sessionStorage.ts       # Persistência encapsulada de tokens
│   │       ├── api/
│   │       │   ├── authApi.ts              # /health, /auth/login, /auth/refresh, /auth/me
│   │       │   └── instrumentadoresApi.ts  # CRUD + filtros paginados /instrumentadores
│   │       ├── context/
│   │       │   └── AuthContext.tsx         # Estado global de sessão + bootstrap + login/logout
│   │       ├── guards/
│   │       │   ├── ProtectedRoute.tsx      # Redireciona para /login preservando state.from
│   │       │   ├── PublicOnlyRoute.tsx     # Redireciona /login autenticado para /
│   │       │   └── RoleGuard.tsx           # Bloqueia rotas administrativas para INSTRUMENTADOR
│   │       ├── hooks/
│   │       │   ├── useHealth.ts            # TanStack Query GET /api/v1/health
│   │       │   └── useInstrumentadores.ts  # Queries e mutations com invalidação de cache
│   │       ├── components/
│   │       │   ├── HealthBadge.tsx         # Indicador operacional + botão verificar novamente
│   │       │   ├── InstrumentadorFiltersBar.tsx # Busca + filtros RBAC/multi-filial
│   │       │   ├── InstrumentadorFormModal.tsx  # Formulário criar/editar com bind RFC 7807
│   │       │   └── InstrumentadorDetailModal.tsx # Visualização detalhada de cadastro
│   │       └── pages/
│   │           ├── LoginPage.tsx           # US1 — Login + HealthBadge + alertas
│   │           ├── OverviewPage.tsx        # US2 — Boas-vindas, resumo da sessão e roadmap
│   │           ├── ProfilePage.tsx         # US2 — Meu Perfil (leitura sem senha)
│   │           ├── InstrumentadoresPage.tsx # US3 — Listagem, filtros, CRUD e inativação
│   │           ├── ForbiddenPage.tsx       # US2 — Acesso não autorizado (403)
│   │           └── NotFoundPage.tsx        # Edge case — Página não encontrada (404)
│   └── test/                               # Infraestrutura de testes TDD
│       ├── setup.ts                        # jest-dom + cleanup + ciclo de vida MSW
│       ├── renderWithProviders.tsx         # Wrapper QueryClient + MemoryRouter + AuthProvider
│       └── msw/
│           ├── server.ts                   # setupServer(handlers)
│           └── handlers.ts                 # Mock fiel aos contratos OpenAPI IAM + estado resetável
└── tests/                                  # Testes automatizados organizados por camada
    ├── unit/
    │   ├── httpClient.test.ts              # Refresh single-flight, RFC 7807, X-Correlation-Id
    │   ├── sessionStorage.test.ts          # Persistência e limpeza segura de tokens
    │   └── instrumentadorSchemas.test.ts   # Validações Zod, trim e regra filialId '-1'
    └── integration/
        ├── authFlow.test.tsx               # US1 — Login, health, redirect, refresh, expiração, logout
        ├── navigationRbac.test.tsx         # US2 — Shell, Meu Perfil, RBAC, acesso direto bloqueado
        ├── instrumentadoresCrud.test.tsx   # US3 — Listagem, filtros, criar, editar, inativar, 409/422
        └── operationalStates.test.tsx      # US4 — Loading, vazio, erro de rede + correlationId
```

**Structure Decision**: Arquitetura SPA única na raiz do repositório com separação estrita entre camada técnica neutra (`src/shared/`) e módulos de domínio (`src/modules/<contexto>/`), iniciando por `src/modules/iam/`. Essa estrutura permite acoplar naturalmente `src/modules/cadastros/` (Spec 002), `src/modules/agendamentos/` (Spec 003) e `src/modules/integracoes/` + `src/modules/notificacoes/` (Spec 004) sem refatoração estrutural.

## Complexity Tracking

Nenhuma violação aos princípios da `Constitution v1.0.0` foi introduzida neste plano. Todas as escolhas arquiteturais permanecem dentro das restrições oficiais sem exceções temporárias.
