---

description: "Lista de tarefas TDD para implementação da Spec 004-integracoes-notificacoes"
---

# Tasks: Monitoramento de Integrações Terceirizadas e Central de Notificações

**Input**: Design documents from `/specs/004-integracoes-notificacoes/`

## Phase 1: Setup & MSW Handlers

- [ ] T001 [P] Criar tipos TypeScript estritos em `src/modules/integracoes/types/integracoes.types.ts` e `src/modules/notificacoes/types/notificacoes.types.ts` citando `data-model.md` (`IntegracaoCalibracao.*`, `LogIntegracao.*`, `SincronizacaoResumo.*`, `Notificacao.*`, `CanalNotificacao.*`)
- [ ] T002 [P] Adicionar handlers MSW v2 fiéis a `contracts/integracoes-notificacoes-contracts.yaml` em `src/test/msw/integracoesNotificacoesHandlers.ts` e registrar em `src/test/msw/server.ts`

## Phase 2: Foundational (Schemas, APIs, Hooks e Rotas)

- [ ] T003 [P] Escrever testes unitários (RED) de validação condicional `WEBHOOK` (URL) vs `EMAIL_EXTRA` (e-mail) em `tests/unit/canaisSchemas.test.ts`
- [ ] T004 [P] Implementar `canaisSchemas.ts` em `src/modules/notificacoes/schemas/canaisSchemas.ts` citando `data-model.md` §2 (`CanalNotificacao.destino`, `CanalNotificacao.tipo`, `CanalNotificacao.nome`, `CanalNotificacao.filialId`) — torna T003 GREEN
- [ ] T005 [P] Implementar clientes REST e hooks TanStack Query em `src/modules/integracoes/api/integracoesApi.ts`, `src/modules/integracoes/hooks/useIntegracoes.ts`, `src/modules/notificacoes/api/notificacoesApi.ts` e `src/modules/notificacoes/hooks/useNotificacoes.ts`
- [ ] T006 Ativar links `/integracoes` e `/notificacoes` em `src/shared/layout/AppShell.tsx` e registrar rotas em `src/App.tsx`

## Phase 3: User Story 1 — Monitoramento de Integrações e Sincronização Sob Demanda (P1)

- [ ] T007 [P] [US1] Escrever testes de integração (RED) para listagem de status, filtros de logs de auditoria e disparo manual de sincronização em `tests/integration/integracoesMonitoramento.test.tsx`
- [ ] T008 [US1] Implementar `IntegracoesPage.tsx` (abas Status + Logs + botão Sincronizar Agora com resumo e atalho para logs com erro) em `src/modules/integracoes/pages/IntegracoesPage.tsx` (torna T007 GREEN)

## Phase 4: User Stories 2 & 3 — Histórico de Notificações, Reenvio e Canais Externos (P1/P2)

- [ ] T009 [P] [US2] Escrever testes de integração (RED) para filtros de notificações, reenvio exclusivo de `ADMINISTRADOR` em `FALHA`, CRUD de canais externos com segredo mascarado e modo somente leitura para `INSTRUMENTADOR` em `tests/integration/notificacoesCanais.test.tsx`
- [ ] T010 [P] [US3] Implementar `CanalFormModal.tsx` em `src/modules/notificacoes/components/CanalFormModal.tsx`
- [ ] T011 [US2] Implementar `NotificacoesPage.tsx` (abas Histórico + Canais Externos) em `src/modules/notificacoes/pages/NotificacoesPage.tsx` (torna T009 GREEN)

## Phase 5: Polish, Quality Gates & TCC Traceability

- [ ] T012 Executar `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run tcc:test`
- [ ] T013 Atualizar `docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md`, marcar tarefas `[X]` e sincronizar tokens reais via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`
