# Métricas de Consumo de Tokens e Qualidade — `fabrica-frontend` (TCC)

> **Arquivo gerado automaticamente** a partir de `docs/tcc/metrics.json` por `scripts/tcc-token-tracker.mjs`.
> Última atualização: `2026-12-01T17:37:30.654Z`

## 1. Resumo Consolidado

| Indicador | Valor Acumulado |
|---|---:|
| Sessões / Marcos SDD registrados | 2 |
| Total de Prompts trocados | 3 |
| Tokens de Entrada (Input) | 342.418 |
| Tokens de Saída (Output) | 57.293 |
| Tokens em Cache (Cached — informativo) | 2.703.371 |
| Tokens de Raciocínio (Reasoning) | 0 |
| **Total de Tokens Computados (Input + Output + Reasoning)** | **399.711** |
| Artefatos criados/atualizados | 15 |
| Última suíte de testes registrada | 6/6 |

## 2. Consumo Acumulado por Spec

| Spec | Registros | Prompts | Input | Output | Cached | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `000-base-sdd` | 1 | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 |
| `001-fundacao-auth-iam` | 1 | 2 | 153.412 | 25.424 | 1.523.205 | 0 | **178.836** | 6 |

## 3. Consumo Acumulado por Fase SDD

| Fase SDD | Registros | Prompts | Input | Output | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|
| `constitution` | 1 | 1 | 189.006 | 31.869 | 0 | **220.875** | 9 |
| `specify` | 1 | 2 | 153.412 | 25.424 | 0 | **178.836** | 6 |

## 4. Histórico Cronológico Detalhado

| Data | Spec | Fase | Modelo / Agente | Origem | Prompts | Input | Output | Cached | Reasoning | Total | Artefatos | Testes | Observações |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 2026-12-01 | `000-base-sdd` | `constitution` | Gemini (Antigravity CLI) | `reported` | 1 | 189.006 | 31.869 | 1.180.166 | 0 | **220.875** | 9 | 4/4 | PR #1 reconciliado com tokens reais (Spec Kit 1.4.7.dev0, Constitution v1.0.0, docs/tcc) |
| 2026-12-01 | `001-fundacao-auth-iam` | `specify` | Gemini (Antigravity CLI) | `reported` | 2 | 153.412 | 25.424 | 1.523.205 | 0 | **178.836** | 6 | 6/6 | Spec 001 (spec.md + checklist) + upgrade sync-transcript no token tracker |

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
