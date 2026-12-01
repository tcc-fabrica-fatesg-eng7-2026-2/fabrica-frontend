# Fabrica Frontend — Sistema de Automação de Calibração de Instrumentos Constitution

## Core Principles

### I. Spec-First Obrigatório (SDD — NON-NEGOTIABLE)
Nenhuma funcionalidade, tela, componente de domínio, integração HTTP ou refatoração de código de produção PODE ser iniciada sem que exista uma especificação aprovada em `specs/<NNN>-<feature>/` contendo, no mínimo, `spec.md`, `plan.md`, `data-model.md`, `contracts/` e `tasks.md`. O código DEVE derivar dos artefatos de especificação, e qualquer alteração de requisito durante a implementação DEVE atualizar primeiro a especificação antes de modificar o código.

*Rationale*: Este repositório compõe o estudo empírico do TCC sobre a eficácia do Specification-Driven Development (SDD); manter a especificação como fonte primária de verdade garante previsibilidade, redução de ambiguidades e rastreabilidade comparável ao `fabrica-backend`.

### II. Arquitetura Modular por Domínio e Ponto Único via API Gateway
Toda comunicação HTTP do frontend DEVE passar exclusivamente pelo `api-gateway` do `fabrica-backend` (configurável via `VITE_API_BASE_URL`, padrão `http://localhost:8080`), sendo PROIBIDO chamar diretamente as portas internas dos microserviços (`8081`–`8085`) ou o sistema legado/mock externo (`system-api-mock` / Metrika). O código-fonte DEVE organizar-se em módulos de domínio desacoplados e espelhados nos contextos do backend (`iam`, `cadastros`, `agendamentos`, `integracoes`, `notificacoes`), além de uma camada técnica compartilhada sem regras de negócio (`shared/`).

*Rationale*: Preserva o desacoplamento entre interface e topologia interna dos microserviços, mantém paridade arquitetural com o DDD do backend e facilita evolução e testes isolados por módulo.

### III. Contratos Tipados Explícitos e Tratamento Padronizado RFC 7807
Todos os payloads de requisição e resposta das rotas `/api/v1/...` consumidas DEVEM ser modelados em TypeScript estrito (`strict: true`, proibindo uso injustificado de `any`) a partir dos contratos OpenAPI 3.1 oficiais do `fabrica-backend` e documentados em `specs/<NNN>/contracts/`. Toda falha retornada no formato `application/problem+json` (RFC 7807) DEVE ser normalizada pelo cliente HTTP central, exibindo mensagens acionáveis por campo ou alerta global e preservando o cabeçalho `X-Correlation-Id` para correlação com a observabilidade OpenTelemetry do backend.

*Rationale*: Contratos tipados e normalização consistente de erros eliminam divergências silenciosas entre frontend e backend e tornam falhas de negócio diagnosticáveis em produção e demonstrações do TCC.

### IV. Test-First Guiado pela Especificação (TDD — NON-NEGOTIABLE)
Todo critério de aceitação descrito em formato Given/When/Then em `spec.md` DEVE possuir ao menos um teste automatizado correspondente (unitário, de contrato ou de integração de componente com Vitest + React Testing Library + Mock Service Worker simulando os contratos `/api/v1`). Os testes DEVEM ser escritos e executados no estado vermelho antes da implementação da funcionalidade (ciclo Red-Green-Refactor) e a validação completa (`npm run typecheck`, `npm run lint`, `npm test` e `npm run build`) DEVE passar integralmente antes de qualquer commit de conclusão de tarefa.

*Rationale*: Garante rastreabilidade direta entre requisitos especificados e comportamento verificado na interface, validando a hipótese empírica do TCC sobre qualidade e escrita de testes guiada por SDD.

### V. Segurança Frontend, RBAC e Isolamento Multi-Tenant
Todas as rotas de negócio DEVEM exigir sessão autenticada via JWT emitido pelo `iam-service`, com renovação automática transparente via `POST /api/v1/auth/refresh` em expiração de `accessToken` e limpeza segura de sessão em caso de revogação ou usuário inativo. A interface DEVE aplicar proteção de rotas e visibilidade de ações por RBAC (`ADMINISTRADOR` vs `INSTRUMENTADOR`), respeitar o escopo lógico de filial (`filialId`) retornado por `/api/v1/auth/me` e NUNCA expor tokens ou senhas em logs do navegador, parâmetros de query string ou URLs (downloads autenticados de certificados PDF DEVEM utilizar requisição `Bearer` + `Blob`).

