# Implementation Plan: Painel de Vencimentos, Monitoramento, Agendamentos e Validação de Certificados

**Branch**: `003-painel-agendamentos-certificados` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

## Summary

Implementar `src/modules/agendamentos/` cobrindo Painel de Vencimentos (`/painel`), ajuste de cronograma base, disparo manual de monitoramento, gestão completa de Agendamentos (`/agendamentos`) e gestão/validação metrológica de Certificados (`/certificados`) com download autenticado de PDF via `httpClient.requestBlob` (`Bearer` + `Blob` + `Content-Disposition`), ativando os itens correspondentes no `AppShell` e integrando indicadores no `OverviewPage`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`)  
**Primary Dependencies**: React 19, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, React Hook Form + Zod, `lucide-react`  
**Testing**: Vitest + React Testing Library + `@testing-library/user-event` + MSW v2 (incluindo respostas `application/pdf` binárias)  
**Project Type**: Módulo de domínio SPA (`src/modules/agendamentos/`)

## Constitution Check

| Princípio | Gate Pré-Pesquisa | Gate Pós-Design | Evidência |
|---|---|---|---|
| **I. Spec-First (SDD)** | PASS | PASS | Todos os artefatos SDD completos e colisão de rota `/cronograma` identificada antes de codar. |
| **II. Modularidade e API Gateway Único** | PASS | PASS | 100% das chamadas via `httpClient` → `api-gateway:8080`, domínio isolado em `src/modules/agendamentos/`. |
| **III. Contratos Tipados e RFC 7807** | PASS | PASS | Tipos TS/Zod derivados de `scheduling-openapi.yaml` + `spec007-openapi.yaml`. |
| **IV. TDD (NON-NEGOTIABLE)** | PASS | PASS | Testes unitários (`requestBlob` + schemas) e integração (US1–US3) escritos RED antes da implementação. |
| **V. Segurança Frontend & PDF Autenticado** | PASS | PASS | Download de PDF exclusivamente via `Bearer` + `Blob` (zero token em URL). |
| **VI. Usabilidade Industrial & Rigor Metrológico** | PASS | PASS | Badges de vencimento, imutabilidade visual de parecer validado e `reagendarCorretiva` condicional. |
| **VII. Rastreabilidade TCC** | PASS | PASS | Atualização de `docs/tcc/` + `sync-transcript` na Phase 6. |

## Project Structure

```text
src/modules/agendamentos/
├── types/scheduling.types.ts
├── schemas/schedulingSchemas.ts
├── api/
│   ├── painelApi.ts
│   ├── agendamentosApi.ts
│   └── certificadosApi.ts
├── hooks/
│   ├── usePainel.ts
│   ├── useAgendamentos.ts
│   └── useCertificados.ts
├── components/
│   ├── CronogramaModal.tsx
│   ├── NovoAgendamentoModal.tsx
│   ├── AprovarAgendamentoModal.tsx
│   ├── CancelarAgendamentoModal.tsx
│   ├── AgendamentoDetailModal.tsx
│   ├── ValidarCertificadoModal.tsx
│   └── CertificadoDetailModal.tsx
└── pages/
    ├── PainelVencimentosPage.tsx
    ├── AgendamentosPage.tsx
    └── CertificadosPage.tsx
tests/
├── unit/schedulingSchemas.test.ts
└── integration/
    ├── painelMonitoramento.test.tsx
    ├── agendamentosLifecycle.test.tsx
    └── certificadosValidacaoPdf.test.tsx
```

**Structure Decision**: Módulo único `src/modules/agendamentos/` espelhando o `scheduling-service` (com suporte ao proxy PDF autenticado) e reutilizando `httpClient` + primitivos UI.

## Complexity Tracking

Nenhuma violação à `Constitution v1.0.0`.
