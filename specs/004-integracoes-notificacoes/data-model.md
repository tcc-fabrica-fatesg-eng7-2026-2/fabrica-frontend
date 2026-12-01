# Data Model & Validation Rules: Spec `004-integracoes-notificacoes`

**Backend Reference**: `Reference/fabrica-backend/specs/004-integracao-terceirizada/contracts/integration-openapi.yaml` e `specs/007-.../spec007-openapi.yaml`

## 1. Enums

- `StatusIntegracao`: `'PENDENTE' | 'AGENDADA' | 'CERTIFICADO_COLETADO' | 'FALHA_ENVIO'`
- `TipoOperacaoIntegracao`: `'BOOKING_SENT' | 'BOOKING_FAILED' | 'POLLING_CHECK' | 'CERTIFICATE_COLLECTED' | 'POLLING_ERROR' | 'ERP_EXPORT_AUDIT'`
- `CanalEnvioNotificacao`: `'EMAIL' | 'WEBHOOK'`
- `StatusNotificacao`: `'PENDENTE' | 'ENVIADA' | 'FALHA'`
- `TipoCanalExterno`: `'WEBHOOK' | 'EMAIL_EXTRA'`

## 2. Entidades e Restrições de Campos

| Entidade | Campos e Restrições Canônicas |
|---|---|
| `IntegracaoCalibracao` | `id`, `agendamentoId`, `filialId`, `instrumentoId`, `instrumentoTag`, `externalEquipmentId`, `externalCalibrationId`, `status` (`StatusIntegracao`), `tentativas`, `ultimoErro`, `numeroCertificadoColetado`, `ultimaConsultaEm`, `coletadoEm`, `createdAt`, `updatedAt` |
| `LogIntegracao` | `id`, `filialId`, `agendamentoId`, `tipoOperacao` (`TipoOperacaoIntegracao`), `sucesso`, `codigoStatusExterno`, `mensagem`, `ocorridoEm` |
| `SincronizacaoResumo` | `consultadas`, `certificadosColetados`, `aindaPendentes`, `erros`, `executadoEm` |
| `Notificacao` | `id`, `filialId`, `canal` (`CanalEnvioNotificacao`), `status` (`StatusNotificacao`), `tipoEvento`, `destinatario`, `assunto`, `erroMensagem`, `tentativas`, `enviadoEm`, `createdAt` |
| `CanalNotificacao` | `CanalNotificacao.id`, `CanalNotificacao.filialId` (UUID obrigatório), `CanalNotificacao.tipo` (`WEBHOOK` \| `EMAIL_EXTRA`), `CanalNotificacao.nome` (2..120), `CanalNotificacao.destino` (URL `http/https` se `WEBHOOK`, e-mail válido se `EMAIL_EXTRA`), `CanalNotificacao.segredoHeader` (write-only opcional), `CanalNotificacao.segredoMascarado` (read-only), `CanalNotificacao.eventosHabilitados` (default `'ALL'`), `CanalNotificacao.ativo` (boolean) |
