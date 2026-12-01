# Research & Architectural Decisions: Spec `001-fundacao-auth-iam`

**Feature**: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores  
**Date**: 2026-12-01

## 1. Cliente HTTP Central, Fila de Refresh Concorrente e RFC 7807

- **Decision**: Implementar um cliente HTTP próprio sobre a API nativa `fetch` (`src/shared/http/httpClient.ts`) encapsulando:
  1. Resolução única da base URL via `import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'`;
  2. Geração automática de `X-Correlation-Id` (`crypto.randomUUID()`) em cada requisição e extração do `X-Correlation-Id` retornado na resposta (já exposto pelo `api-gateway` via `exposedHeaders`);
  3. Injeção automática de `Authorization: Bearer <accessToken>` em rotas autenticadas;
  4. **Single-Flight Refresh Queue**: quando uma ou mais requisições autenticadas recebem `401`, apenas **uma** chamada `POST /api/v1/auth/refresh` é disparada (`refreshPromise` compartilhada); todas as requisições pendentes aguardam a resolução dessa promessa e são repetidas uma única vez com o novo `accessToken`. Se o refresh falhar (ou se o erro `401` vier do próprio `/auth/login` ou `/auth/refresh`), o cliente limpa a sessão e notifica o `AuthContext` via callback `onSessionExpired`;
  5. Normalização estrita de respostas `application/problem+json` (RFC 7807) e falhas de rede em uma classe tipada `ApiProblemError` contendo `status`, `title`, `detail`, `type`, `instance`, `errors[]` (`field`, `code`, `message`) e `correlationId`.
- **Rationale**: Usar `fetch` nativo elimina dependência adicional (como Axios), funciona nativamente com MSW v2 e `AbortSignal`, dá controle explícito sobre `Blob` (necessário nas Specs futuras de PDF) e simplifica o teste unitário determinístico da fila concorrente de refresh.
- **Alternatives considered**:
  - *Axios com interceptors*: viável, mas adiciona peso e abstração extra sobre interceptors de retry que frequentemente causam bugs sutis com headers e `Blob` no MSW v2.
  - *Chamar `fetch` direto nos componentes*: rejeitado por violar os Princípios II e III da Constitution (duplicação de headers, tratamento inconsistente de RFC 7807 e risco de race condition no refresh).

## 2. Estratégia de Persistência de Sessão no Navegador

- **Decision**: Encapsular o armazenamento de tokens (`accessToken`, `refreshToken`, `expiresAt`) em `src/modules/iam/storage/sessionStorage.ts` utilizando `sessionStorage` por padrão (com fallback seguro em memória para ambientes restritos/testes), nunca expondo tokens em query string, `document.cookie` não-HttpOnly nem logs de console. Na inicialização da aplicação (`AuthProvider`), se houver credenciais salvas, o sistema chama `GET /api/v1/auth/me` (com suporte a refresh automático) antes de liberar rotas protegidas.
- **Rationale**: Como o `iam-service` do `fabrica-backend` retorna `accessToken` e `refreshToken` no corpo JSON (`AuthResponse`) e não usa cookies `HttpOnly`, o uso de `sessionStorage` limita o tempo de vida dos tokens à aba/sessão do navegador (reduzindo superfície em computadores industriais compartilhados) e ainda atende integralmente ao requisito de sobreviver a recarregamentos da página (`F5`).
- **Alternatives considered**:
  - *Somente em memória React*: perde a sessão ao recarregar a página, violando `FR-004`.
  - *`localStorage`*: persiste indefinidamente mesmo após fechar o navegador, maior risco operacional em estações compartilhadas de chão de fábrica.

## 3. Estilização e Design System Industrial

- **Decision**: Adotar **Tailwind CSS v4** (`@tailwindcss/vite`) com tokens semânticos industriais em `src/index.css` (paleta slate/navy corporativa inspirada na referência `Reference/frontend-system-api-mock`, com alto contraste para badges de perfil, status `Ativo`/`Inativo` e alertas) + ícones `lucide-react` + componentes primitivos reutilizáveis em `src/shared/components/ui/` (`Button`, `Input`, `Select`, `Badge`, `Modal`, `Alert`, `EmptyState`, `Spinner`, `Pagination`).
- **Rationale**: Tailwind v4 integra diretamente ao Vite sem boilerplate de PostCSS/config complexo, garante responsividade desktop/tablet, mantém consistência visual entre as Specs `001`–`005` e facilita acessibilidade (`focus-visible`, `aria-invalid`, `role="alert"`, `role="dialog"`).
- **Alternatives considered**:
  - *CSS puro manual (como no mock legado)*: maior verbosidade e risco de inconsistência entre 5 Specs.
  - *Biblioteca pesada de componentes (MUI / Ant Design)*: aumenta significativamente o tempo de testes no jsdom e adiciona acoplamento visual desnecessário ao escopo do TCC.

## 4. Roteamento, Estado Remoto e Validação de Formulários

- **Decision**:
  - **React Router v7 (`react-router-dom` / `react-router`)**: `ProtectedRoute` (exige autenticação e preserva `location.state.from`), `RoleGuard` (valida `ADMINISTRADOR`), `PublicOnlyRoute` (redireciona `/login` autenticado para `/`) e rota `*` amigável (`NotFoundPage`).
  - **TanStack Query v5 (`@tanstack/react-query`)**: queries tipadas (`health`, `auth.me`, `instrumentadores.list`, `instrumentadores.detail`) e mutations com invalidação explícita de cache após criar, editar ou inativar instrumentadores.
  - **React Hook Form + Zod (`@hookform/resolvers/zod`)**: validação client-side alinhada 1:1 às restrições do `iam-openapi.yaml` (com `.trim()` automático antes da validação e mapeamento automático dos `errors[]` RFC 7807 `422`/`409` diretamente via `setError(field)`!).
- **Rationale**: Combinação padrão de mercado para SPAs React + TypeScript `strict: true`, com separação limpa entre estado de servidor, estado de formulário e estado de sessão.
- **Alternatives considered**:
  - *`useEffect` + `useState` manual para fetching*: propenso a race conditions em filtros/paginação e código repetitivo de loading/error.
  - *Redux Toolkit*: complexidade excessiva para estado majoritariamente server-driven.

## 5. Suíte TDD Determinística e Isolada de Rede

- **Decision**: Configurar **Vitest + jsdom + React Testing Library + `@testing-library/user-event` + MSW v2 (`msw/node`)**, com handlers de contrato em `src/test/msw/handlers.ts` reproduzindo fielmente o OpenAPI do `iam-service` (incluindo JWT refresh, filtros, paginação, conflitos `409`, validações `422` RFC 7807 e RBAC `403`).
- **Rationale**: Atende integralmente o Princípio IV (TDD — Red-Green-Refactor) permitindo rodar 100% da suíte de testes de unidade, contrato e fluxos de usuário em poucos segundos offline e no GitHub Actions CI, sem subir containers Java/Postgres/Kafka.
- **Alternatives considered**:
  - *Mockar `fetch` manualmente por teste (`vi.spyOn(global, 'fetch')`)*: frágil e pouco fiel aos contratos HTTP reais (`Content-Type: application/problem+json`, headers `X-Correlation-Id`, query params).
