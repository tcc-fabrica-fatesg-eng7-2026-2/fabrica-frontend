# Implementation Plan: Cadastros Industriais, Instrumentos AN-NR-MAN-1001, Importação em Lote e Parâmetros

**Branch**: `002-cadastros-equipamentos-importacao` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

## Summary

Implementar o módulo `src/modules/cadastros/` consumindo integralmente o `equipment-service` via `api-gateway:8080` (`/api/v1/filiais`, `/departamentos`, `/terceirizadas`, `/instrumentos`, `/instrumentos/importacao` e `/parametros`), habilitando o suporte a `FormData` no `httpClient` central e promovendo o menu "Filiais e Equipamentos" no `AppShell` para módulo ativo com 5 sub-abas e cobertura completa de testes TDD (Vitest + RTL + MSW v2).

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`) sobre Node.js 24 LTS  
**Primary Dependencies**: React 19, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, React Hook Form + Zod, `lucide-react`  
**Testing**: Vitest + React Testing Library + `@testing-library/user-event` + MSW v2  
**Target Platform**: Navegadores desktop/tablet via `api-gateway:8080`  
**Project Type**: Módulo de domínio SPA (`src/modules/cadastros/`) integrado à base da Spec `001`

## Constitution Check

| Princípio | Gate Pré-Pesquisa | Gate Pós-Design | Evidência |
|---|---|---|---|
| **I. Spec-First (SDD)** | PASS | PASS | `spec.md`, `research.md`, `data-model.md`, `contracts/` e `tasks.md` completos antes do código. |
| **II. Modularidade e API Gateway Único** | PASS | PASS | Domínio isolado em `src/modules/cadastros/`; 100% das chamadas via `httpClient` → `api-gateway:8080`. |
| **III. Contratos Tipados e RFC 7807** | PASS | PASS | Tipos TS/Zod derivados de `equipment-openapi.yaml` + `spec007-openapi.yaml`; erros RFC 7807 normalizados. |
| **IV. TDD (NON-NEGOTIABLE)** | PASS | PASS | `tasks.md` exige testes unitários/integração RED antes de cada implementação. |
| **V. Segurança, RBAC e Multi-Tenant** | PASS | PASS | Matriz RBAC respeitada por recurso (admin global/local vs instrumentador) e `filialId` travado. |
| **VI. Usabilidade Industrial & AN-NR-MAN-1001** | PASS | PASS | Todos os campos `AN-NR-MAN-1001`, badges de criticidade (`PCC`/`PPRO`) e relatório de importação por aba/linha. |
| **VII. Rastreabilidade TCC** | PASS | PASS | Atualização de `docs/tcc/` + `sync-transcript` prevista na Phase 7 de `tasks.md`. |

## Project Structure

```text
src/modules/cadastros/
├── types/cadastros.types.ts
├── schemas/cadastrosSchemas.ts
├── api/
│   ├── filiaisApi.ts
│   ├── departamentosApi.ts
│   ├── terceirizadasApi.ts
│   ├── instrumentosApi.ts
│   └── parametrosApi.ts
├── hooks/
│   ├── useFiliais.ts
│   ├── useDepartamentos.ts
│   ├── useTerceirizadas.ts
│   ├── useInstrumentos.ts
│   └── useParametros.ts
├── components/
│   ├── FilialFormModal.tsx
│   ├── DepartamentoFormModal.tsx
│   ├── TerceirizadaFormModal.tsx
│   ├── InstrumentoFiltersBar.tsx
│   ├── InstrumentoFormModal.tsx
│   ├── InstrumentoDetailModal.tsx
│   ├── InstrumentoImportModal.tsx
│   └── ParametroEditModal.tsx
└── pages/
    ├── CadastrosLayoutPage.tsx
    ├── FiliaisPage.tsx
    ├── DepartamentosPage.tsx
    ├── TerceirizadasPage.tsx
    ├── InstrumentosPage.tsx
    └── ParametrosPage.tsx
tests/
├── unit/cadastrosSchemas.test.ts
└── integration/
    ├── filiaisDepartamentosTerceirizadas.test.tsx
    ├── instrumentosCrud.test.tsx
    ├── instrumentosImportacao.test.tsx
    └── parametrosOperacionais.test.tsx
```

**Structure Decision**: Expansão natural da arquitetura modular definida na Spec `001`, reutilizando todos os primitivos `src/shared/components/ui/`, `httpClient` (com extensão `FormData`) e `AppShell`.

## Complexity Tracking

Nenhuma violação à `Constitution v1.0.0`.
