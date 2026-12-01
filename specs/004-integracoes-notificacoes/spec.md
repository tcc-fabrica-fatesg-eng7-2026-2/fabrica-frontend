# Feature Specification: Monitoramento de Integrações Terceirizadas e Central de Notificações

**Feature Branch**: `004-integracoes-notificacoes`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Construir na interface web o monitoramento de integrações externas com a empresa terceirizada (status das calibrações integradas, logs de auditoria Metrika/ERP e disparo de sincronização sob demanda) e a central de notificações (histórico de envios com reenvio para falhas e gestão CRUD de canais externos Webhook/E-mail extra)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Monitoramento de Integrações Externas e Sincronização Sob Demanda (Priority: P1)

Operadores técnicos e administradores precisam acompanhar o estado das calibrações enviadas à empresa terceirizada (`PENDENTE`, `AGENDADA`, `CERTIFICADO_COLETADO`, `FALHA_ENVIO`), inspecionar a trilha completa de logs de integração (inclusive falhas e auditoria ERP) e acionar manualmente a sincronização de coleta de certificados sem esperar o próximo ciclo automático.

**Why this priority**: Torna visível e auditável a integração assíncrona com a terceirizada (ACL Metrika), permitindo diagnóstico rápido de falhas externas e demonstração imediata do polling de certificados na banca do TCC.

**Independent Test**: Pode ser testada filtrando a listagem de status de integrações por status/agendamento/filial, filtrando logs de auditoria por tipo de operação (`BOOKING_SENT`, `BOOKING_FAILED`, `POLLING_CHECK`, `CERTIFICATE_COLLECTED`, `POLLING_ERROR`, `ERP_EXPORT_AUDIT`) e sucesso/falha, e acionando "Sincronizar Agora" exibindo o resumo quantitativo retornado.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado na aba "Status de Integrações", **When** aplica filtros por status (`PENDENTE`, `AGENDADA`, `CERTIFICADO_COLETADO`, `FALHA_ENVIO`), `agendamentoId` ou `filialId` (quando global), **Then** a tabela paginada exibe TAG, identificadores externos (`externalCalibrationId` / `externalEquipmentId`), status, contagem de tentativas, último erro (quando houver), certificado coletado e data da última consulta.
2. **Given** um usuário acionando "Sincronizar Certificados Agora", **When** a rotina conclui, **Then** a interface exibe o resumo (`consultadas`, `certificadosColetados`, `aindaPendentes`, `erros`, horário de execução) e recarrega automaticamente as tabelas de status e logs.
3. **Given** um usuário na aba "Logs de Auditoria", **When** filtra por tipo de operação (`BOOKING_SENT`, `BOOKING_FAILED`, `POLLING_CHECK`, `CERTIFICATE_COLLECTED`, `POLLING_ERROR`, `ERP_EXPORT_AUDIT`) e resultado (`Sucesso` / `Falha`), **Then** visualiza a trilha cronológica com código HTTP externo, mensagem e timestamp.

---

### User Story 2 - Histórico de Notificações e Reenvio de Falhas (Priority: P1)

Administradores e instrumentadores precisam consultar o histórico de notificações enviadas pela plataforma (E-mail e Webhook) para acompanhar alertas de vencimento, aprovações e certificados recebidos; administradores precisam reenviar notificações que falharam.

**Why this priority**: Garante rastreabilidade das comunicações críticas da fábrica e recuperação operacional em caso de indisponibilidade temporária de servidor SMTP ou webhook externo.

**Independent Test**: Pode ser testada listando notificações filtradas por canal (`EMAIL`/`WEBHOOK`), status (`PENDENTE`/`ENVIADA`/`FALHA`) e tipo de evento; reenviando uma notificação `FALHA` como `ADMINISTRADOR`; e confirmando que `INSTRUMENTADOR` não vê o botão "Reenviar".

**Acceptance Scenarios**:

1. **Given** um usuário na aba "Histórico de Notificações", **When** filtra por canal (`EMAIL`, `WEBHOOK`), status (`PENDENTE`, `ENVIADA`, `FALHA`) ou `tipoEvento`, **Then** a listagem paginada exibe destinatário, canal, evento, status, tentativas e data de envio.
2. **Given** um `ADMINISTRADOR` visualizando uma notificação com status `FALHA`, **When** aciona "Reenviar", **Then** o sistema solicita nova tentativa, exibe feedback do resultado e atualiza o status na listagem.
3. **Given** um `INSTRUMENTADOR` na mesma listagem, **When** visualiza notificações com status `FALHA`, **Then** o botão "Reenviar" não é exibido.

---

### User Story 3 - Gestão de Canais Externos de Notificação (Priority: P2)

Um administrador precisa cadastrar, editar e inativar logicamente canais externos de notificação por filial (Webhooks HTTP com cabeçalho secreto opcional e E-mails adicionais), mantendo segredos sempre mascarados após o salvamento.

**Why this priority**: Permite integrar o sistema de calibração com ferramentas corporativas (Teams/Slack/ERP/e-mails gerenciais) sem alterar código.

**Independent Test**: Pode ser testada como `ADMINISTRADOR` cadastrando um canal `WEBHOOK` (com URL `https://...` e `segredoHeader` opcional) e um `EMAIL_EXTRA`, verificando mascaramento do segredo na listagem, editando `eventosHabilitados` e inativando logicamente com confirmação; e confirmando bloqueio de escrita para `INSTRUMENTADOR`.

