---

description: "Lista de tarefas TDD para implementação da Spec 003-painel-agendamentos-certificados"
---

# Tasks: Painel de Vencimentos, Monitoramento, Agendamentos e Validação de Certificados

**Input**: Design documents from `/specs/003-painel-agendamentos-certificados/`

## Phase 1: Setup & Extensão HTTP (`requestBlob` + MSW Handlers)

- [ ] T001 Adicionar método `requestBlob` (com `Authorization: Bearer`, `X-Correlation-Id`, single-flight refresh, extração de `Content-Disposition` e parse RFC 7807 em erro) em `src/shared/http/httpClient.ts` com teste unitário em `tests/unit/httpClient.test.ts`
- [ ] T002 [P] Criar tipos TypeScript estritos em `src/modules/agendamentos/types/scheduling.types.ts` citando `data-model.md` (`PainelVencimentoItem.*`, `UpdateCronogramaRequest.*`, `MonitoramentoExecucao.*`, `Agendamento.*`, `Certificado.*`, `ValidarCertificadoRequest.*`)
- [ ] T003 [P] Adicionar handlers MSW v2 fiéis a `contracts/scheduling-frontend-contracts.yaml` (incluindo resposta binária `application/pdf`) em `src/test/msw/schedulingHandlers.ts` e registrar em `src/test/msw/server.ts`

## Phase 2: Foundational (Schemas Zod, APIs, Hooks e Rotas)

- [ ] T004 [P] Escrever testes unitários (RED) em `tests/unit/schedulingSchemas.test.ts` cobrindo `CreateAgendamentoRequest`, `CancelarAgendamentoRequest.motivo` (3..500), `UpdateCronogramaRequest` e `ValidarCertificadoRequest`
- [ ] T005 [P] Implementar schemas Zod em `src/modules/agendamentos/schemas/schedulingSchemas.ts` citando `data-model.md` §2 (torna T004 GREEN)
- [ ] T006 [P] Implementar clientes REST em `src/modules/agendamentos/api/painelApi.ts`, `agendamentosApi.ts` e `certificadosApi.ts`
- [ ] T007 [P] Implementar hooks TanStack Query em `src/modules/agendamentos/hooks/usePainel.ts`, `useAgendamentos.ts` e `useCertificados.ts`
- [ ] T008 Ativar links `/painel`, `/agendamentos` e `/certificados` em `src/shared/layout/AppShell.tsx` e registrar rotas em `src/App.tsx`

## Phase 3: User Story 1 — Painel de Vencimentos, Cronograma e Monitoramento (P1)

- [ ] T009 [P] [US1] Escrever testes de integração (RED) para filtros do painel, ajuste de cronograma e disparo manual de monitoramento em `tests/integration/painelMonitoramento.test.tsx`
- [ ] T010 [P] [US1] Implementar `CronogramaModal.tsx` em `src/modules/agendamentos/components/CronogramaModal.tsx`
- [ ] T011 [US1] Implementar `PainelVencimentosPage.tsx` em `src/modules/agendamentos/pages/PainelVencimentosPage.tsx` e enriquecer `OverviewPage.tsx` com atalho para o painel (torna T009 GREEN)

## Phase 4: User Story 2 — Ciclo de Vida de Agendamentos (P1)

- [ ] T012 [P] [US2] Escrever testes de integração (RED) para listagem, criação manual (`201`/`409`), aprovação, reenvio de falha, cancelamento com motivo e restrição de ações por status em `tests/integration/agendamentosLifecycle.test.tsx`
- [ ] T013 [P] [US2] Implementar `NovoAgendamentoModal.tsx`, `AprovarAgendamentoModal.tsx`, `CancelarAgendamentoModal.tsx` e `AgendamentoDetailModal.tsx` em `src/modules/agendamentos/components/`
- [ ] T014 [US2] Implementar `AgendamentosPage.tsx` em `src/modules/agendamentos/pages/AgendamentosPage.tsx` (torna T012 GREEN)

## Phase 5: User Story 3 — Certificados, Validação Metrológica e PDF Autenticado (P1)

- [ ] T015 [P] [US3] Escrever testes de integração (RED) para listagem, download autenticado de PDF (`Bearer` + `Blob`, erros `404`/`409`/`502`), validação `APROVADO`, validação `REPROVADO` com `reagendarCorretiva = true` e imutabilidade pós-validação em `tests/integration/certificadosValidacaoPdf.test.tsx`
- [ ] T016 [P] [US3] Implementar `CertificadoDetailModal.tsx` e `ValidarCertificadoModal.tsx` em `src/modules/agendamentos/components/`
- [ ] T017 [US3] Implementar `CertificadosPage.tsx` em `src/modules/agendamentos/pages/CertificadosPage.tsx` (torna T015 GREEN)

## Phase 6: Polish, Quality Gates & TCC Traceability

- [ ] T018 Executar `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run tcc:test`
- [ ] T019 Atualizar `docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md`, marcar tarefas `[X]` e sincronizar tokens reais via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`
