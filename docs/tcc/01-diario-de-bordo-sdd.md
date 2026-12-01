# Diário de Bordo SDD — `fabrica-frontend` (TCC)

Registro cronológico e auditável de cada fase executada com o **GitHub Spec Kit**, em atendimento ao **Princípio VII** da `Constitution`.

---

## 2026-12-01 — Fase 0: Instalação do GitHub Spec Kit, Governança SDD e Constitution v1.0.0

- **Branch prevista (PR #1):** `chore/sdd-base-constitution`
- **Ferramenta / Versão:** `uv 0.13.10` + `specify-cli 1.4.7.dev0` (`specify init --here --force --non-interactive --integration agy --script sh`)
- **Artefatos produzidos:**
  - `.specify/` (scripts bash, templates, manifests, workflows) e `.agents/skills/speckit-*` (9 skills oficiais SDD);
  - `.specify/memory/constitution.md` (**v1.0.0** ratificada);
  - `.gitignore` e `.gitattributes` (isolando `Reference/` e `.DS_Store` para manter histórico Git limpo);
  - `scripts/tcc-token-tracker.mjs` + `scripts/tcc-token-tracker.test.mjs` (CLI zero-dependencies para contabilização contínua de tokens e métricas por fase SDD);
  - `docs/tcc/` (`README.md`, `01-diario-de-bordo-sdd.md`, `ADR-001`, `metrics.json`, `04-metricas-consumo-e-qualidade.md`, `05-comparativo-antes-vs-sdd.md`).
- **Ambiguidades resolvidas ANTES de qualquer código de produção:**
  1. Stack oficial do frontend fechada em **React 19 + TypeScript (`strict: true`) + Vite + Tailwind CSS + Vitest / React Testing Library / MSW**, aproveitando o CORS já liberado em `http://localhost:5173` no `api-gateway` do `fabrica-backend`.
  2. Ponto único de comunicação HTTP travado no `api-gateway` (`http://localhost:8080/api/v1/...`), evitando acoplamento às portas internas (`8081`–`8085`) ou ao mock legado `system-api-mock` (Metrika).
  3. Escopo do PR #1 estritamente limitado à governança SDD (Spec-First puro, sem código de aplicação antes da Spec `001`), espelhando o primeiro marco SDD (`790f7b4`) do `fabrica-backend`.
  4. Estratégia de contabilização de tokens e evidências do TCC centralizada em `docs/tcc/` com registro estruturado (`metrics.json` + Markdown + CSV).
- **Decisões registradas:** `ADR-001` (`docs/tcc/03-registro-decisoes-adrs/ADR-001-governanca-sdd-e-stack-frontend.md`).
- **Observações críticas sobre o uso do GitHub Spec Kit:**
  - A existência de `Reference/fabrica-backend` com contratos OpenAPI 3.1 completos (`/api/v1/...`) e `api-gateway` configurado acelerou dramaticamente a definição dos 7 princípios e do roadmap de 5 Specs sem suposições sobre rotas.
  - O fluxo de perguntas estruturadas antes da ratificação evitou retrabalho de stack e alinhou a política de commits manuais e PRs por Spec desde o dia 1.
- **Próxima fase prevista:** `/speckit-specify` para a Spec `001-fundacao-auth-iam` (em nova branch `001-fundacao-auth-iam` após merge do PR #1).