**Acceptance Scenarios**:

1. **Given** um `ADMINISTRADOR` na aba "Canais Externos", **When** cadastra um canal `WEBHOOK` com nome, filial, destino (URL válida), segredo opcional e eventos habilitados (padrão `ALL`), **Then** o canal é criado e listado exibindo o segredo mascarado (nunca em texto puro).
2. **Given** um `ADMINISTRADOR` editando um canal existente, **When** altera nome, destino ou eventos deixando o campo de segredo vazio, **Then** o canal é atualizado preservando o segredo anterior.
3. **Given** um `ADMINISTRADOR` inativando logicamente um canal com confirmação explícita, **Then** o canal deixa de receber novos disparos preservando histórico.
4. **Given** um `INSTRUMENTADOR` acessando a aba "Canais Externos", **Then** visualiza apenas os canais da sua filial em modo somente leitura, sem botões de criar, editar ou inativar.

---

### Edge Cases

- O que acontece ao tentar cadastrar um canal `WEBHOOK` com destino que não seja URL HTTP/HTTPS válida, ou um canal `EMAIL_EXTRA` com destino que não seja e-mail válido? A interface MUST validar o formato de `destino` dinamicamente conforme `tipo`.
- O que acontece quando um usuário clica em "Reenviar" em uma notificação com status `ENVIADA` ou `PENDENTE`? O botão "Reenviar" MUST estar visível/habilitado exclusivamente para notificações com status `FALHA` e perfil `ADMINISTRADOR`.
- O que acontece se a sincronização manual retornar erros externos (`erros > 0`)? A interface MUST exibir alerta de aviso destacando quantos erros ocorreram com atalho direto para a aba "Logs de Auditoria" filtrada por `sucesso = false`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar módulo "Integrações e Notificações" promovendo o item do `AppShell` para módulo ativo com abas dedicadas: `Status de Integrações`, `Logs de Auditoria`, `Histórico de Notificações` e `Canais Externos`.
- **FR-002**: O sistema MUST listar paginadamente o status de integrações com filtros (`filialId`, `agendamentoId`, `status`) exibindo tentativas, identificadores externos, último erro e certificado coletado.
- **FR-003**: O sistema MUST listar paginadamente os logs de integração com filtros (`filialId`, `agendamentoId`, `tipoOperacao`, `sucesso`).
- **FR-004**: O sistema MUST permitir disparar sob demanda a sincronização de certificados exibindo o resumo quantitativo (`consultadas`, `certificadosColetados`, `aindaPendentes`, `erros`, `executadoEm`).
- **FR-005**: O sistema MUST listar paginadamente o histórico de notificações com filtros (`filialId`, `canal`, `status`, `tipoEvento`).
- **FR-006**: O sistema MUST permitir exclusivamente a `ADMINISTRADOR` acionar o reenvio de notificações com status `FALHA`.
- **FR-007**: O sistema MUST listar paginadamente os canais externos de notificação da filial mantendo qualquer segredo mascarado.
- **FR-008**: O sistema MUST permitir exclusivamente a `ADMINISTRADOR` criar, editar e inativar logicamente canais externos (`WEBHOOK` e `EMAIL_EXTRA`) com validação condicional do campo `destino` por tipo e preservação do segredo quando omitido na edição.

### Key Entities *(include if feature involves data)*

- **IntegracaoCalibracao**: Estado da integração externa (`id`, `agendamentoId`, `filialId`, `instrumentoId`, `instrumentoTag`, `externalEquipmentId`, `externalCalibrationId`, `status`, `tentativas`, `ultimoErro`, `numeroCertificadoColetado`, `ultimaConsultaEm`, `coletadoEm`).
- **LogIntegracao**: Trilha de auditoria (`id`, `filialId`, `agendamentoId`, `tipoOperacao`, `sucesso`, `codigoStatusExterno`, `mensagem`, `ocorridoEm`).
- **ResumoSincronizacao**: Retorno do polling sob demanda (`consultadas`, `certificadosColetados`, `aindaPendentes`, `erros`, `executadoEm`).
- **Notificacao**: Registro de disparo (`id`, `filialId`, `canal`, `status`, `tipoEvento`, `destinatario`, `assunto`, `erroMensagem`, `tentativas`, `enviadoEm`, `createdAt`).
- **CanalNotificacao**: Configuração de canal externo (`id`, `filialId`, `tipo`, `nome`, `destino`, `segredoMascarado`, `eventosHabilitados`, `ativo`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um operador diagnostica uma falha de envio à terceirizada e dispara sincronização manual em menos de 30 segundos.
- **SC-002**: 100% dos canais cadastrados exibem segredos mascarados na interface (0 segredos em texto puro após criação/listagem).
- **SC-003**: 100% das restrições RBAC (`ADMINISTRADOR` para reenvio de notificação e CRUD de canais) e validações condicionais (`WEBHOOK` vs `EMAIL_EXTRA`) são cobertas por testes automatizados.

## Assumptions

- O disparo sob demanda de sincronização (`POST /api/v1/integracoes/sincronizar`) é permitido a usuários autenticados (`ADMINISTRADOR` e `INSTRUMENTADOR`) conforme contrato do `integration-service`.
