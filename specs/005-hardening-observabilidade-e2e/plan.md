# Implementation Plan: Hardening de Produção, Observabilidade Frontend, CI e Regressão Ponta a Ponta

**Branch**: `005-hardening-observabilidade-e2e` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

## Summary

Entregar endurecimento de produção e fechamento acadêmico do `fabrica-frontend`: `ErrorBoundary` global, botão de cópia de `X-Correlation-Id` em `Alert.tsx`, containerização multi-stage non-root (`Dockerfile`, `infra/nginx.conf`, `.dockerignore`, `docker-compose.yml`), pipeline CI em `.github/workflows/ci.yml` e suíte de regressão ponta a ponta cobrindo as Specs `001`–`004`.

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), Docker multi-stage (`node:22-alpine` + `nginxinc/nginx-unprivileged:1.27-alpine`), GitHub Actions  
**Testing**: Vitest + React Testing Library + MSW v2 (`tests/integration/endToEndRegression.test.tsx`, `tests/unit/errorBoundary.test.tsx`)

## Constitution Check

| Princípio | Gate Pré-Pesquisa | Gate Pós-Design | Evidência |
|---|---|---|---|
| **I–VII** | PASS | PASS | 100% aderente à `Constitution v1.0.0`, container non-root, CI automatizado e fechamento empírico TCC. |

## Project Structure

```text
.
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── infra/
│   └── nginx.conf
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/shared/components/ErrorBoundary.tsx
└── tests/
    ├── unit/errorBoundary.test.tsx
    └── integration/endToEndRegression.test.tsx
```

## Complexity Tracking

Nenhuma violação à `Constitution v1.0.0`.
