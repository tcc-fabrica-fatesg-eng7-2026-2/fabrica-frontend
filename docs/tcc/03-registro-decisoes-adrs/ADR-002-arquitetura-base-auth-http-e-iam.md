# ADR-002 — Arquitetura Base do Cliente HTTP, Sessão JWT e Módulo IAM (`Spec 001`)

- **Status:** Proposto (em validação na fase `/speckit-plan` da Spec `001-fundacao-auth-iam`)
- **Data:** 2026-12-01
- **Contexto:** Planejamento técnico da Spec `001-fundacao-auth-iam` (`fabrica-frontend`).

## Contexto

A Spec `001` inaugura o código-fonte do `fabrica-frontend` e estabelece os padrões transversais que todas as Specs futuras (`002` a `005`) herdarão: comunicação com o `api-gateway` (`http://localhost:8080`), gerenciamento de sessão JWT com renovação transparente sob requisições concorrentes, tratamento uniforme de erros RFC 7807 (`application/problem+json`), propagação de `X-Correlation-Id`, proteção de rotas por RBAC/filial e suíte TDD baseada em contratos via MSW.

## Decisão

1. **Estrutura Modular por Domínio + Camada Técnica Neutra:**
   - `src/shared/` contém exclusivamente infraestrutura sem regras de domínio (`config`, `http`, `components/ui`, `layout`, `utils`).
   - `src/modules/iam/` encapsula contratos, API, storage de sessão, contexto de autenticação, guards de rota, schemas Zod, hooks TanStack Query e páginas do contexto IAM (`LoginPage`, `OverviewPage`, `ProfilePage`, `InstrumentadoresPage`, `ForbiddenPage`, `NotFoundPage`).
2. **Cliente HTTP Nativo (`fetch`) com Single-Flight Refresh Queue:**
   - Um único cliente (`httpClient`) anexa `Authorization: Bearer`, envia/lê `X-Correlation-Id`, coordena renovações simultâneas via uma única `Promise` compartilhada de `POST /api/v1/auth/refresh` e converte respostas `application/problem+json` em `ApiProblemError`.
3. **Armazenamento de Sessão em `sessionStorage`:**
   - Mantém a sessão ativa em recarregamentos da aba sem persistir credenciais indefinidamente em estações industriais compartilhadas.
4. **Validação Dupla Alinhada ao OpenAPI (Zod + Mapeamento RFC 7807):**
   - Schemas Zod validam e normalizam (`.trim()`) antes do envio; respostas `422`/`409` mapeiam `problem.errors` diretamente nos campos do formulário via `setError`.
5. **Testes Guiados por Contrato com MSW v2:**
   - Todos os fluxos de usuário (User Stories 1 a 4 e edge cases) serão verificados com Vitest + React Testing Library + MSW v2 simulando o `api-gateway` + `iam-service`.

## Consequências

- **Positivas:** Todas as Specs futuras (`002`–`005`) reutilizam diretamente `httpClient`, `ApiProblemError`, `AppShell`, `ProtectedRoute`, `RoleGuard`, primitivos de UI e o servidor MSW de testes, reduzindo retrabalho e consumo de tokens.
- **Trade-offs:** `sessionStorage` exige novo login ao abrir uma nova aba/janela do navegador — comportamento intencional por segurança em ambiente fabril.
