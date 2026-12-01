# Quickstart & Validation Guide: Spec `004-integracoes-notificacoes`

**Contracts**: [integracoes-notificacoes-contracts.yaml](./contracts/integracoes-notificacoes-contracts.yaml)  
**Data Model**: [data-model.md](./data-model.md)

## 1. Quality Gates Offline (MSW v2)

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## 2. Cenários de Validação Ponta a Ponta (`api-gateway:8080`)

1. **Integrações & Polling (US1)**: Em `/integracoes`, consultar status e logs de auditoria, clicar em **Sincronizar Certificados Agora** e validar o resumo quantitativo.
2. **Notificações & Reenvio (US2)**: Em `/notificacoes`, filtrar por `status = FALHA`, reenviar como `ADMINISTRADOR` e confirmar ausência do botão para `INSTRUMENTADOR`.
3. **Canais Externos (US3)**: Cadastrar um `WEBHOOK` com `segredoHeader`, verificar exibição mascarada, editar sem reenviar segredo e inativar logicamente.
