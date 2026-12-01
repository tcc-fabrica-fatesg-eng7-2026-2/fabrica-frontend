---

description: "Lista de tarefas TDD para implementação da Spec 002-cadastros-equipamentos-importacao"
---

# Tasks: Cadastros Industriais, Instrumentos AN-NR-MAN-1001, Importação em Lote e Parâmetros

**Input**: Design documents from `/specs/002-cadastros-equipamentos-importacao/`

## Phase 1: Setup & Extensão HTTP (`FormData` + MSW Handlers)

- [ ] T001 Estender `src/shared/http/httpClient.ts` para suportar `FormData` (sem sobrescrever `Content-Type`) com teste unitário em `tests/unit/httpClient.test.ts`
- [ ] T002 [P] Criar tipos TypeScript estritos em `src/modules/cadastros/types/cadastros.types.ts` citando `data-model.md` (`Filial.*`, `Departamento.*`, `Terceirizada.*`, `Instrumento.*`, `ImportacaoRelatorio.*`, `ParametroResolved.*`)
- [ ] T003 [P] Adicionar handlers MSW v2 fiéis a `contracts/cadastros-frontend-contracts.yaml` em `src/test/msw/cadastrosHandlers.ts` e registrar em `src/test/msw/server.ts`

## Phase 2: Foundational (APIs, Schemas Zod e Layout de Sub-abas)

- [ ] T004 [P] Escrever testes unitários (RED) das validações Zod (CNPJ, intervalos `rangeInicial < rangeFinal`, `faixaUsoInicial < faixaUsoFinal`, `periodicidadeDias` condicional a `PERSONALIZADA`) em `tests/unit/cadastrosSchemas.test.ts`
- [ ] T005 [P] Implementar schemas Zod em `src/modules/cadastros/schemas/cadastrosSchemas.ts` citando `data-model.md` §2 (torna T004 GREEN)
- [ ] T006 [P] Implementar clientes REST em `src/modules/cadastros/api/filiaisApi.ts`, `departamentosApi.ts`, `terceirizadasApi.ts`, `instrumentosApi.ts` e `parametrosApi.ts`
- [ ] T007 [P] Implementar hooks TanStack Query em `src/modules/cadastros/hooks/useFiliais.ts`, `useDepartamentos.ts`, `useTerceirizadas.ts`, `useInstrumentos.ts` e `useParametros.ts`
- [ ] T008 Criar `src/modules/cadastros/pages/CadastrosLayoutPage.tsx`, ativar link `/cadastros` no `src/shared/layout/AppShell.tsx` e registrar rotas em `src/App.tsx`

## Phase 3: User Story 1 — Filiais, Departamentos e Terceirizadas (P1)

- [ ] T009 [P] [US1] Escrever testes de integração (RED) para CRUD, RBAC (admin global vs local vs instrumentador) e conflito `409` de dependências ativas em `tests/integration/filiaisDepartamentosTerceirizadas.test.tsx`
- [ ] T010 [P] [US1] Implementar `FilialFormModal.tsx` + `FiliaisPage.tsx` em `src/modules/cadastros/`
- [ ] T011 [P] [US1] Implementar `DepartamentoFormModal.tsx` + `DepartamentosPage.tsx` em `src/modules/cadastros/`
- [ ] T012 [US1] Implementar `TerceirizadaFormModal.tsx` + `TerceirizadasPage.tsx` em `src/modules/cadastros/` (torna T009 GREEN)

## Phase 4: User Story 2 — Instrumentos AN-NR-MAN-1001 (P1)

- [ ] T013 [P] [US2] Escrever testes de integração (RED) para listagem com filtros avançados, cadastro/edição por `ADMINISTRADOR` e `INSTRUMENTADOR`, validação de faixas/periodicidade, detalhes e inativação exclusiva de `ADMINISTRADOR` em `tests/integration/instrumentosCrud.test.tsx`
- [ ] T014 [P] [US2] Implementar `InstrumentoFiltersBar.tsx`, `InstrumentoDetailModal.tsx` e `InstrumentoFormModal.tsx` (select encadeado Filial → Departamento) em `src/modules/cadastros/components/`
- [ ] T015 [US2] Implementar `InstrumentosPage.tsx` em `src/modules/cadastros/pages/InstrumentosPage.tsx` (torna T013 GREEN)

## Phase 5: User Story 3 — Importação em Lote AN-NR-MAN-1001 (P1)

- [ ] T016 [P] [US3] Escrever testes de integração (RED) para upload `.xlsx`/`.csv`, bloqueio de extensão inválida, filial obrigatória para admin global, relatório parcial com erros por aba/linha e ocultação para `INSTRUMENTADOR` em `tests/integration/instrumentosImportacao.test.tsx`
- [ ] T017 [US3] Implementar `InstrumentoImportModal.tsx` em `src/modules/cadastros/components/InstrumentoImportModal.tsx` e integrar em `InstrumentosPage.tsx` (torna T016 GREEN)

## Phase 6: User Story 4 — Parâmetros Operacionais (P2)

- [ ] T018 [P] [US4] Escrever testes de integração (RED) para visualização de precedência Global/Filial, edição tipada (`NUMERO`, `LISTA`, `BOOLEAN`, `TEXTO`) e leitura restrita para `INSTRUMENTADOR` em `tests/integration/parametrosOperacionais.test.tsx`
- [ ] T019 [US4] Implementar `ParametroEditModal.tsx` e `ParametrosPage.tsx` em `src/modules/cadastros/` (torna T018 GREEN)

## Phase 7: Polish, Quality Gates & TCC Traceability

- [ ] T020 Executar `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run tcc:test`
- [ ] T021 Atualizar `docs/tcc/01-diario-de-bordo-sdd.md`, `docs/tcc/05-comparativo-antes-vs-sdd.md`, marcar tarefas `[X]` e sincronizar tokens reais via `scripts/tcc-token-tracker.mjs sync-transcript` + `export-csv`
