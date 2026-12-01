# Data Model & State Machines: Spec `003-painel-agendamentos-certificados`

**Backend Reference**: `Reference/fabrica-backend/specs/003-agendamento-certificados/contracts/scheduling-openapi.yaml` e `specs/007-.../spec007-openapi.yaml`

## 1. Enums

- `SituacaoPrazo`: `'NO_PRAZO' | 'CALIBRAR' | 'ATRASADO' | 'SEM_CRONOGRAMA'`
- `TipoOrigemAgendamento`: `'AUTOMATICO' | 'MANUAL'`
- `StatusAgendamento`: `'PENDENTE_APROVACAO' | 'SOLICITACAO_ENVIADA' | 'AGENDADO_TERCEIRIZADA' | 'AGUARDANDO_CERTIFICADO' | 'AGUARDANDO_VALIDACAO' | 'CONCLUIDO' | 'FALHA_INTEGRACAO' | 'CANCELADO'`
- `StatusValidacaoCertificado`: `'AGUARDANDO_VALIDACAO' | 'APROVADO' | 'REPROVADO'`

## 2. Entidades e Restrições de Campos

| Entidade | Campos e Restrições Canônicas |
|---|---|
| `PainelVencimentoItem` | `PainelVencimentoItem.instrumentoId` (UUID), `filialId`, `departamentoId`, `departamentoNome`, `terceirizadaPadraoId`, `terceirizadaPadraoNome`, `tag`, `nome`, `classificacao`, `equipamentoCritico`, `periodicidadeDias`, `agendamentoAutomatico`, `dataUltimaCalibracao` (date nullable), `dataProximaCalibracao` (date nullable), `ultimoNumeroCertificado` (nullable <=80), `diasParaVencimento` (int nullable), `situacaoPrazo` (enum), `possuiAgendamentoAberto` (boolean) |
| `UpdateCronogramaRequest` | `UpdateCronogramaRequest.dataUltimaCalibracao` (date nullable), `dataProximaCalibracao` (date nullable), `ultimoNumeroCertificado` (nullable <=80) |
| `MonitoramentoExecucao` | `instrumentosAnalisados`, `agendamentosCriadosAutomaticos`, `agendamentosCriadosPendentes`, `ignoradosJaAbertos`, `executadoEm` |
| `CreateAgendamentoRequest` | `CreateAgendamentoRequest.instrumentoId` (UUID obrigatório), `terceirizadaId` (UUID nullable), `dataPrevista` (date YYYY-MM-DD obrigatório), `enviarImediatamente` (boolean default false), `observacao` (nullable <=1000) |
| `AprovarAgendamentoRequest` | `terceirizadaId` (UUID nullable), `dataPrevista` (date nullable), `observacao` (nullable <=1000) |
| `CancelarAgendamentoRequest` | `CancelarAgendamentoRequest.motivo` (obrigatório, 3..500 chars) |
| `Agendamento` | `id`, `filialId`, `instrumentoId`, `instrumentoTag`, `instrumentoNome`, `terceirizadaId`, `terceirizadaNome`, `tipoOrigem`, `status`, `dataPrevista`, `aprovadoPorInstrumentadorId`, `aprovadoEm`, `externalCalibrationId`, `externalEquipmentId`, `motivoFalha`, `motivoCancelamento`, `observacao`, `createdAt`, `updatedAt` |
| `ValidarCertificadoRequest` | `ValidarCertificadoRequest.statusValidacao` (`APROVADO` \| `REPROVADO`), `erroMaximoEncontrado` (number nullable), `pontoMaiorErro` (string/number nullable <=80), `erro` (number nullable), `erroMaximoAceitavel` (number nullable), `unidadeMedida` (nullable <=30), `requerCorrecao` (boolean nullable), `reagendarCorretiva` (boolean opcional, só quando `REPROVADO`), `observacao` (nullable <=1000) |
| `Certificado` | `id`, `filialId`, `agendamentoId`, `instrumentoId`, `instrumentoTag`, `numeroCertificado`, `numeroCertificadoAnterior`, `dataCalibracao`, `dataEmissaoCertificado`, `conformidadeExterna`, `urlPdfExterno`, `downloadPdfPath`, `agendamentoCorretivoId`, `erroMaximoEncontrado`, `pontoMaiorErro`, `erro`, `erroMaximoAceitavel`, `unidadeMedida`, `requerCorrecao`, `statusValidacao`, `validadoPorInstrumentadorId`, `validadoPorNome`, `validadoEm`, `observacao`, `createdAt`, `updatedAt` |

## 3. Matriz de Ações por `StatusAgendamento`

| Status | Aprovar | Reenviar | Cancelar | Baixar PDF / Validar |
|---|---|---|---|---|
| `PENDENTE_APROVACAO` | Sim | Não | Sim | Não |
| `SOLICITACAO_ENVIADA` / `AGENDADO_TERCEIRIZADA` / `AGUARDANDO_CERTIFICADO` | Não | Não | Sim | Não |
| `FALHA_INTEGRACAO` | Não | Sim | Sim | Não |
| `AGUARDANDO_VALIDACAO` | Não | Não | Sim | Via aba Certificados |
| `CONCLUIDO` / `CANCELADO` | Não | Não | Não | Somente consulta / PDF (se concluído) |
