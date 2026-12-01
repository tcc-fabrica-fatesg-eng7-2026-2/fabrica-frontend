# Comparativo Empírico — Protótipo Anterior (Sem SDD) vs. `fabrica-frontend` (Com SDD)

Este documento registra a linha de base comparativa para o TCC, contrastando o desenvolvimento exploratório anterior (`Reference/frontend-system-api-mock`) com a abordagem **Spec-Driven Development (GitHub Spec Kit)** adotada em `fabrica-frontend`.

## 1. Matriz Comparativa (Baseline Inicial)

| Dimensão Avaliada | Protótipo Mock Anterior (`Reference/frontend-system-api-mock`) | `fabrica-frontend` (SDD + GitHub Spec Kit) |
|---|---|---|
| **Governança / Constituição** | Inexistente (decisões implícitas no código) | `Constitution v1.0.0` com 7 princípios normativos e *Constitution Check* por `plan.md` |
| **Especificação prévia** | Inventário de descoberta do legado Metrika, sem critérios Given/When/Then ou `tasks.md` | `spec.md`, `plan.md`, `data-model.md`, `contracts/`, `tasks.md` e validação `/speckit-analyze` antes de codar |
| **Domínio atendido** | Sistema externo terceirizado (Metrika / Django Admin) | Domínio industrial real da fábrica (`fabrica-backend` via `api-gateway:8080` + planilha `AN-NR-MAN-1001`) |
| **Tipagem e Contratos** | JavaScript sem verificação estática (`src/services/api.js`) | TypeScript `strict: true` + Zod derivados dos OpenAPI 3.1 `/api/v1/...` + normalização RFC 7807 |
| **Cobertura de Testes (TDD)** | 0 testes automatizados (`package.json` sem runner de testes) | TDD obrigatório (Red-Green-Refactor) com Vitest + React Testing Library + MSW |
| **Segurança & Multi-Tenant** | Login básico sem RBAC granular nem isolamento por `filialId` | JWT + Refresh automático, proteção de rotas por RBAC (`ADMINISTRADOR` / `INSTRUMENTADOR`), escopo `filialId` e download PDF autenticado via `Blob` |
| **Rastreabilidade de Custo (Tokens)** | Não mensurada | Contabilização contínua por Spec e fase via `scripts/tcc-token-tracker.mjs` (`metrics.json` + CSV + Markdown) |
| **Estratégia de Entrega Git** | Commits ad-hoc no repositório do mock | Branches dedicadas e Pull Requests incrementais por marco SDD (`PR #1` governança + Specs `001` a `005`) |

## 2. Evolução Quantitativa por Spec (Atualizar a cada PR)

| Marco / Spec | PR | Artefatos SDD | Testes Automatizados (Pass/Total) | Retrabalhos de Requisito Detectados Pós-Código | Observações Empíricas |
|---|---:|---:|---:|---:|---|
| `000-base-sdd` (Governança + Constitution v1.0.0) | #1 | 6 docs TCC + Constitution + CLI | 4/4 (CLI tracker) | 0 | Alinhamento prévio de stack, escopo e token tracker antes de qualquer código de UI |
| `001-fundacao-auth-iam` | #2 + #3 | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (35), ADR-002 | 32/32 (26 Vitest/RTL/MSW + 6 CLI) | 0 | TDD capturou 2 defeitos reais antes de testes manuais (`AbortSignal` cross-realm e botão duplicado no drawer); 100% aderente ao OpenAPI IAM/Gateway |
| `002-cadastros-equipamentos-importacao` | #4 + #5 | Spec, Plan, Data Model, Contracts, Tasks (21), Módulo Cadastros + Importação AN-NR-MAN-1001 | 43/43 (37 Vitest/RTL/MSW + 6 CLI) | 0 | 100% dos endpoints do `equipment-service` + upload `FormData` + RBAC multi-filial + 0 erros de lint/typecheck na 1ª passada |
| `003-painel-agendamentos-certificados` | #4 + #6 | Spec, Plan, Data Model, Contracts, Tasks (19), Painel + Monitoramento + Agendamentos + Certificados PDF Blob | 49/49 (43 Vitest/RTL/MSW + 6 CLI) | 0 | 100% dos endpoints do `scheduling-service` + `requestBlob` com `Bearer` + zero exposição de JWT em URLs + 0 erros de lint/typecheck na 1ª passada |
| `004-integracoes-notificacoes` | #4 + #7 | Spec, Plan, Data Model, Contracts, Tasks (13), Integrações Metrika/ERP + Notificações + Canais Externos | 54/54 (48 Vitest/RTL/MSW + 6 CLI) | 0 | 100% dos endpoints de `integration-service` e `notification-service` + zero segredos expostos (`***` e query sanitizada) + 100% dos módulos do `AppShell` ativos |
| `005-hardening-observabilidade-e2e` | #4 + #8 | Spec, Plan, Data Model, Contracts, Tasks (7), Docker Non-Root, `ErrorBoundary`, Cópia `X-Correlation-Id`, CI GitHub Actions e Regressão E2E | 57/57 (51 Vitest/RTL/MSW + 6 CLI) | 0 | Fechamento de produção + pipeline CI com build Docker + regressão contínua percorrendo Specs `001`–`004` em uma única jornada |
