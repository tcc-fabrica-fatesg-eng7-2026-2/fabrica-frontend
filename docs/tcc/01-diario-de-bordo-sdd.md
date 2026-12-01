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

---

## 2026-12-01 — Spec `001-fundacao-auth-iam` — Fase `/speckit-specify` + Sincronização Real de Tokens

- **Branch (PR #2):** `001-fundacao-auth-iam` (criada a partir da `main` após merge do PR #1 `0ec3765`)
- **Artefatos produzidos:**
  - `.specify/feature.json` apontando para `specs/001-fundacao-auth-iam`;
  - `specs/001-fundacao-auth-iam/spec.md` (4 User Stories priorizadas P1/P2, 20 requisitos funcionais `FR-001`–`FR-020`, 7 edge cases, 4 entidades-chave, 6 critérios mensuráveis `SC-001`–`SC-006` e premissas explícitas);
  - `specs/001-fundacao-auth-iam/checklists/requirements.md` (100% dos critérios de qualidade aprovados, 0 `[NEEDS CLARIFICATION]`, sem vazamento de detalhes de implementação);
  - Evolução de `scripts/tcc-token-tracker.mjs` (+ testes em `scripts/tcc-token-tracker.test.mjs`) com subcomando `sync-transcript` (leitura direta de `input_tokens`, `output_tokens` e `cache_read_tokens` do `transcript.jsonl` com checkpoint incremental por `step_index`) e reconciliação retroativa do PR #1 para `reported`.
- **Ambiguidades resolvidas ANTES do planejamento técnico:**
  1. Tratamento de renovação concorrente de sessão (fila única compartilhada para múltiplas requisições simultâneas com token expirado).
  2. Comportamento do escopo global de filial (`filialId = "-1"`) exibido explicitamente como `Acesso Global`, versus restrição automática para administradores locais e instrumentadores.
  3. Regra de edição parcial de instrumentador: `login` protegido como somente leitura e `senha` opcional (mantendo a atual quando em branco).
  4. Módulos futuros (`Filiais e Equipamentos`, `Painel e Agendamentos`, `Certificados`, `Integrações e Notificações`) sinalizados claramente como "Em breve" no shell de navegação para evitar rotas quebradas durante entregas incrementais.
- **Próxima fase prevista:** Revisão humana de `spec.md` → `/speckit-plan` (`plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`).

---

## 2026-12-01 — Spec `001-fundacao-auth-iam` — Fase `/speckit-plan`

- **Branch (PR #2):** `001-fundacao-auth-iam`
- **Artefatos produzidos:**
  - `specs/001-fundacao-auth-iam/plan.md` (*Constitution Check* 7/7 PASS pré e pós-design, 0 violações);
  - `specs/001-fundacao-auth-iam/research.md` (decisões de cliente `fetch` + fila single-flight de refresh, `sessionStorage`, Tailwind v4, React Router + TanStack Query + RHF/Zod e Vitest + RTL + MSW v2);
  - `specs/001-fundacao-auth-iam/data-model.md` (tipos TS estritos, validações Zod, máquina de estados `AuthState` e matriz de permissões RBAC/filial);
  - `specs/001-fundacao-auth-iam/contracts/iam-frontend-contracts.yaml` (contratos HTTP `/api/v1` via `api-gateway:8080` + mapa de rotas SPA RBAC);
  - `specs/001-fundacao-auth-iam/quickstart.md` (guia de execução local, quality gates offline e cenários ponta a ponta);
  - `docs/tcc/03-registro-decisoes-adrs/ADR-002-arquitetura-base-auth-http-e-iam.md`.
- **Verificações realizadas no backend de referência:**
  - Confirmado diretamente em `api-gateway` (`HealthController.java` e `CorrelationIdFilter.java`) o endpoint público `GET /api/v1/health` (`{ status: "UP", service: "api-gateway", timestamp }`) e a propagação/exposição de `X-Correlation-Id`.
- **Próxima fase prevista:** Revisão humana de `plan.md` → `/speckit-tasks` + `/speckit-analyze`.

---

## 2026-12-01 — Spec `001-fundacao-auth-iam` — Fases `/speckit-tasks` e `/speckit-analyze`

- **Branch (PR #3):** `feat/001-fundacao-auth-iam` (a partir da `main` após merge do PR #2 `57f2a54`; artefatos de `plan` restaurados do commit `181f632` para consolidar o planejamento + tarefas antes da codificação)
- **Artefatos produzidos:**
  - `specs/001-fundacao-auth-iam/tasks.md` (**35 tarefas** em 7 fases com ordem estrita Red-Green-Refactor: Setup `T001`–`T004`, Foundational `T005`–`T011`, US1 `T012`–`T017`, US2 `T018`–`T022`, US3 `T023`–`T029`, US4 `T030`–`T032`, Polish & TCC Gates `T033`–`T035`).
- **Resultado da auditoria `/speckit-analyze`:**
  - Cobertura de requisitos: **20/20 (`100%`)** (`FR-001`–`FR-020` e `SC-003`–`SC-006`).
  - Cobertura de campos restritos (`data-model.md`): **100%** com citações explícitas `Entity.field` e 0 contradições.
  - Alinhamento com `Constitution v1.0.0`: **7/7 PASS**, **0 issues `CRITICAL` / `HIGH` / `MEDIUM`**.
- **Próxima fase prevista:** Commit de `plan` + `tasks` na branch `feat/001-fundacao-auth-iam` → `/speckit-implement` (TDD completo + PR #3).

---

## 2026-12-01 — Spec `001-fundacao-auth-iam` — Fase `/speckit-implement` (TDD Completo)

- **Branch (PR #3):** `feat/001-fundacao-auth-iam`
- **Escopo implementado (`35/35` tarefas marcadas `[X]` em `tasks.md`):**
  - **Setup & Fundação (`T001`–`T011`):** React 19 + TypeScript `strict: true` + Vite 6 + Tailwind CSS v4 + ESLint + Vitest/RTL/MSW v2; cliente HTTP central (`src/shared/http/httpClient.ts`) com `VITE_API_BASE_URL` (`http://localhost:8080`), `X-Correlation-Id`, fila *single-flight* de `POST /api/v1/auth/refresh` e normalização RFC 7807 (`ApiProblemError`); `sessionStorage` encapsulado e 10 primitivos UI acessíveis + `ToastProvider`.
  - **US1 (`T012`–`T017`):** `LoginPage` com `HealthBadge` (`GET /api/v1/health` + retry), `AuthContext` (`BOOTSTRAPPING`/`UNAUTHENTICATED`/`AUTHENTICATED`), `ProtectedRoute`, `PublicOnlyRoute` e `NotFoundPage`.
  - **US2 (`T018`–`T022`):** `AppShell` responsivo com identificação permanente de perfil/filial (`Acesso Global` para `filialId = '-1'`), módulos futuros sinalizados como "Em breve", `OverviewPage`, `ProfilePage` (leitura sem senha), `RoleGuard` e `ForbiddenPage`.
  - **US3 (`T023`–`T029`):** `InstrumentadoresPage` com paginação, busca e filtros RBAC/multi-filial, `InstrumentadorDetailModal`, `InstrumentadorFormModal` (Zod + bind RFC 7807 `422`/`409`, login readonly na edição, senha opcional, filial travada para admin local) e `ConfirmDialog` de inativação lógica com auto-inativação desabilitada.
  - **US4 (`T030`–`T032`):** Estados explícitos de carregamento, estado vazio com ação de recuperação, exibição de `X-Correlation-Id` em falhas e garantia testada de zero vazamento de credenciais em `console.*`/URLs.
- **Defeitos reais prevenidos pelo TDD antes mesmo de abrir o navegador:**
  1. Incompatibilidade de `AbortSignal` cross-realm entre `jsdom` e `fetch` nativo do Node 24 (`undici`) corrigida com `toSafeAbortSignal` em `httpClient.ts`.
  2. Duplicação do botão `Fechar menu` entre sidebar desktop e drawer mobile em `AppShell.tsx` corrigida via parâmetro `showCloseButton`.
- **Quality Gates verificados:**
  - `npm run typecheck`: PASS (`0` erros)
  - `npm run lint`: PASS (`0` erros / `0` warnings)
  - `npm test`: **26/26 PASS** (7 suítes unitárias + integração com MSW v2 em `2.70s`)
  - `npm run build`: PASS (`vite build` em `2.02s`)
  - `npm run tcc:test`: **6/6 PASS** (`32/32` testes totais)
- **Status do ADR:** `ADR-002` atualizado para **Aceito**.
- **Próxima fase prevista:** Merge do PR #3 na `main` → início da Spec `002-cadastros-equipamentos-importacao` (`/speckit-specify`).

---

## 2026-12-01 — Roadmap Completo SDD (`Specs 002–005`) + Containerização Docker Non-Root

- **Branch (PR #4):** `docs/specs-002-005-and-docker` (criada a partir da `main` `d90a1ef` após merge do PR #3)
- **Artefatos produzidos:**
  - `specs/002-cadastros-equipamentos-importacao/` (`spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/cadastros-frontend-contracts.yaml`, `quickstart.md`, `tasks.md` — 21 tarefas TDD);
  - `specs/003-painel-agendamentos-certificados/` (`spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/scheduling-frontend-contracts.yaml`, `quickstart.md`, `tasks.md` — 19 tarefas TDD);
  - `specs/004-integracoes-notificacoes/` (`spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/integracoes-notificacoes-contracts.yaml`, `quickstart.md`, `tasks.md` — 13 tarefas TDD);
  - `specs/005-hardening-observabilidade-e2e/` (`spec.md`, `checklists/requirements.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/hardening-frontend-contracts.yaml`, `quickstart.md`, `tasks.md` — 7 tarefas TDD);
  - Infraestrutura Docker de produção: `Dockerfile` (multi-stage non-root), `.dockerignore`, `infra/nginx.conf` (SPA fallback + `/healthz` + headers de segurança) e `docker-compose.yml` (`localhost:3000` → `api-gateway:8080`);
  - `docs/tcc/03-registro-decisoes-adrs/ADR-003-roadmap-completo-specs-002-005-e-docker.md`.
- **Achado crítico detectado ANTES da codificação (evidência empírica SDD):**
  - Ao cruzar todos os `@*Mapping` reais dos 5 microserviços com o `api-gateway/src/main/resources/application.yml`, identificamos que `PUT /api/v1/instrumentos/{instrumentoId}/cronograma` (pertencente ao `scheduling-service`) é sombreado pela rota `/api/v1/instrumentos/**` → `equipment-service` no gateway. O achado ficou formalmente documentado na Spec `003` e no `ADR-003` antes de qualquer código ser escrito.
- **Próxima fase prevista:** Merge do PR #4 → início incremental de `/speckit-implement` da Spec `002-cadastros-equipamentos-importacao` (PR #5).

---

## 2026-12-01 — Spec `002-cadastros-equipamentos-importacao` — Fase `/speckit-implement` (TDD Completo)

- **Branch (PR #5):** `feat/002-cadastros-equipamentos-importacao` (criada a partir da `main` `a0aff6a` após merge do PR #4)
- **Escopo implementado (`21/21` tarefas marcadas `[X]` em `tasks.md`):**
  - Extensão de `src/shared/http/httpClient.ts` para upload `FormData` sem sobrescrever `Content-Type` (mantendo JWT, `X-Correlation-Id`, refresh single-flight e RFC 7807).
  - Módulo completo `src/modules/cadastros/` com 5 APIs, 5 hooks TanStack Query, schemas Zod com validação de intervalos numéricos (`rangeInicial < rangeFinal`, `faixaUsoInicial < faixaUsoFinal`) e periodicidade condicional (`PERSONALIZADA`), e sub-abas integradas ao `AppShell` (`/cadastros/instrumentos`, `/filiais`, `/departamentos`, `/terceirizadas`, `/parametros`).
  - CRUD de Filiais (escrita exclusiva admin global, conflito `409` em dependências ativas), Departamentos, Terceirizadas, Instrumentos `AN-NR-MAN-1001` (edição liberada para `INSTRUMENTADOR` da filial; inativação exclusiva `ADMINISTRADOR`), Importação em lote `.xlsx`/`.csv` com relatório por aba/linha e Parâmetros Operacionais (com precedência Global/Filial e controle tipado por `NUMERO`/`LISTA`/`BOOLEAN`/`TEXTO`).
- **Quality Gates verificados:**
  - `npm run typecheck`: PASS (`0` erros)
  - `npm run lint`: PASS (`0` erros / `0` warnings)
  - `npm test`: **37/37 PASS** (`12/12` suítes com MSW v2 em `5.02s`)
  - `npm run build`: PASS (`2.07s`)
  - `npm run tcc:test`: **6/6 PASS** (`43/43` testes totais)
- **Próxima fase prevista:** Merge do PR #5 → `/speckit-implement` da Spec `003-painel-agendamentos-certificados` (PR #6).

---

## 2026-12-01 — Spec `003-painel-agendamentos-certificados` — Fase `/speckit-implement` (TDD Completo)

- **Branch (PR #6):** `feat/003-painel-agendamentos-certificados` (criada a partir da `main` `93a99f7` após merge do PR #5)
- **Escopo implementado (`19/19` tarefas marcadas `[X]` em `tasks.md`):**
  - Extensão de `src/shared/http/httpClient.ts` com `requestBlob` (`Authorization: Bearer`, `X-Correlation-Id`, refresh *single-flight*, extração de nome de arquivo via `Content-Disposition` e parse RFC 7807 em respostas de erro) + teste unitário em `tests/unit/httpClient.test.ts`.
  - Módulo completo `src/modules/agendamentos/` (`types`, `schemas` Zod, 3 clientes REST `painelApi`/`agendamentosApi`/`certificadosApi`, 3 hooks TanStack Query, 7 modais de fluxo e 3 páginas: `PainelVencimentosPage`, `AgendamentosPage` e `CertificadosPage`), além de atalhos diretos na `OverviewPage` e ativação das rotas `/painel`, `/agendamentos` e `/certificados` no `AppShell`.
  - **US1 (Painel & Monitoramento):** Filtros por filial/status/busca, ajuste de cronograma base (`PUT /api/v1/instrumentos/{id}/cronograma`) e disparo manual do monitoramento sob demanda (`POST /api/v1/monitoramento/executar`) com resumo de vencidos e agendamentos gerados.
  - **US2 (Agendamentos):** Criação manual (`201`/`409`), aprovação de pendentes (`PENDENTE_APROVACAO`), reenvio em caso de falha (`FALHA_INTEGRACAO`), cancelamento com motivo obrigatório (`3..500` caracteres) e ações estritamente condicionadas ao status atual.
  - **US3 (Certificados & PDF Autenticado):** Listagem, download seguro de PDF autenticado via `Bearer` + `Blob` (sem exposição de JWT em URLs), validação metrológica (`APROVADO` ou `REPROVADO` com opção `reagendarCorretiva` exibindo o ID do agendamento corretivo) e bloqueio de revalidação pós-parecer.
  - Handlers MSW v2 (`src/test/msw/schedulingHandlers.ts`) com resposta binária `application/pdf` e 4 novas suítes de testes (`schedulingSchemas`, `painelMonitoramento`, `agendamentosLifecycle`, `certificadosValidacaoPdf`).
- **Quality Gates verificados:**
  - `npm run typecheck`: PASS (`0` erros)
  - `npm run lint`: PASS (`0` erros / `0` warnings)
  - `npm test`: **43/43 PASS** (`16/16` suítes com MSW v2 em `9.88s`)
  - `npm run build`: PASS (`vite build` em `2.02s`)
  - `npm run tcc:test`: **6/6 PASS** (`49/49` testes totais)
- **Próxima fase prevista:** Merge do PR #6 → `/speckit-implement` da Spec `004-integracoes-notificacoes` (PR #7).

---

## 2026-12-01 — Spec `004-integracoes-notificacoes` — Fase `/speckit-implement` (TDD Completo)

- **Branch (PR #7):** `feat/004-integracoes-notificacoes` (stacked a partir da Spec `003` `4a67e93`)
- **Escopo implementado (`13/13` tarefas marcadas `[X]` em `tasks.md`):**
  - Módulos `src/modules/integracoes/` e `src/modules/notificacoes/` com tipos estritos alinhados diretamente aos DTOs Java reais de `integration-service` (`IntegracaoCalibracaoResponse`, `LogIntegracaoResponse`, `SincronizacaoResumoResponse`) e `notification-service` (`NotificacaoResponse`, `CanalNotificacaoRequest`, `CanalNotificacaoResponse` com `destinoSanitizado`, `possuiSegredo` e `segredoMascarado: "***"`).
  - **US1 (Integrações Terceirizadas):** `IntegracoesPage` com abas `Status de Integrações` e `Logs de Auditoria`, filtros por filial/agendamento/status/operação/sucesso e botão `Sincronizar Certificados Agora` exibindo resumo quantitativo e alerta com atalho direto para logs filtrados por `sucesso = false` quando `erros > 0`.
  - **US2 & US3 (Central de Notificações & Canais Externos):** `NotificacoesPage` com abas `Histórico de Notificações` (reenvio exclusivo de `ADMINISTRADOR` em status `FALHA`) e `Canais Externos` (`CanalFormModal` com validação condicional Zod `WEBHOOK` URL vs `EMAIL_EXTRA` e-mail, mascaramento obrigatório de segredos e inativação lógica com `ConfirmDialog`; modo somente leitura para `INSTRUMENTADOR`).
  - Promoção dos dois últimos módulos (`/integracoes` e `/notificacoes`) em `AppShell.tsx` e `App.tsx` (100% dos módulos do domínio agora ativos, removendo a seção "Em breve").
  - Handlers MSW v2 (`src/test/msw/integracoesNotificacoesHandlers.ts`) e 3 novas suítes de testes (`canaisSchemas`, `integracoesMonitoramento`, `notificacoesCanais`).
- **Defeito de contrato prevenido antes de codar via SDD:**
  - Auditoria direta em `NotificacaoResponse.java` e `CanalNotificacaoResponse.java` identificou os nomes exatos `ultimoErro`, `destinoSanitizado`, `possuiSegredo` e paginação `{ data, meta }`, eliminando qualquer divergência em runtime contra o backend real.
- **Quality Gates verificados:**
  - `npm run typecheck`: PASS (`0` erros)
  - `npm run lint`: PASS (`0` erros / `0` warnings)
  - `npm test`: **48/48 PASS** (`19/19` suítes com MSW v2)
  - `npm run build`: PASS (`vite build`)
  - `npm run tcc:test`: **6/6 PASS** (**54/54** testes totais)
- **Próxima fase prevista:** Merge dos PRs #6 e #7 → `/speckit-implement` da Spec `005-hardening-observabilidade-e2e` (PR #8).

---

## 2026-12-01 — Spec `005-hardening-observabilidade-e2e` — Fase `/speckit-implement` e Consolidação Final TCC

- **Branch (PR #8):** `feat/005-hardening-observabilidade-e2e` (criada a partir da `main` `c2dc360` após merge dos PRs #6 e #7)
- **Escopo implementado (`7/7` tarefas marcadas `[X]` em `tasks.md`):**
  - **US1 (`ErrorBoundary` & Observabilidade):** `src/shared/components/ErrorBoundary.tsx` envolvendo a raiz em `src/App.tsx` (capturando falhas de renderização sem vazar stack trace ou credenciais, com ações `Tentar novamente` e `Voltar ao início`), além do botão `"Copiar código"` com confirmação visual imediata (`Copiado!`) para `X-Correlation-Id` em `src/shared/components/ui/Alert.tsx` e testes unitários em `tests/unit/errorBoundary.test.tsx`.
  - **US2 (Containerização de Produção):** Auditoria dos artefatos Docker non-root (`Dockerfile` multi-stage `node:22-alpine` → `nginxinc/nginx-unprivileged:1.27-alpine` UID 101, `.dockerignore`, `infra/nginx.conf` com SPA fallback + `/healthz` + headers de segurança e `docker-compose.yml` porta `3000:8080`) com validação automatizada adicionada no CI (`docker-build`).
  - **US3 (CI & Regressão Ponta a Ponta):** Pipeline GitHub Actions em `.github/workflows/ci.yml` executando `npm ci`, `typecheck`, `lint`, `test`, `build`, `tcc:test` e `docker build`; e suíte de regressão contínua em `tests/integration/endToEndRegression.test.tsx` percorrendo Login → Cadastros → Painel/Monitoramento → Agendamentos → Certificados → Integrações → Notificações/Canais → Logout em uma única jornada integrada.
- **Quality Gates finais verificados:**
  - `npm run typecheck`: PASS (`0` erros)
  - `npm run lint`: PASS (`0` erros / `0` warnings)
  - `npm test`: **51/51 PASS** (`21/21` suítes unitárias + integração + regressão E2E com MSW v2)
  - `npm run build`: PASS (`vite build`)
  - `npm run tcc:test`: **6/6 PASS** (**57/57** testes totais)
- **Fechamento do Roadmap SDD (`Specs 000–005`):** 100% das 5 Specs implementadas, 100% dos endpoints dos 5 microserviços do `fabrica-backend` cobertos via `api-gateway:8080`, 0 retrabalhos de requisito pós-código e rastreabilidade completa de tokens reais consolidada em `docs/tcc/metrics.json`, `docs/tcc/metrics.csv` e `docs/tcc/04-metricas-consumo-e-qualidade.md`.
