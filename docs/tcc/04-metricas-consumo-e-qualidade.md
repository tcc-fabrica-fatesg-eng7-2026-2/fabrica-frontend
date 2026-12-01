# Métricas de Consumo de Tokens e Qualidade — `fabrica-frontend` (TCC)

> **Arquivo gerado automaticamente** a partir de `docs/tcc/metrics.json` por `scripts/tcc-token-tracker.mjs`.
> Última atualização: `2026-12-01T18:20:15.740Z`

## 1. Resumo Consolidado

| Indicador | Valor Acumulado |
|---|---:|
| Sessões / Marcos SDD registrados | 5 |
| Total de Prompts trocados | 7 |
| Tokens de Entrada (Input) | 849.703 |
| Tokens de Saída (Output) | 158.379 |
| Tokens em Cache (Cached — informativo) | 14.806.148 |
| Tokens de Raciocínio (Reasoning) | 0 |
| **Total de Tokens Computados (Input + Output + Reasoning)** | **1.008.082** |
| Artefatos criados/atualizados | 76 |
| Última suíte de testes registrada | 32/32 |

## 2. Consumo Acumulado por Spec

| Spec | Registros | Prompts | Input | Output | Cached | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `000-base-sdd` | 1 | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 |
| `001-fundacao-auth-iam` | 4 | 6 | 660.697 | 126.510 | 13.625.982 | 0 | **787.207** | 67 |

## 3. Consumo Acumulado por Fase SDD

| Fase SDD | Registros | Prompts | Input | Output | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|
| `constitution` | 1 | 1 | 189.006 | 31.869 | 0 | **220.875** | 9 |
| `specify` | 1 | 2 | 153.412 | 25.424 | 0 | **178.836** | 6 |
| `plan` | 1 | 2 | 47.172 | 19.940 | 0 | **67.112** | 7 |
| `tasks` | 1 | 1 | 55.283 | 16.500 | 0 | **71.783** | 2 |
| `implement` | 1 | 1 | 404.830 | 64.646 | 0 | **469.476** | 52 |

## 4. Histórico Cronológico Detalhado

| Data | Spec | Fase | Modelo / Agente | Origem | Prompts | Input | Output | Cached | Reasoning | Total | Artefatos | Testes | Observações |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 2026-12-01 | `000-base-sdd` | `constitution` | Gemini (Antigravity CLI) | `reported` | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 | 4/4 | PR #1 reconciliado com tokens reais (Spec Kit 1.4.7.dev0, Constitution v1.0.0, docs/tcc) |
| 2026-12-01 | `001-fundacao-auth-iam` | `specify` | Gemini (Antigravity CLI) | `reported` | 2 | 153.412 | 25.424 | 1.523.205 | 0 | **178.836** | 6 | 6/6 | Spec 001 (spec.md + checklist) + upgrade sync-transcript no token tracker |
| 2026-12-01 | `001-fundacao-auth-iam` | `plan` | Gemini (Antigravity CLI) | `reported` | 2 | 47.172 | 19.940 | 1.949.773 | 0 | **67.112** | 7 | 6/6 | Plano tecnico, research, data-model, contratos OpenAPI/SPA, quickstart e ADR-002 da Spec 001 |
| 2026-12-01 | `001-fundacao-auth-iam` | `tasks` | Gemini (Antigravity CLI) | `reported` | 1 | 55.283 | 16.500 | 1.792.798 | 0 | **71.783** | 2 | 6/6 | tasks.md TDD (35 tarefas) validado por speckit-analyze (20/20 FRs, 0 CRITICAL/HIGH) |
| 2026-12-01 | `001-fundacao-auth-iam` | `implement` | Gemini (Antigravity CLI) | `reported` | 1 | 404.830 | 64.646 | 8.360.206 | 0 | **469.476** | 52 | 32/32 | Implementacao TDD completa da Spec 001 (35/35 tasks, 26 Vitest/RTL/MSW + 6 tracker CLI, typecheck/lint/build OK) |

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
