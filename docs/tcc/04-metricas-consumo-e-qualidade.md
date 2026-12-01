# Métricas de Consumo de Tokens e Qualidade — `fabrica-frontend` (TCC)

> **Arquivo gerado automaticamente** a partir de `docs/tcc/metrics.json` por `scripts/tcc-token-tracker.mjs`.
> Última atualização: `2026-12-01T22:15:26.046Z`

## 1. Resumo Consolidado

| Indicador | Valor Acumulado |
|---|---:|
| Sessões / Marcos SDD registrados | 10 |
| Total de Prompts trocados | 13 |
| Tokens de Entrada (Input) | 1.995.587 |
| Tokens de Saída (Output) | 380.690 |
| Tokens em Cache (Cached — informativo) | 33.381.871 |
| Tokens de Raciocínio (Reasoning) | 0 |
| **Total de Tokens Computados (Input + Output + Reasoning)** | **2.376.277** |
| Artefatos criados/atualizados | 210 |
| Última suíte de testes registrada | 57/57 |

## 2. Consumo Acumulado por Spec

| Spec | Registros | Prompts | Input | Output | Cached | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `000-base-sdd` | 1 | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 |
| `001-fundacao-auth-iam` | 4 | 6 | 660.697 | 126.510 | 13.625.982 | 0 | **787.207** | 67 |
| `002-005-roadmap-docker` | 1 | 2 | 171.367 | 46.228 | 3.929.600 | 0 | **217.595** | 38 |
| `002-cadastros-equipamentos-importacao` | 1 | 1 | 88.482 | 61.853 | 7.110.933 | 0 | **150.335** | 35 |
| `003-painel-agendamentos-certificados` | 1 | 1 | 590.625 | 50.067 | 3.554.929 | 0 | **640.692** | 30 |
| `004-integracoes-notificacoes` | 1 | 1 | 252.799 | 50.894 | 2.232.316 | 0 | **303.693** | 20 |
| `005-hardening-observabilidade-e2e` | 1 | 1 | 42.611 | 13.269 | 1.747.945 | 0 | **55.880** | 11 |

## 3. Consumo Acumulado por Fase SDD

| Fase SDD | Registros | Prompts | Input | Output | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|
| `constitution` | 1 | 1 | 189.006 | 31.869 | 0 | **220.875** | 9 |
| `specify` | 1 | 2 | 153.412 | 25.424 | 0 | **178.836** | 6 |
| `plan` | 2 | 4 | 218.539 | 66.168 | 0 | **284.707** | 45 |
| `tasks` | 1 | 1 | 55.283 | 16.500 | 0 | **71.783** | 2 |
| `implement` | 5 | 5 | 1.379.347 | 240.729 | 0 | **1.620.076** | 148 |

## 4. Histórico Cronológico Detalhado

| Data | Spec | Fase | Modelo / Agente | Origem | Prompts | Input | Output | Cached | Reasoning | Total | Artefatos | Testes | Observações |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 2026-12-01 | `000-base-sdd` | `constitution` | Gemini (Antigravity CLI) | `reported` | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 | 4/4 | PR #1 reconciliado com tokens reais (Spec Kit 1.4.7.dev0, Constitution v1.0.0, docs/tcc) |
| 2026-12-01 | `001-fundacao-auth-iam` | `specify` | Gemini (Antigravity CLI) | `reported` | 2 | 153.412 | 25.424 | 1.523.205 | 0 | **178.836** | 6 | 6/6 | Spec 001 (spec.md + checklist) + upgrade sync-transcript no token tracker |
| 2026-12-01 | `001-fundacao-auth-iam` | `plan` | Gemini (Antigravity CLI) | `reported` | 2 | 47.172 | 19.940 | 1.949.773 | 0 | **67.112** | 7 | 6/6 | Plano tecnico, research, data-model, contratos OpenAPI/SPA, quickstart e ADR-002 da Spec 001 |
| 2026-12-01 | `001-fundacao-auth-iam` | `tasks` | Gemini (Antigravity CLI) | `reported` | 1 | 55.283 | 16.500 | 1.792.798 | 0 | **71.783** | 2 | 6/6 | tasks.md TDD (35 tarefas) validado por speckit-analyze (20/20 FRs, 0 CRITICAL/HIGH) |
| 2026-12-01 | `001-fundacao-auth-iam` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 404.830 | 64.646 | 8.360.206 | 0 | **469.476** | 52 | 32/32 | Implementacao TDD completa da Spec 001 (35/35 tasks, 26 Vitest/RTL/MSW + 6 tracker CLI, typecheck/lint/build OK) |
| 2026-12-01 | `002-005-roadmap-docker` | `plan` | Gemini (Antigravity CLI) | `reported` | 2 | 171.367 | 46.228 | 3.929.600 | 0 | **217.595** | 38 | 32/32 | Specs completas 002, 003, 004 e 005 (32 docs SDD cobrindo 100% dos endpoints) + Dockerfile non-root, Nginx, docker-compose.yml e ADR-003 |
| 2026-12-01 | `002-cadastros-equipamentos-importacao` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 88.482 | 61.853 | 7.110.933 | 0 | **150.335** | 35 | 43/43 | Implementacao TDD completa da Spec 002 (21/21 tasks, 37 Vitest/RTL/MSW + 6 CLI, typecheck/lint/build OK) |
| 2026-12-01 | `003-painel-agendamentos-certificados` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 590.625 | 50.067 | 3.554.929 | 0 | **640.692** | 30 | 49/49 | Implementacao TDD completa da Spec 003 (19/19 tasks, Painel, Agendamentos, Certificados e PDF Blob) |
| 2026-12-01 | `004-integracoes-notificacoes` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 252.799 | 50.894 | 2.232.316 | 0 | **303.693** | 20 | 54/54 | Implementacao TDD completa da Spec 004 (13/13 tasks, Integracoes Metrika/ERP, Notificacoes e Canais Externos) |
| 2026-12-01 | `005-hardening-observabilidade-e2e` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 42.611 | 13.269 | 1.747.945 | 0 | **55.880** | 11 | 57/57 | Implementacao TDD completa da Spec 005 (7/7 tasks: ErrorBoundary, copia X-Correlation-Id, CI GitHub Actions com Docker build, regressao E2E e consolidacao final TCC) |

## 5. Metodologia de Contabilização (Rigor Acadêmico)

- **`reported`**: valores extraídos diretamente dos logs reais do agente (`transcript.jsonl` via `sync-transcript`) ou dos indicadores de uso de tokens reportados pela interface/CLI.
- **`estimated`**: estimativa conservadora (~4 caracteres/token) usada apenas quando o log real não estiver disponível (reconciliável posteriormente via `sync-transcript --reconcile`).
- **Fórmula do Total Computado**: `inputTokens + outputTokens + reasoningTokens` (`cachedTokens` é mantido separado para transparência de reaproveitamento de contexto).

### Sincronizar tokens reais automaticamente do `transcript.jsonl`

```bash
node scripts/tcc-token-tracker.mjs sync-transcript \
  --transcript "<caminho>/transcript.jsonl" \
  --spec 001-fundacao-auth-iam \
  --phase specify \
  --model "Gemini (Antigravity CLI)" \
  --artifacts 3 \
  --tests-total 7 \
  --tests-passed 7 \
  --notes "Especificacao funcional e checklist da Spec 001"
```

### Exportar para planilha do TCC (CSV)

```bash
node scripts/tcc-token-tracker.mjs export-csv
```
