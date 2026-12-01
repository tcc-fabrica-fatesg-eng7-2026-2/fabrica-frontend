# Data Model & State Machines: Spec `001-fundacao-auth-iam`

**Feature**: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores  
**Date**: 2026-12-01  
**Backend Reference**: `Reference/fabrica-backend/specs/001-iam-instrumentadores/contracts/iam-openapi.yaml` e `api-gateway`

---

## 1. Tipos de Domínio & DTOs (TypeScript `strict: true`)

### 1.1 `Role` e Escopo de Filial

| Tipo / Constante | Valores / Regra | Observação |
|---|---|---|
| `Role` | `'ADMINISTRADOR' \| 'INSTRUMENTADOR'` | Espelho exato do enum OpenAPI do `iam-service` |
| `GLOBAL_FILIAL_ID` | `'-1'` | Identificador reservado de administrador global multi-filial |
| `isGlobalAdmin(user)` | `user.role === 'ADMINISTRADOR' && user.filialId === '-1'` | Determina exibição de `Acesso Global` e liberação de filtro/campo livre de filial |

### 1.2 `HealthStatus` (`GET /api/v1/health`)

| Campo | Tipo TS | Obrigatório | Regra |
|---|---|---|---|
| `status` | `'UP' \| 'DOWN'` | Sim | Retornado como `'UP'` pelo `api-gateway`; frontend mapeia erro de rede/5xx como indisponível |
| `service` | `string` | Sim | Ex.: `'api-gateway'` |
| `timestamp` | `string` (ISO-8601) | Sim | Instante da última verificação |

### 1.3 `AuthTokens` (`POST /api/v1/auth/login` e `POST /api/v1/auth/refresh`)

| Campo | Tipo TS | Obrigatório | Regra |
|---|---|---|---|
| `accessToken` | `string` | Sim | JWT enviado em `Authorization: Bearer <accessToken>` |
| `refreshToken` | `string` | Sim | JWT usado exclusivamente em `POST /api/v1/auth/refresh` |
| `tokenType` | `'Bearer'` | Sim | Tipo do token |
| `expiresInSeconds` | `number` | Sim | Ex.: `3600` (1 hora) |

### 1.4 `Instrumentador` (`GET /api/v1/auth/me`, `GET/POST/PATCH /api/v1/instrumentadores`)

| Campo | Tipo TS | Obrigatório | Validação / Restrições |
|---|---|---|---|
| `id` | `string` (UUID) | Sim | Imutável |
| `nome` | `string` | Sim | `2..150` caracteres (trim aplicado antes da validação) |
| `matricula` | `string` | Sim | `2..40` caracteres, única na base |
| `email` | `string` | Sim | Formato e-mail válido, `<= 180` caracteres, único (case-insensitive) |
| `telefone` | `string \| null` | Não | `<= 30` caracteres; string vazia no formulário é normalizada para `null` |
| `login` | `string` | Sim | `3..80` caracteres, único (case-insensitive), **somente leitura** na edição |
| `role` | `Role` | Sim | `'ADMINISTRADOR'` ou `'INSTRUMENTADOR'` |
| `filialId` | `string` | Sim | `1..64` caracteres (`'-1'` permitido apenas para `ADMINISTRADOR` global) |
| `ativo` | `boolean` | Sim | Inativação lógica (`false`) preserva histórico |
| `createdAt` | `string` (ISO-8601) | Sim | Formatado em `pt-BR` na UI |
| `updatedAt` | `string` (ISO-8601) | Sim | Formatado em `pt-BR` na UI |

### 1.5 `PageMeta` e `InstrumentadorPageResponse`

| Campo | Tipo TS | Regra |
|---|---|---|
| `data` | `Instrumentador[]` | Lista da página atual |
| `meta.page` | `number` | Base `0` (exibido na UI como `page + 1`) |
| `meta.size` | `number` | Padrão `20` (opções `10`, `20`, `50`, máximo `100`) |
| `meta.totalElements` | `number` | Total de registros compatíveis com os filtros |
| `meta.totalPages` | `number` | Total de páginas |

### 1.6 `ProblemDetail` & `ApiProblemError` (RFC 7807)

| Campo | Tipo TS | Obrigatório | Origem |
|---|---|---|---|
| `type` | `string` | Sim | URI do problema ou `'about:blank'` |
| `title` | `string` | Sim | Título curto do erro |
| `status` | `number` | Sim | Código HTTP (`0` em falha de rede/timeout) |
| `detail` | `string` | Sim | Mensagem amigável exibida ao usuário |
| `instance` | `string \| undefined` | Não | Caminho da requisição que falhou |
| `errors` | `FieldErrorItem[]` | Não (default `[]`) | Lista `{ field, code, message }` para bind nos inputs do formulário |
| `correlationId` | `string \| undefined` | Não | Header `X-Correlation-Id` retornado pelo `api-gateway` (ou gerado no cliente) |

