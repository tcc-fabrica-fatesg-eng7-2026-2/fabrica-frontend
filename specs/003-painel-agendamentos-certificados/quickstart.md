# Quickstart & Validation Guide: Spec `003-painel-agendamentos-certificados`

**Contracts**: [scheduling-frontend-contracts.yaml](./contracts/scheduling-frontend-contracts.yaml)  
**Data Model**: [data-model.md](./data-model.md)

## 1. Quality Gates Offline (MSW v2)

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## 2. Cenários de Validação Ponta a Ponta (`api-gateway:8080`)

1. **Painel & Monitoramento (US1)**: Abrir `/painel`, filtrar `ATRASADO`, ajustar cronograma base de um instrumento e acionar "Executar Monitoramento" confirmando contadores do resumo.
2. **Agendamentos Saga (US2)**: Abrir agendamento manual em `/agendamentos`, aprovar um item `PENDENTE_APROVACAO`, reenviar item `FALHA_INTEGRACAO` e cancelar item aberto com justificativa.
3. **Certificados & PDF Autenticado (US3)**: Em `/certificados`, baixar o PDF (confirmando download via `Blob` sem token na URL), validar um certificado `APROVADO` e outro `REPROVADO` com `reagendarCorretiva = true` conferindo o novo agendamento corretivo.
