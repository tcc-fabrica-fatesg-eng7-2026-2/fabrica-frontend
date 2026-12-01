---

description: "Lista de tarefas TDD para implementação da Spec 005-hardening-observabilidade-e2e"
---

# Tasks: Hardening de Produção, Observabilidade Frontend, CI e Regressão Ponta a Ponta

**Input**: Design documents from `/specs/005-hardening-observabilidade-e2e/`

## Phase 1: Containerização de Produção (Antecipada no PR #4 e Auditada na Spec 005)

- [X] T001 Criar `Dockerfile` multi-stage non-root (`node:22-alpine` → `nginxinc/nginx-unprivileged:1.27-alpine`), `.dockerignore`, `infra/nginx.conf` (SPA fallback + `/healthz` + headers de segurança) e `docker-compose.yml` (porta `3000:8080`, compatível com `api-gateway:8080`) citando `data-model.md` (`ContainerRuntimeConfig.*`)

## Phase 2: User Story 1 — Error Boundary & Cópia de `X-Correlation-Id` (P1)

- [X] T002 [P] [US1] Escrever testes unitários (RED) do `ErrorBoundary` e do botão "Copiar código" em `Alert` em `tests/unit/errorBoundary.test.tsx`
- [X] T003 [P] [US1] Implementar `src/shared/components/ErrorBoundary.tsx` (citando `data-model.md` `ErrorBoundaryState.hasError`), envolver `src/App.tsx` e adicionar ação de cópia de `correlationId` em `src/shared/components/ui/Alert.tsx` (torna T002 GREEN)

## Phase 3: User Story 3 — GitHub Actions CI & Regressão Ponta a Ponta (P2)

- [X] T004 [P] [US3] Criar pipeline CI em `.github/workflows/ci.yml` executando `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run tcc:test`
- [X] T005 [US3] Escrever suíte de regressão ponta a ponta cobrindo jornada integrada das Specs `001`–`004` em `tests/integration/endToEndRegression.test.tsx`

## Phase 4: Validação Final & Consolidação Empírica do TCC

- [X] T006 Validar build Docker (`docker build .` automatizado no job `docker-build` do `.github/workflows/ci.yml`; daemon Docker local offline nesta máquina) + todos os Quality Gates (`typecheck`, `lint`, `test`, `build`, `tcc:test`)
- [X] T007 Consolidar relatórios finais em `docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md`, marcar todas as tarefas `[X]` e sincronizar tokens finais via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`
