# Documentação Empírica do TCC — `fabrica-frontend` (SDD)

Este diretório centraliza a rastreabilidade acadêmica exigida pelo **Princípio VII** da [Constitution v1.0.0](../../.specify/memory/constitution.md), mantendo paridade metodológica com a documentação produzida no `fabrica-backend`.

## Estrutura dos Artefatos

| Arquivo / Pasta | Finalidade |
|---|---|
| `01-diario-de-bordo-sdd.md` | Registro cronológico de todas as fases do GitHub Spec Kit (`constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `implement`), comandos, ambiguidades detectadas e lições aprendidas. |
| `03-registro-decisoes-adrs/` | Architecture Decision Records (ADRs) justificando escolhas técnicas, stack, governança e emendas à `Constitution`. |
| `04-metricas-consumo-e-qualidade.md` | Relatório consolidado (gerado automaticamente a partir de `metrics.json`) com tokens consumidos por Spec e por fase SDD, prompts, artefatos e cobertura de testes. |
| `metrics.json` e `metrics.csv` | Base estruturada e planilha exportável para gráficos e tabelas do TCC. |
| `05-comparativo-antes-vs-sdd.md` | Análise comparativa entre o protótipo anterior sem SDD (`Reference/frontend-system-api-mock`) e o `fabrica-frontend` conduzido via Spec-Driven Development. |

## Contabilização de Tokens e Métricas (`scripts/tcc-token-tracker.mjs`)

Ao final de cada fase do Spec Kit, registre os números da sessão (preferencialmente com `--estimation-mode reported` usando os totais exibidos pelo agente/chat, ou `estimated` quando não disponíveis):

```bash
node scripts/tcc-token-tracker.mjs record \
  --spec 001-fundacao-auth-iam \
  --phase specify \
  --model "Gemini (Antigravity CLI)" \
  --estimation-mode reported \
  --prompts 2 \
  --input-tokens 12000 \
  --output-tokens 3500 \
  --cached-tokens 4000 \
  --artifacts 2 \
  --tests-total 0 \
  --tests-passed 0 \
  --notes "Especificacao funcional e checklist de requisitos"

# Exportar CSV para planilhas/graficos do TCC
node scripts/tcc-token-tracker.mjs export-csv
```

Para validar o utilitário de contabilização:

```bash
node --test scripts/tcc-token-tracker.test.mjs
```
