# ADR-001 — Adoção do GitHub Spec Kit, Governança SDD e Stack do `fabrica-frontend`

- **Status:** Aceito
- **Data:** 2026-12-01
- **Contexto:** TCC — Estudo empírico de Specification-Driven Development (SDD) no Sistema de Automação de Calibração de Instrumentos (`fabrica-backend` + `fabrica-frontend`).

## Contexto

O repositório `fabrica-backend` foi construído integralmente sob SDD com o GitHub Spec Kit (`agy`), estruturado em 7 Specs (`001` a `007`) que expõem um `api-gateway` único na porta `8080` com contratos OpenAPI 3.1 sob `/api/v1/...`, erros em `application/problem+json` (RFC 7807), autenticação JWT com refresh token, RBAC (`ADMINISTRADOR` / `INSTRUMENTADOR`), isolamento por `filialId` e suporte a CORS para `http://localhost:5173` e `http://localhost:3000`.

Por outro lado, o protótipo anterior de referência (`Reference/frontend-system-api-mock`) era uma interface mockada em React 18 + JavaScript puro + CSS manual, sem testes automatizados, sem tipagem estática e acoplada diretamente ao domínio do sistema legado/terceirizado **Metrika** (`localhost:8000`), não refletindo os fluxos reais da fábrica (`AN-NR-MAN-1001`, agendamentos, validações metrológicas, integrações e notificações).

## Decisão

1. **Instalação Oficial do GitHub Spec Kit:** Instalar `uv` + `specify-cli` (`1.4.7.dev0`) e inicializar o repositório com `specify init --here --force --non-interactive --integration agy --script sh`, ratificando a `Constitution v1.0.0` antes de qualquer código de produção (PR #1 dedicado à governança SDD).
2. **Stack Técnica do Frontend:** Adotar **React 19 + TypeScript (`strict: true`) + Vite 6+ + Tailwind CSS + `lucide-react`**, complementados por **React Router**, **TanStack Query**, **React Hook Form + Zod**, e suíte TDD baseada em **Vitest + React Testing Library + `@testing-library/user-event` + MSW (Mock Service Worker)**.
3. **Ponto Único de Integração:** Consumir exclusivamente o `api-gateway` (`VITE_API_BASE_URL`, padrão `http://localhost:8080`) com contratos TypeScript derivados dos OpenAPI 3.1 oficiais do backend e propagação de `X-Correlation-Id`.
4. **Fatiamento em 5 Specs / Pull Requests Incrementais:**
   - `001-fundacao-auth-iam`
   - `002-cadastros-equipamentos-importacao`
   - `003-painel-agendamentos-certificados`
   - `004-integracoes-notificacoes`
   - `005-hardening-observabilidade-e2e`
5. **Rastreabilidade Acadêmica e Contabilização de Tokens:** Manter `docs/tcc/` versionado neste repositório com `scripts/tcc-token-tracker.mjs` (zero dependências externas) para consolidar tokens consumidos, prompts, artefatos e testes em `metrics.json`, `04-metricas-consumo-e-qualidade.md` e `metrics.csv`.

## Alternativas Consideradas

- **Reaproveitar diretamente `Reference/frontend-system-api-mock` (JS + CSS puro):** Rejeitada porque o modelo de domínio pertence ao sistema externo Metrika (pessoas/clientes/catálogos Django Admin) e carece de TypeScript, roteamento formal e testes automatizados.
- **Next.js (App Router):** Rejeitada na v1 porque o sistema é um painel interno autenticado atrás do `api-gateway` Spring Cloud Gateway, onde uma SPA Vite + React 19 oferece menor complexidade operacional, build instantâneo e testes determinísticos via Vitest + MSW sem camada extra de SSR/BFF.
- **Manter métricas apenas manualmente em Markdown:** Rejeitada em favor de `metrics.json` + CLI `tcc-token-tracker.mjs`, eliminando erros de soma manual e permitindo exportação direta para CSV nos gráficos do TCC.

## Consequências

- **Positivas:** Paridade metodológica rigorosa com `fabrica-backend`; tipagem de ponta a ponta contra contratos `/api/v1`; TDD viável offline via MSW; rastreabilidade auditável de tokens por fase SDD; histórico de Pull Requests limpo para apresentação na banca.
- **Trade-offs:** Exige disciplina de atualizar `spec.md`, `plan.md`, `tasks.md` e rodar o tracker de tokens a cada marco antes de abrir o PR.
