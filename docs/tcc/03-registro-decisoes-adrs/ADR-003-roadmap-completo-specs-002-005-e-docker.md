# ADR-003 — Especificação Completa do Roadmap (`Specs 002–005`) e Containerização Non-Root

- **Status:** Aceito
- **Data:** 2026-12-01
- **Contexto:** Planejamento consolidado de todos os módulos restantes do `fabrica-frontend` para cobrir 100% dos endpoints REST do `fabrica-backend` e antecipação do empacotamento Docker de produção.

## Decisão

1. **Especificação Prévia Integral (Specs `002` a `005`):** Criar antecipadamente todos os artefatos SDD (`spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/*.yaml`, `quickstart.md` e `tasks.md` TDD) para os 4 blocos restantes antes da implementação incremental em PRs dedicados:
   - `002-cadastros-equipamentos-importacao` (`equipment-service`: Filiais, Departamentos, Terceirizadas, Instrumentos `AN-NR-MAN-1001`, Importação `.xlsx`/`.csv`, Parâmetros)
   - `003-painel-agendamentos-certificados` (`scheduling-service` + proxy PDF do `integration-service`: Painel de Vencimentos, Cronograma, Monitoramento, Agendamentos Saga, Validação Metrológica com `reagendarCorretiva` e PDF via `Bearer` + `Blob`)
   - `004-integracoes-notificacoes` (`integration-service` + `notification-service`: Status/Logs Metrika, Polling sob demanda, Histórico/Reenvio de Notificações e Canais Externos com segredo mascarado)
   - `005-hardening-observabilidade-e2e` (`ErrorBoundary`, cópia de `X-Correlation-Id`, Docker non-root, GitHub Actions CI e suíte de regressão E2E)
2. **Containerização Multi-Stage Non-Root Antecipada:** Entregar `Dockerfile` (`node:22-alpine` → `nginxinc/nginx-unprivileged:1.27-alpine`, UID `101`, porta interna `8080`), `.dockerignore`, `infra/nginx.conf` (SPA fallback + `/healthz` + security headers) e `docker-compose.yml` expondo `http://localhost:3000` (já liberada no CORS do `api-gateway:8080`).
3. **Achado Arquitetural Registrado Antes da Codificação:** A auditoria cruzada entre os controllers do `scheduling-service` e `api-gateway/application.yml` detectou que `PUT /api/v1/instrumentos/{instrumentoId}/cronograma` colide com a rota genérica `/api/v1/instrumentos/**` → `equipment-service` no backend, ficando documentado na Spec `003` para ajuste prévio no `api-gateway`.

## Consequências

- **Positivas:** Visão ponta a ponta de 100% dos contratos do backend antes de implementar cada PR incremental; frontend já executável em container Docker desde a Spec `001`; registro empírico concreto no TCC de detecção precoce de falha de integração via SDD.