---

## 2. Schemas de Formulário e Regras de Validação (Zod)

| Formulário | Campos | Regras de Normalização e Validação |
|---|---|---|
| **Login (`loginSchema`)** | `login`, `senha` | `login`: `.trim()`, `min(3)`, `max(80)`; `senha`: `min(6)`, `max(100)` |
| **Criar Instrumentador (`createInstrumentadorSchema`)** | `nome`, `matricula`, `email`, `telefone`, `login`, `senha`, `role`, `filialId` | `.trim()` em textos; `nome` `2..150`; `matricula` `2..40`; `email` válido `<= 180`; `telefone` opcional `<= 30` (vazio → `null`); `login` `3..80`; `senha` `6..100`; `role` enum; `filialId` `1..64` (se `role === 'INSTRUMENTADOR'`, proíbe `'-1'`) |
| **Editar Instrumentador (`updateInstrumentadorSchema`)** | `nome`, `matricula`, `email`, `telefone`, `senha` (opcional), `role`, `filialId`, `ativo` | Mesmas validações do cadastro; `login` não enviado; `senha` aceita `''` (omitida do payload `PATCH`) ou `6..100` caracteres quando preenchida |
| **Filtros de Listagem (`InstrumentadorFilters`)** | `q`, `filialId`, `role`, `ativo`, `page`, `size` | Qualquer alteração em `q`, `filialId`, `role`, `ativo` ou `size` reinicia `page = 0` |

---

## 3. Máquina de Estados da Sessão (`AuthState`)

```mermaid
stateDiagram-v2
    [*] --> BOOTSTRAPPING: App inicia
    BOOTSTRAPPING --> UNAUTHENTICATED: Sem tokens salvos
    BOOTSTRAPPING --> AUTHENTICATED: GET /auth/me OK (ou via refresh)
    BOOTSTRAPPING --> UNAUTHENTICATED: Refresh falha / 401 (limpa storage)
    UNAUTHENTICATED --> AUTHENTICATED: POST /auth/login OK + GET /auth/me OK
    AUTHENTICATED --> REFRESHING: Requisicao protegida recebe 401
    REFRESHING --> AUTHENTICATED: POST /auth/refresh OK (repete fila pendente)
    REFRESHING --> UNAUTHENTICATED: POST /auth/refresh falha (mensagem sessao expirada)
    AUTHENTICATED --> UNAUTHENTICATED: Usuario aciona Sair (limpa storage + cache)
```

### Invariantes de Segurança da Sessão

1. **Single-Flight Refresh**: Enquanto o estado estiver em `REFRESHING`, nenhuma segunda chamada a `POST /api/v1/auth/refresh` é iniciada; chamadas concorrentes aguardam a mesma `Promise`.
2. **Sem Loop de Retry**: Uma requisição já repetida após refresh que voltar `401` encerra imediatamente a sessão sem novo retry.
3. **Limpeza Total no Logout / Expiração**: Ao sair ou expirar, o cliente limpa `sessionStorage` e executa `queryClient.clear()` para impedir vazamento de dados em memória entre usuários na mesma estação industrial.

---

## 4. Matriz de Permissões UI (RBAC & Escopo Multi-Filial)

| Capacidade / Tela | `ADMINISTRADOR` Global (`filialId = "-1"`) | `ADMINISTRADOR` Local (`filialId != "-1"`) | `INSTRUMENTADOR` |
|---|---|---|---|
| Login / Logout / Meu Perfil / Visão Geral | Sim | Sim | Sim |
| Listar Instrumentadores | Todas as filiais | Apenas própria filial | Apenas ativos da própria filial |
| Filtrar por Filial | Campo editável/livre | Fixo (somente leitura na própria filial) | Fixo (somente leitura na própria filial) |
| Filtrar por Status (`Ativo`/`Inativo`) | Sim | Sim | Oculto (sempre `ativo=true`) |
| Ver Detalhes de Instrumentador | Qualquer filial | Apenas própria filial | Apenas ativos da própria filial |
| Criar Instrumentador | Qualquer filial | Filial travada na própria | Bloqueado (botão oculto + rota `403`) |
| Editar Instrumentador | Qualquer filial | Apenas própria filial (filial travada) | Bloqueado (ação oculta + rota `403`) |
| Inativar Instrumentador | Sim (exceto própria conta) | Sim na própria filial (exceto própria conta) | Bloqueado (ação oculta) |