*Rationale*: Assegura aderência às regras de segurança e auditoria metrológica já impostas pelo backend, evitando vazamento de credenciais ou confusão operacional entre unidades fabris.

### VI. Usabilidade Industrial, Acessibilidade e Alinhamento AN-NR-MAN-1001
A interface DEVE atender às necessidades operacionais do domínio metrológico industrial: destaque inequívoco para instrumentos vencidos/a vencer, níveis de criticidade (`PCC`, `PPRO`, `Norma`, `Controle`), rigor no parecer técnico de validação de certificados (`APROVADO`/`REPROVADO` com suporte a reagendamento corretivo) e cobertura fiel dos campos e importação em lote da planilha `AN-NR-MAN-1001` (`.xlsx`/`.csv`). Toda tela DEVE implementar estados explícitos de carregamento, lista vazia, erro recuperável e confirmação para ações destrutivas ou críticas, com layout responsivo e práticas essenciais de acessibilidade (HTML semântico, rótulos associados, contraste adequado e operação via teclado).

*Rationale*: Garante que o sistema seja utilizável em contexto industrial real e demonstrável com clareza na banca do TCC, superando limitações do protótipo legado.

### VII. Rastreabilidade Acadêmica Contínua e Contabilização de Tokens (TCC)
Toda execução de fase do GitHub Spec Kit (`constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `implement`) DEVE gerar atualização versionada em `docs/tcc/` (`01-diario-de-bordo-sdd.md`, `03-registro-decisoes-adrs/`, `04-metricas-consumo-e-qualidade.md` e `05-comparativo-antes-vs-sdd.md`). O consumo de tokens das interações de chat/agente, contagem de prompts, artefatos gerados e métricas de testes DEVEM ser registrados sistematicamente por fase através do utilitário `scripts/tcc-token-tracker.mjs`, mantendo a base estruturada `docs/tcc/metrics.json` sincronizada com os relatórios Markdown.

*Rationale*: Viabiliza coleta empírica contínua, auditável e reproduzível de custo em tokens, esforço e qualidade ao longo de todo o desenvolvimento orientado a especificações do TCC.

## Technical Stack & Architectural Constraints

- **Runtime e Gerenciamento de Pacotes:** Node.js 22+ / 24 LTS com `npm` e `package-lock.json` versionado.
- **Framework e Linguagem:** React 19 + TypeScript (`strict: true`) + Vite 6+ (porta local padrão `5173`, já autorizada no CORS do `api-gateway`).
- **Estilização e Ícones:** Tailwind CSS + `lucide-react`, adotando design limpo de painel industrial corporativo evoluído a partir da referência visual em `Reference/frontend-system-api-mock`.
- **Roteamento, Dados e Formulários:** React Router + TanStack Query (cache e sincronização de estado remoto) + React Hook Form + Zod (validação tipada coerente com os contratos OpenAPI).
- **Testes e Qualidade:** Vitest + React Testing Library + `@testing-library/user-event` + MSW (Mock Service Worker) para testes determinísticos sem dependência de backend em execução; ESLint + TypeScript (`tsc --noEmit`) + GitHub Actions CI.
- **Integração com o Backend:** Ponto único via `api-gateway` (`http://localhost:8080/api/v1/...`), com suporte a `Authorization: Bearer`, `X-Correlation-Id`, `Idempotency-Key` e `Content-Disposition` para download de PDFs.
- **Escopo v1 (Acadêmico — Roadmap de Specs):**
  - `001-fundacao-auth-iam`: scaffold React 19/TS/Vite/Tailwind/Vitest/MSW, cliente HTTP central (JWT, refresh, RFC 7807, `X-Correlation-Id`), telas de login/sessão, shell de navegação RBAC/multi-filial e CRUD de Instrumentadores (`/api/v1/auth/**`, `/api/v1/instrumentadores/**`).
  - `002-cadastros-equipamentos-importacao`: gestão de Filiais, Departamentos/Áreas, Empresas Terceirizadas, Parâmetros Globais/por Filial, CRUD completo de Instrumentos (`AN-NR-MAN-1001`) e importação em lote `.xlsx`/`.csv` (`/api/v1/filiais/**`, `/api/v1/departamentos/**`, `/api/v1/terceirizadas/**`, `/api/v1/instrumentos/**`, `/api/v1/parametros/**`).
  - `003-painel-agendamentos-certificados`: Painel executivo/operacional, Monitoramento de vencimentos e disparo de varredura, ciclo de vida de Agendamentos (aprovação, reprovação, cancelamento), gestão e validação metrológica de Certificados (`APROVADO`/`REPROVADO` + `reagendarCorretiva`) e download autenticado de PDF (`/api/v1/painel/**`, `/api/v1/monitoramento/**`, `/api/v1/agendamentos/**`, `/api/v1/certificados/**`, `/api/v1/integracoes/{agendamentoId}/certificado/pdf`).
  - `004-integracoes-notificacoes`: acompanhamento de status e logs de auditoria das integrações externas (Metrika/ERP), disparo de sincronização sob demanda, histórico e reenvio de notificações e gestão de canais externos SMTP/Webhook (`/api/v1/integracoes/**`, `/api/v1/notificacoes/**`, `/api/v1/canais-notificacao/**`).
  - `005-hardening-observabilidade-e2e`: Error Boundaries, visualização de saúde do Gateway (`/api/v1/health`) e correlação de erros (`X-Correlation-Id`), containerização de produção (Dockerfile non-root + Nginx com SPA fallback), pipeline CI e suíte de regressão de fluxos críticos ponta a ponta.

## Development Workflow & TCC Evidence Gates

1. **Fluxo Obrigatório por Feature:** `/speckit-specify` → `/speckit-clarify` (quando houver ambiguidades) → `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` (verificação de consistência cross-artifact) → `/speckit-implement`.
2. **Revisão Humana Obrigatória e Controle de Versionamento:** Cada `spec.md` e `plan.md` DEVE ser revisado e aprovado pelo autor antes de avançar para a fase seguinte. Todo commit e abertura de Pull Request no GitHub é executado pelo autor a partir dos comandos semânticos e descrições fornecidos ao final de cada marco.
3. **Estratégia de Branches e PRs:** Cada entrega SDD DEVE ser isolada em branch dedicada (`chore/sdd-base-constitution`, `<NNN>-<feature-name>`), com commits semânticos (`chore:`, `docs:`, `feat:`, `test:`, `fix:`) e integração via Pull Request para `main`.
4. **Quality Gates antes de Merge:**
   - Verificação de tipos (`npm run typecheck`), lint (`npm run lint`), build (`npm run build`) e 100% dos testes automatizados (`npm test`) verdes sem skips indevidos (quando aplicável ao escopo do PR);
   - Aderência validada entre interface, contratos em `specs/<NNN>/contracts/` e critérios de aceitação da `spec.md`;
   - Atualização registrada em `docs/tcc/` (diário de bordo, ADRs quando houver decisão arquitetural e contabilização de tokens/métricas via `scripts/tcc-token-tracker.mjs`).

## Governance

- Esta `Constitution` prevalece sobre convenções informais ou decisões ad-hoc durante todo o desenvolvimento do `fabrica-frontend`.
- **Procedimento de Emenda:** Qualquer alteração nos princípios, stack ou restrições arquiteturais DEVE ser proposta explicitamente, aprovada pelo autor do TCC, registrada com justificativa em um ADR em `docs/tcc/03-registro-decisoes-adrs/` e aplicada via atualização versionada deste arquivo.
- **Política de Versionamento (SemVer):**
  - `MAJOR`: Remoção ou redefinição incompatível de princípio arquitetural ou metodológico.
  - `MINOR`: Adição de novo princípio, módulo de domínio ou expansão material de governança/escopo.
  - `PATCH`: Refinamentos textuais, esclarecimentos ou correções sem impacto normativo.
- **Revisão de Conformidade:** Todo `plan.md` DEVE incluir a seção *Constitution Check* explicitando conformidade com os Princípios I a VII; qualquer exceção temporária DEVE ser registrada na tabela *Complexity Tracking* com justificativa formal.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
