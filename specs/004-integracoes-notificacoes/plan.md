# Implementation Plan: Monitoramento de Integrações Terceirizadas e Central de Notificações

**Branch**: `004-integracoes-notificacoes` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

## Summary

Implementar os módulos `src/modules/integracoes/` e `src/modules/notificacoes/` consumindo `integration-service` e `notification-service` exclusivamente via `api-gateway:8080`, ativando o último item "Em breve" do `AppShell` e completando 100% da cobertura de endpoints REST do `fabrica-backend`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`)  
**Primary Dependencies**: React 19, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, React Hook Form + Zod, `lucide-react`  
**Testing**: Vitest + React Testing Library + `@testing-library/user-event` + MSW v2  
**Project Type**: Módulos de domínio SPA (`src/modules/integracoes/`, `src/modules/notificacoes/`)

## Constitution Check

| Princípio | Gate Pré-Pesquisa | Gate Pós-Design | Evidência |
|---|---|---|---|
| **I. Spec-First (SDD)** | PASS | PASS | Todos os artefatos da Spec `004` concluídos antes do código. |
| **II. Modularidade e API Gateway Único** | PASS | PASS | Contextos isolados em `src/modules/integracoes/` e `src/modules/notificacoes/`, 100% via `httpClient`. |
| **III. Contratos Tipados e RFC 7807** | PASS | PASS | Tipos TS/Zod derivados de `integration-openapi.yaml` e `spec007-openapi.yaml`. |
| **IV. TDD (NON-NEGOTIABLE)** | PASS | PASS | Testes unitários + integração MSW escritos RED antes da implementação. |
| **V. Segurança, RBAC e Segredos Mascarados** | PASS | PASS | Reenvio e CRUD de canais restritos a `ADMINISTRADOR`; `segredoHeader` nunca reexibido em texto puro. |
| **VI. Usabilidade Industrial** | PASS | PASS | Resumo claro de polling, badges de falha com atalho para logs filtrados e confirmação em inativação. |
| **VII. Rastreabilidade TCC** | PASS | PASS | Atualização de `docs/tcc/` + `sync-transcript` na Phase 5. |

## Project Structure

```text
src/modules/integracoes/
├── types/integracoes.types.ts
├── api/integracoesApi.ts
├── hooks/useIntegracoes.ts
└── pages/IntegracoesPage.tsx
src/modules/notificacoes/
├── types/notificacoes.types.ts
├── schemas/canaisSchemas.ts
├── api/notificacoesApi.ts
├── hooks/useNotificacoes.ts
├── components/CanalFormModal.tsx
└── pages/NotificacoesPage.tsx
tests/
├── unit/canaisSchemas.test.ts
└── integration/
    ├── integracoesMonitoramento.test.tsx
    └── notificacoesCanais.test.tsx
```

## Complexity Tracking

Nenhuma violação à `Constitution v1.0.0`.
