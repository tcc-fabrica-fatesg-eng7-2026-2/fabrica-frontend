# Research & Architectural Decisions: Spec `004-integracoes-notificacoes`

**Date**: 2026-12-01

## 1. Segregação Interna de Contextos (`integracoes` e `notificacoes`)

- **Decision**: Manter dois módulos de domínio separados (`src/modules/integracoes/` e `src/modules/notificacoes/`) espelhando respectivamente `integration-service` e `notification-service`, unificados visualmente sob uma entrada de navegação (`/integracoes/*` e `/notificacoes/*`) para manter o `AppShell` limpo e o código 100% aderente ao Princípio II.
- **Rationale**: Evita acoplamento de DTOs e hooks entre serviços distintos mantendo a experiência do operador coesa.

## 2. Segurança de Segredos de Webhook no Formulário

- **Decision**: No formulário de `CanalNotificacao`, usar input `type="password"` para `segredoHeader` sem pré-preencher o segredo mascarado em edição; enviar `segredoHeader` no `PATCH` somente se o administrador digitar explicitamente um novo segredo.
- **Rationale**: Evita sobrescrever segredos válidos com a string mascarada (`***`) e preserva o Princípio V.
