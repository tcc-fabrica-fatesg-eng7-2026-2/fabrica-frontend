<div align="center">
  <img src="public/favicon.svg" alt="Logotipo Fábrica Calibração" width="84" height="84" />

  <h1>Fábrica Calibração — Frontend</h1>

  <p>
    <strong>Plataforma Web de Automação de Calibração de Instrumentos Industriais</strong><br />
    Desenvolvida sob a metodologia <strong>Spec-Driven Development (SDD)</strong> com <strong>GitHub Spec Kit</strong> para o <strong>TCC I — Engenharia de Software (FATESG / SENAI)</strong>.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Vitest_+_MSW-TDD-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest + MSW" />
    <img src="https://img.shields.io/badge/SDD-GitHub_Spec_Kit-0F172A?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Spec Kit SDD" />
    <img src="https://img.shields.io/badge/Docker-Non--Root_Nginx-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Non-Root" />
  </p>
</div>

---

## Sumário

1. [Sobre o Projeto e Contexto Acadêmico (TCC I)](#1-sobre-o-projeto-e-contexto-acadêmico-tcc-i)
2. [Problema Industrial Resolvido e Norma AN-NR-MAN-1001](#2-problema-industrial-resolvido-e-norma-an-nr-man-1001)
3. [Identidade Visual e Experiência de Interface](#3-identidade-visual-e-experiência-de-interface)
4. [Arquitetura da Solução e Comunicação via API Gateway](#4-arquitetura-da-solução-e-comunicação-via-api-gateway)
5. [Stack Tecnológica](#5-stack-tecnológica)
6. [Metodologia Spec-Driven Development (SDD) com GitHub Spec Kit](#6-metodologia-spec-driven-development-sdd-com-github-spec-kit)
7. [Rastreabilidade Acadêmica e Métricas Empíricas](#7-rastreabilidade-acadêmica-e-métricas-empíricas)
8. [Módulos da Plataforma e Matriz RBAC Multi-Filial](#8-módulos-da-plataforma-e-matriz-rbac-multi-filial)
9. [Estrutura do Repositório](#9-estrutura-do-repositório)
10. [Como Executar Localmente](#10-como-executar-localmente)
11. [Execução Containerizada (Docker Non-Root + Nginx)](#11-execução-containerizada-docker-non-root--nginx)
12. [Qualidade, Testes Automatizados (TDD) e Pipeline CI](#12-qualidade-testes-automatizados-tdd-e-pipeline-ci)
13. [Integrantes do TCC](#13-integrantes-do-tcc)
14. [Documentação Complementar](#14-documentação-complementar)

---

## 1. Sobre o Projeto e Contexto Acadêmico (TCC I)

O **`fabrica-frontend`** é a interface web corporativa do ecossistema **Fábrica Calibração**, projetado para automatizar o ciclo completo de gestão metrológica de instrumentos industriais — desde o cadastro estruturado e importação de planilhas até o monitoramento preventivo de vencimentos, agendamento junto a laboratórios terceirizados, validação técnica de certificados em PDF e auditoria de integrações/notificações.

Além de resolver um problema industrial real, este repositório integra o **estudo empírico do Trabalho de Conclusão de Curso (TCC I — Engenharia de Software, 7º período, FATESG / SENAI, 2026/2)** avaliando a eficácia do **Specification-Driven Development (SDD)** com o **GitHub Spec Kit** em comparação a um desenvolvimento exploratório tradicional sem especificação prévia:

- **100% Spec-First**: toda entrega nasceu a partir de `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/` e `tasks.md` antes de qualquer linha de código de produção.
- **100% TDD (Red-Green-Refactor)**: cada critério de aceitação possui cobertura automatizada determinística offline com Vitest, React Testing Library e Mock Service Worker (MSW v2).
- **Contabilização Auditável de Tokens e Qualidade**: todas as fases SDD têm consumo real de tokens, artefatos e testes registrados automaticamente em [`docs/tcc/metrics.json`](./docs/tcc/metrics.json) e consolidados em [`docs/tcc/04-metricas-consumo-e-qualidade.md`](./docs/tcc/04-metricas-consumo-e-qualidade.md).

---

## 2. Problema Industrial Resolvido e Norma AN-NR-MAN-1001

Em plantas fabris regulamentadas, o controle manual de instrumentos de medição em planilhas desconectadas gera riscos severos de auditoria, paradas não planejadas e desvios de qualidade (especialmente em pontos críticos **PCC** e **PPRO**). O sistema resolve esse cenário entregando:

- **Alinhamento à planilha industrial `AN-NR-MAN-1001`**: cadastro completo de instrumentos com TAG, faixa de medição, faixa de uso, classificação de criticidade (`PCC`, `PPRO`, `Norma`, `Controle`), periodicidade padrão/personalizada e importação em lote `.xlsx`/`.csv` com relatório detalhado por aba e linha.
- **Monitoramento proativo de vencimentos**: visibilidade imediata de instrumentos `ATRASADO`, `CALIBRAR`, `NO_PRAZO` e `SEM_CRONOGRAMA`, com disparo de monitoramento sob demanda e geração de agendamentos automáticos ou pendentes de aprovação.
- **Rigor metrológico na validação de certificados**: parecer formal (`APROVADO` ou `REPROVADO`) com registro de erro máximo encontrado/aceitável, opção de abertura automática de **agendamento corretivo** e download autenticado do certificado PDF via `Authorization: Bearer` + `Blob` (sem jamais expor tokens em URLs).
- **Segurança multi-filial e rastreabilidade**: isolamento lógico por `filialId` (`Acesso Global` para `filialId = "-1"`), renovação transparente de JWT (*single-flight refresh*) e correlação ponta a ponta via cabeçalho `X-Correlation-Id` e erros padronizados **RFC 7807 (`application/problem+json`)**.

---

## 3. Identidade Visual e Experiência de Interface

A interface foi projetada com estética corporativa industrial limpa e moderna:

- **Marca Vetorial Autoral (SVG)**: símbolo geométrico de mostrador metrológico calibrado em [`public/favicon.svg`](./public/favicon.svg) e no componente reutilizável [`BrandLogo.tsx`](./src/shared/components/BrandLogo.tsx), aplicado no favicon do navegador, no painel institucional de acesso e na barra lateral (modos expandido e compacto).
- **Tela de Login Split-Screen com Grade Técnica**: composição em duas colunas no desktop — painel institucional escuro à esquerda destacando a proposta metrológica e área de autenticação limpa à direita sobre um fundo de grades técnicas sutis (`.bg-login-grid`), com indicador de disponibilidade em tempo real (`HealthBadge`).
- **Sidebar Esquerda Agrupada e Colapsável**: navegação lateral organizada em três grupos operacionais (*Operação Metrológica*, *Cadastros & Infraestrutura* e *Governança & Conta*), recolhível em 1 clique no desktop com persistência segura em `localStorage`, cabeçalho superior contextual e gaveta responsiva para dispositivos móveis.
- **Visão Geral Executiva (Home)**: boas-vindas contextualizadas, cartões de perfil/filial/matrícula, indicadores operacionais ao vivo (vencidos, a calibrar, agendamentos pendentes e certificados aguardando validação — com fallback gracioso em indisponibilidade parcial) e grade completa de atalhos para todos os 8 módulos ativos.

---

## 4. Arquitetura da Solução e Comunicação via API Gateway

Em conformidade estrita com o **Princípio II** da [Constitution](./.specify/memory/constitution.md), o frontend é organizado em **módulos de domínio desacoplados** espelhados nos bounded contexts do `fabrica-backend`, comunicando-se **exclusivamente** com o `api-gateway` (`VITE_API_BASE_URL`, padrão `http://localhost:8080`).

```mermaid
flowchart LR
    subgraph Browser["Navegador — fabrica-frontend (React 19 + TS)"]
        UI["Páginas & Componentes UI\n(iam | cadastros | agendamentos | integracoes | notificacoes)"]
        TQ["TanStack Query\n(Cache & Sincronização)"]
        HTTP["httpClient Central\n(JWT + Single-Flight Refresh\n+ X-Correlation-Id + RFC 7807\n+ FormData + PDF Blob)"]
        UI --> TQ --> HTTP
    end

    GW["api-gateway :8080\n(/api/v1/** + CORS + Health + Correlation)"]

    subgraph Backend["fabrica-backend (Microserviços Spring Boot)"]
        IAM["iam-service\nAuth & Instrumentadores"]
        EQP["equipment-service\nFiliais, Depts, Terceirizadas,\nInstrumentos & Importação"]
        SCH["scheduling-service\nPainel, Monitoramento,\nAgendamentos & Certificados"]
        INT["integration-service\nMetrika/ERP, Logs & PDF"]
        NOT["notification-service\nNotificações & Canais"]
    end

    HTTP -->|"HTTPS / REST + Bearer JWT"| GW
    GW --> IAM
    GW --> EQP
    GW --> SCH
    GW --> INT
    GW --> NOT
```

### Destaques Arquiteturais
- **Cliente HTTP Central ([`src/shared/http/httpClient.ts`](./src/shared/http/httpClient.ts))**: injeta `Authorization: Bearer`, gera/propaga `X-Correlation-Id`, realiza renovação concorrente *single-flight* via `POST /api/v1/auth/refresh`, normaliza falhas RFC 7807 em `ApiProblemError`, suporta upload `FormData` e download binário seguro (`requestBlob`).
- **Camada Compartilhada Pura (`src/shared/`)**: primitivos acessíveis de UI, `BrandLogo`, `AppShell`, `ErrorBoundary`, `ToastProvider` e formatadores sem regras de negócio acopladas.
- **Proteção de Rotas e Resiliência**: `ProtectedRoute`, `PublicOnlyRoute`, `RoleGuard` (`ADMINISTRADOR` vs `INSTRUMENTADOR`) e `ErrorBoundary` global evitando tela branca e vazamento de credenciais.

---

## 5. Stack Tecnológica

| Categoria | Tecnologia | Versão | Papel no Projeto |
|---|---|---:|---|
| **Runtime** | Node.js + npm | 22+ LTS | Ambiente de desenvolvimento, testes e build |
| **Biblioteca UI** | React + React DOM | 19.1.0 | Construção declarativa de componentes SPA |
| **Linguagem** | TypeScript (`strict: true`) | ~5.8.3 | Tipagem estática estrita alinhada aos contratos OpenAPI 3.1 |
| **Bundler / Dev Server** | Vite | 6.3.5 | HMR instantâneo (porta `5173`) e build otimizado |
| **Estilização** | Tailwind CSS (`@tailwindcss/vite`) | 4.1.7 | Design system utilitário responsivo e grades CSS nativas |
| **Ícones** | `lucide-react` + SVG Autoral | 0.511.0 | Iconografia consistente + marca vetorial proprietária |
| **Roteamento** | React Router DOM | 7.6.0 | Rotas aninhadas, guards RBAC e fallback 404 |
| **Estado Remoto** | TanStack React Query | 5.71.10 | Cache, invalidação e estados de carregamento/erro |
| **Formulários e Validação** | React Hook Form + Zod | 7.56 / 3.25 | Validação tipada em tempo real coerente com a API |
| **Testes Automatizados** | Vitest + Testing Library + MSW v2 | 3.1 / 16.3 / 2.8 | Testes unitários, integração e regressão E2E offline |
| **Lint & Qualidade** | ESLint 9 + `typescript-eslint` | 9.27 / 8.32 | Análise estática e regras de hooks/refresh React |
| **Containerização** | Docker Multi-Stage + Nginx Unprivileged | Node 22 / Nginx 1.27 | Entrega de produção non-root com SPA fallback e `/healthz` |
| **Metodologia & Automação** | GitHub Spec Kit (`specify-cli`) + GitHub Actions | 1.4.7.dev0 | Governança SDD, templates, skills e CI automatizado |

---

## 6. Metodologia Spec-Driven Development (SDD) com GitHub Spec Kit

Este projeto aplica **Specification-Driven Development (SDD)** de ponta a ponta utilizando o **GitHub Spec Kit** instalado em [`.specify/`](./.specify) e as skills integradas em [`.agents/skills/`](./.agents/skills).

### Constituição do Projeto (`Constitution v1.0.0`)
Ratificada antes de qualquer código em [`.specify/memory/constitution.md`](./.specify/memory/constitution.md), estabelece **7 Princípios Normativos**:
1. **Spec-First Obrigatório (NON-NEGOTIABLE)**: código só nasce após `spec.md`, `plan.md`, `data-model.md`, `contracts/` e `tasks.md`.
2. **Arquitetura Modular por Domínio & Ponto Único via API Gateway**.
3. **Contratos Tipados Explícitos & Normalização RFC 7807 + `X-Correlation-Id`**.
4. **Test-First Guiado pela Especificação (TDD — NON-NEGOTIABLE)**.
5. **Segurança Frontend, RBAC & Isolamento Multi-Tenant**.
6. **Usabilidade Industrial, Acessibilidade & Alinhamento `AN-NR-MAN-1001`**.
7. **Rastreabilidade Acadêmica Contínua & Contabilização de Tokens (TCC)**.

### Fluxo SDD Executado por Feature

```text
/speckit-specify ──▶ /speckit-clarify ──▶ /speckit-plan ──▶ /speckit-tasks ──▶ /speckit-analyze ──▶ /speckit-implement (TDD) ──▶ Quality Gates + docs/tcc/
```

### Mapa Completo de Especificações (`Specs 001–006`)

| Spec | Escopo Entregue | Artefatos SDD | Status |
|---|---|---|---|
| **[`001-fundacao-auth-iam`](./specs/001-fundacao-auth-iam/spec.md)** | Scaffold React 19/TS/Vite/Tailwind/MSW, cliente HTTP JWT/refresh/RFC 7807, Login, `AppShell` RBAC e CRUD de Instrumentadores | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (35), ADR-002 | Concluída |
| **[`002-cadastros-equipamentos-importacao`](./specs/002-cadastros-equipamentos-importacao/spec.md)** | Gestão de Filiais, Departamentos, Terceirizadas, Parâmetros Operacionais, Instrumentos `AN-NR-MAN-1001` e importação em lote `.xlsx`/`.csv` | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (21), ADR-003 | Concluída |
| **[`003-painel-agendamentos-certificados`](./specs/003-painel-agendamentos-certificados/spec.md)** | Painel de Vencimentos, disparo de monitoramento, ciclo de vida de Agendamentos, validação de Certificados (com corretiva) e download PDF autenticado via `Blob` | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (19) | Concluída |
| **[`004-integracoes-notificacoes`](./specs/004-integracoes-notificacoes/spec.md)** | Monitoramento de integrações externas (Metrika/ERP), logs de auditoria, sincronização sob demanda, histórico/reenvio de notificações e canais SMTP/Webhook com segredos mascarados | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (13) | Concluída |
| **[`005-hardening-observabilidade-e2e`](./specs/005-hardening-observabilidade-e2e/spec.md)** | `ErrorBoundary` global, cópia de `X-Correlation-Id`, Docker non-root + Nginx, CI GitHub Actions e suíte de regressão ponta a ponta | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (7) | Concluída |
| **[`006-modernizacao-ui-marca-readme`](./specs/006-modernizacao-ui-marca-readme/spec.md)** | Marca vetorial SVG (`favicon.svg` + `BrandLogo`), Login split-screen com fundo de grades, Sidebar agrupada/colapsável, Home executiva com KPIs, refinamento UI e `README.md` TCC | Spec, Checklist, Plan, Research, Data Model, Contracts, Quickstart, Tasks (18), ADR-004 | Concluída |

---

## 7. Rastreabilidade Acadêmica e Métricas Empíricas

Para sustentar a análise quantitativa e qualitativa do TCC, o projeto mantém um utilitário CLI zero-dependencies ([`scripts/tcc-token-tracker.mjs`](./scripts/tcc-token-tracker.mjs)) que lê os logs reais de execução do agente (`transcript.jsonl`) com checkpoint incremental e gera automaticamente tabelas Markdown e CSV exportável.

| Indicador Empírico | Resultado Consolidado |
|---|---|
| **Especificações SDD concluídas** | `000` (Constitution) + `001` a `006` (**100% do roadmap**) |
| **Architecture Decision Records (ADRs)** | `ADR-001` a `ADR-004` em [`docs/tcc/03-registro-decisoes-adrs/`](./docs/tcc/03-registro-decisoes-adrs/) |
| **Retrabalhos de requisito pós-código** | **0** (inconsistências de contrato detectadas na fase de especificação) |
| **Testes automatizados (Vitest + RTL + MSW + CLI)** | **66/66 passando** (24 suítes frontend + 6 testes CLI, `0` skips) |
| **Auditoria completa de tokens por Spec e Fase** | Consulte [`docs/tcc/04-metricas-consumo-e-qualidade.md`](./docs/tcc/04-metricas-consumo-e-qualidade.md) e [`docs/tcc/metrics.csv`](./docs/tcc/metrics.csv) |

### Evidências Versionadas em `docs/tcc/`
- [`docs/tcc/01-diario-de-bordo-sdd.md`](./docs/tcc/01-diario-de-bordo-sdd.md) — Diário cronológico de cada fase do Spec Kit e defeitos evitados antes da codificação.
- [`docs/tcc/03-registro-decisoes-adrs/`](./docs/tcc/03-registro-decisoes-adrs/) — Decisões arquiteturais registradas formalmente (`ADR-001` a `ADR-004`).
- [`docs/tcc/04-metricas-consumo-e-qualidade.md`](./docs/tcc/04-metricas-consumo-e-qualidade.md) — Relatório consolidado de consumo de tokens (`input`, `output`, `cached`), prompts, artefatos e testes.
- [`docs/tcc/05-comparativo-antes-vs-sdd.md`](./docs/tcc/05-comparativo-antes-vs-sdd.md) — Matriz comparativa entre o protótipo exploratório anterior (sem SDD) e o `fabrica-frontend` (com SDD).

---

## 8. Módulos da Plataforma e Matriz RBAC Multi-Filial

| Grupo na Navegação | Rota SPA | Módulo | `ADMINISTRADOR` (Global `-1`) | `ADMINISTRADOR` (Local) | `INSTRUMENTADOR` |
|---|---|---|---|---|---|
| **Operação Metrológica** | `/` | Visão Geral (Home) | Escopo global | Sua filial | Sua filial |
| **Operação Metrológica** | `/painel` | Painel de Vencimentos & Monitoramento | Leitura/execução global | Sua filial | Sua filial |
| **Operação Metrológica** | `/agendamentos` | Agendamentos de Calibração | Gestão global | Sua filial | Sua filial |
| **Operação Metrológica** | `/certificados` | Certificados & PDF Autenticado | Validação/download global | Sua filial | Sua filial |
| **Cadastros & Infraestrutura** | `/cadastros/*` | Instrumentos, Filiais, Depts, Terceirizadas, Parâmetros | CRUD completo + importação | CRUD na filial (Filiais somente leitura) | Edição de instrumentos na filial / consulta |
| **Cadastros & Infraestrutura** | `/integracoes` | Integrações Externas & Logs | Consulta + sincronização | Consulta + sincronização | Consulta + sincronização |
| **Cadastros & Infraestrutura** | `/notificacoes` | Notificações & Canais Externos | Histórico + reenvio + CRUD canais | Histórico + reenvio + CRUD canais | Histórico + canais (somente leitura) |
| **Governança & Conta** | `/instrumentadores` | Gestão de Instrumentadores | CRUD global | CRUD na própria filial | Consulta ativos da filial |
| **Governança & Conta** | `/perfil` | Meu Perfil | Leitura própria conta | Leitura própria conta | Leitura própria conta |

---

## 9. Estrutura do Repositório

```text
fabrica-frontend/
├── .agents/skills/               # 9 skills oficiais do GitHub Spec Kit (SDD)
├── .github/workflows/ci.yml      # Pipeline CI (typecheck, lint, test, build, tcc:test, docker build)
├── .specify/                     # Constitution v1.0.0, templates, scripts e configuração do Spec Kit
├── docs/tcc/                     # Diário de bordo, ADRs (001–004), métricas JSON/CSV e comparativo
├── infra/nginx.conf              # Nginx de produção com SPA fallback, /healthz e headers de segurança
├── public/favicon.svg            # Ícone vetorial SVG oficial da plataforma
├── scripts/                      # Rastreador de tokens e métricas TCC (tcc-token-tracker.mjs + testes)
├── specs/                        # Especificações completas 001 a 006 (spec, plan, data-model, contracts, tasks)
├── src/
│   ├── modules/
│   │   ├── iam/                  # AuthContext, LoginPage, OverviewPage, ProfilePage, InstrumentadoresPage, Guards
│   │   ├── cadastros/            # Filiais, Departamentos, Terceirizadas, Instrumentos AN-NR-MAN-1001, Importação, Parâmetros
│   │   ├── agendamentos/         # PainelVencimentosPage, AgendamentosPage, CertificadosPage e modais
│   │   ├── integracoes/          # IntegracoesPage (status + logs + sincronização sob demanda)
│   │   └── notificacoes/         # NotificacoesPage (histórico + reenvio + canais SMTP/Webhook)
│   ├── shared/
│   │   ├── components/           # BrandLogo.tsx, ErrorBoundary.tsx, ToastProvider.tsx e ui/*
│   │   ├── config/env.ts         # Leitura tipada de VITE_API_BASE_URL
│   │   ├── http/                 # httpClient.ts (JWT, refresh single-flight, Blob, FormData) e problemDetail.ts (RFC 7807)
│   │   ├── layout/               # AppShell.tsx (sidebar agrupada/colapsável) e sidebarPreference.ts
│   │   └── utils/formatters.ts   # Formatação PT-BR de datas, perfis e escopos de filial
│   └── test/                     # Setup Vitest/RTL, renderWithProviders e handlers MSW v2
├── tests/
│   ├── unit/                     # Testes unitários (schemas Zod, httpClient, sessionStorage, ErrorBoundary, sidebarPreference)
│   └── integration/              # Testes de integração por módulo + regressão E2E (Specs 001–006)
├── Dockerfile                    # Build multi-stage non-root (Node 22 → Nginx Unprivileged 1.27)
├── docker-compose.yml            # Execução local containerizada na porta 3000
└── README.md                     # Este documento
```

---

## 10. Como Executar Localmente

### Pré-requisitos
- **Node.js 22+** e **npm**
- *(Opcional para dados reais)* Backend `fabrica-backend` rodando com o **`api-gateway`** disponível em `http://localhost:8080`.

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/tcc-fabrica-fatesg-eng7-2026-2/fabrica-frontend.git
cd fabrica-frontend

# 2. Configure as variáveis de ambiente
cp .env.example .env
# Conteúdo padrão: VITE_API_BASE_URL=http://localhost:8080

# 3. Instale as dependências com lockfile determinístico
npm ci

# 4. Inicie o servidor de desenvolvimento (http://localhost:5173)
npm run dev
```

### Scripts Disponíveis (`package.json`)

| Comando | Finalidade |
|---|---|
| `npm run dev` | Inicia o Vite Dev Server na porta `5173` (já liberada no CORS do `api-gateway`) |
| `npm run typecheck` | Executa checagem estrita TypeScript (`tsc --noEmit`) sem emitir arquivos |
| `npm run lint` | Executa ESLint em todo o projeto (`0` erros e `0` warnings permitidos) |
| `npm test` | Executa toda a suíte Vitest + React Testing Library + MSW v2 offline |
| `npm run test:watch` | Executa Vitest em modo interativo para desenvolvimento TDD |
| `npm run build` | Compila TypeScript e gera o bundle otimizado de produção em `dist/` |
| `npm run preview` | Serve localmente o bundle gerado em `dist/` na porta `4173` |
| `npm run tcc:test` | Executa os testes unitários do rastreador de tokens (`scripts/tcc-token-tracker.test.mjs`) |

---

## 11. Execução Containerizada (Docker Non-Root + Nginx)

O repositório inclui empacotamento multi-stage seguro executando com usuário não-privilegiado (`nginxinc/nginx-unprivileged:1.27-alpine`, UID `101`), suporte a recarregamento direto (`F5`) em qualquer rota SPA, cabeçalhos de segurança HTTP e endpoint de health check `/healthz`.

```bash
# Subir container na porta http://localhost:3000 apontando para o api-gateway
docker compose up --build

# Ou construir a imagem diretamente definindo a URL do gateway
docker build --build-arg VITE_API_BASE_URL=http://localhost:8080 -t fabrica-frontend:latest .
docker run --rm -p 3000:8080 fabrica-frontend:latest
```

---

## 12. Qualidade, Testes Automatizados (TDD) e Pipeline CI

Toda alteração enviada para a branch `main` ou via Pull Request é validada automaticamente pelo workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) em dois jobs sequenciais:

1. **`quality-gates`**: executa `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` → `npm run build` → `npm run tcc:test`.
2. **`docker-build`**: valida o build completo da imagem Docker non-root de produção.

Para rodar todos os portões de qualidade localmente antes de abrir um PR:

```bash
npm run typecheck && npm run lint && npm test && npm run build && npm run tcc:test
```

---

## 13. Integrantes do TCC

Projeto desenvolvido pela equipe do **7º Período de Engenharia de Software (FATESG / SENAI — 2026/2)**:

| Integrante | Papel / Atuação |
|---|---|
| **Daniel Douglas Melo Gomes Neto** | Engenharia de Software · Arquitetura SDD & Desenvolvimento |
| **José Carlos Vaz Felipe** | Engenharia de Software · Arquitetura & Desenvolvimento |
| **Lucas Alves dos Reis** | Engenharia de Software · Arquitetura & Desenvolvimento |
| **Pedro Henrique Pereira Medeiros Spíndola** | Engenharia de Software · Arquitetura & Desenvolvimento |

---

## 14. Documentação Complementar

- [Constitution do Projeto (v1.0.0)](./.specify/memory/constitution.md)
- [Índice da Documentação Empírica do TCC (`docs/tcc/`)](./docs/tcc/README.md)
- [Diário de Bordo SDD](./docs/tcc/01-diario-de-bordo-sdd.md)
- [Métricas de Consumo de Tokens e Qualidade](./docs/tcc/04-metricas-consumo-e-qualidade.md)
- [Comparativo Empírico: Protótipo Sem SDD vs. `fabrica-frontend` Com SDD](./docs/tcc/05-comparativo-antes-vs-sdd.md)
- [Architecture Decision Records (ADRs)](./docs/tcc/03-registro-decisoes-adrs/)
