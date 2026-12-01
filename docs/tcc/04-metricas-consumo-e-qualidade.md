# Métricas de Consumo de Tokens e Qualidade — `fabrica-frontend` (TCC)

> **Arquivo gerado automaticamente** a partir de `docs/tcc/metrics.json` por `scripts/tcc-token-tracker.mjs`.
> Última atualização: `2026-12-01T17:25:05.792Z`

## 1. Resumo Consolidado

| Indicador | Valor Acumulado |
|---|---:|
| Sessões / Marcos SDD registrados | 1 |
| Total de Prompts trocados | 2 |
| Tokens de Entrada (Input) | 16.500 |
| Tokens de Saída (Output) | 6.800 |
| Tokens em Cache (Cached — informativo) | 0 |
| Tokens de Raciocínio (Reasoning) | 2.200 |
| **Total de Tokens Computados (Input + Output + Reasoning)** | **25.500** |
| Artefatos criados/atualizados | 9 |
| Última suíte de testes registrada | 4/4 |

## 2. Consumo Acumulado por Spec

| Spec | Registros | Prompts | Input | Output | Cached | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `000-base-sdd` | 1 | 2 | 16.500 | 6.800 | 0 | 2.200 | **25.500** | 9 |

## 3. Consumo Acumulado por Fase SDD

| Fase SDD | Registros | Prompts | Input | Output | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|
| `constitution` | 1 | 2 | 16.500 | 6.800 | 2.200 | **25.500** | 9 |

## 4. Histórico Cronológico Detalhado

| Data | Spec | Fase | Modelo / Agente | Origem | Prompts | Input | Output | Cached | Reasoning | Total | Artefatos | Testes | Observações |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 2026-12-01 | `000-base-sdd` | `constitution` | Gemini (Antigravity CLI) | `estimated` | 2 | 16.500 | 6.800 | 0 | 2.200 | **25.500** | 9 | 4/4 | Instalacao oficial Spec Kit 1.4.7.dev0 (agy), Constitution v1.0.0, docs/tcc e CLI tcc-token-tracker |

## 5. Metodologia de Contabilização (Rigor Acadêmico)

- **`reported`**: valores copiados diretamente dos indicadores de uso de tokens reportados pela interface/CLI do agente ou provedor LLM na sessão.
- **`estimated`**: estimativa conservadora (~4 caracteres/token) calculada sobre prompts e artefatos quando o contador nativo não estiver disponível no momento do registro (podendo ser conciliada depois com o valor reportado).
- **Fórmula do Total Computado**: `inputTokens + outputTokens + reasoningTokens` (`cachedTokens` é mantido separado para transparência de reaproveitamento de contexto).

### Como registrar um novo marco de fase SDD

```bash
node scripts/tcc-token-tracker.mjs record \
  --spec 001-fundacao-auth-iam \
  --phase specify \
  --model "Gemini (Antigravity CLI)" \
  --estimation-mode reported \
  --prompts 2 \
  --input-tokens 14500 \
  --output-tokens 3800 \
  --cached-tokens 6000 \
  --artifacts 2 \
  --tests-total 0 \
  --tests-passed 0 \
  --notes "Especificacao funcional e checklist da Spec 001"
```

### Exportar para planilha do TCC (CSV)

```bash
node scripts/tcc-token-tracker.mjs export-csv
```
