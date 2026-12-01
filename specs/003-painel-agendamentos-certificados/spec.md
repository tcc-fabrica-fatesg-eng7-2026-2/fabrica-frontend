# Feature Specification: Painel de Vencimentos, Monitoramento, Agendamentos e Validação de Certificados

**Feature Branch**: `003-painel-agendamentos-certificados`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Construir na interface web o Painel de Vencimentos de Calibração com ajuste de cronograma base, disparo manual de monitoramento, ciclo de vida completo de Agendamentos (criação manual, aprovação, cancelamento e reenvio em falha), gestão e validação metrológica de Certificados (APROVADO/REPROVADO com reagendamento corretivo) e visualização/download autenticado do PDF do certificado."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Painel de Vencimentos, Cronograma Base e Disparo de Monitoramento (Priority: P1)

Instrumentadores e administradores precisam acompanhar em tempo real a situação de prazo de todos os instrumentos ativos (`ATRASADO`, `CALIBRAR`, `NO_PRAZO`, `SEM_CRONOGRAMA`), ajustar a data-base de calibração quando necessário e disparar sob demanda a rotina de monitoramento de vencimentos.

**Why this priority**: Fornece a visibilidade operacional diária da planta industrial e evita que instrumentos críticos (`PCC`/`PPRO`) operem com calibração vencida.

**Independent Test**: Pode ser testada filtrando o painel por situação de prazo, criticidade, departamento e busca textual; editando o cronograma base de um instrumento (`dataUltimaCalibracao`, `dataProximaCalibracao`, `ultimoNumeroCertificado`); e acionando "Executar Monitoramento" verificando o resumo quantitativo retornado.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado acessando o Painel de Vencimentos, **When** a tela carrega, **Then** são exibidos indicadores resumidos por situação (`ATRASADO`, `CALIBRAR`, `NO_PRAZO`, `SEM_CRONOGRAMA`) e tabela paginada com TAG, instrumento, departamento, criticidade, datas de calibração, dias para vencimento, badge semântico de situação e indicador se já possui agendamento aberto.
2. **Given** um usuário filtrando por `situacaoPrazo = ATRASADO` ou `equipamentoCritico = true`, **When** aplica os filtros, **Then** apenas os itens compatíveis dentro da sua filial são exibidos.
3. **Given** um usuário selecionando "Ajustar Cronograma" em um instrumento do painel, **When** informa data da última calibração, próxima calibração e último número de certificado e salva, **Then** a situação de prazo e os dias restantes são recalculados imediatamente.
4. **Given** um usuário acionando "Executar Monitoramento", **When** a varredura conclui, **Then** a interface apresenta o resumo (`instrumentosAnalisados`, `agendamentosCriadosAutomaticos`, `agendamentosCriadosPendentes`, `ignoradosJaAbertos`, horário de execução) e atualiza a listagem.

---

### User Story 2 - Ciclo de Vida Completo de Agendamentos de Calibração (Priority: P1)

Operadores técnicos e administradores precisam abrir agendamentos manuais avulsos, acompanhar a evolução de cada agendamento em todos os seus estados (`PENDENTE_APROVACAO` → `SOLICITACAO_ENVIADA` → `AGENDADO_TERCEIRIZADA` → `AGUARDANDO_CERTIFICADO` → `AGUARDANDO_VALIDACAO` → `CONCLUIDO` / `FALHA_INTEGRACAO` / `CANCELADO`), aprovar solicitações pendentes, reenviar falhas de integração e cancelar agendamentos ainda não concluídos informando justificativa.

**Why this priority**: Conduz a orquestração operacional entre a fábrica e a empresa terceirizada, eliminando planilhas manuais e e-mails perdidos.

**Independent Test**: Pode ser testada criando um agendamento manual (inclusive tratando conflito `409` quando já há agendamento aberto), aprovando um agendamento `PENDENTE_APROVACAO`, reenviando um agendamento `FALHA_INTEGRACAO` e cancelando um agendamento aberto mediante justificativa obrigatória (`>= 3` caracteres).

**Acceptance Scenarios**:

1. **Given** um usuário na tela de Agendamentos, **When** filtra por status, instrumento ou filial, **Then** visualiza a tabela paginada com TAG, instrumento, terceirizada, origem (`AUTOMATICO`/`MANUAL`), data prevista, badge de status e ações compatíveis com o estado atual.
2. **Given** um usuário acionando "Novo Agendamento Manual", **When** seleciona instrumento, data prevista, terceirizada opcional, observação e opção "Enviar imediatamente", **Then** o agendamento é criado (ou exibe conflito `409` caso o instrumento já possua agendamento aberto).
3. **Given** um agendamento em `PENDENTE_APROVACAO`, **When** o usuário aciona "Aprovar" (podendo confirmar ou ajustar terceirizada, data prevista e observação), **Then** o status avança para `SOLICITACAO_ENVIADA` e a lista é atualizada.
4. **Given** um agendamento em `FALHA_INTEGRACAO`, **When** o usuário visualiza o motivo da falha e aciona "Reenviar", **Then** o sistema solicita reenvio do comando e atualiza o status.
5. **Given** um agendamento ainda não concluído nem cancelado, **When** o usuário aciona "Cancelar", informa motivo obrigatório (3–500 caracteres) e confirma, **Then** o agendamento muda para `CANCELADO` preservando o motivo registrado.

---

### User Story 3 - Gestão, Validação Metrológica e Download Autenticado de Certificados PDF (Priority: P1)

Um instrumentador ou administrador precisa inspecionar certificados recebidos da terceirizada, baixar/visualizar o PDF oficial de forma autenticada e registrar o parecer técnico metrológico (`APROVADO` ou `REPROVADO`), podendo disparar automaticamente um reagendamento corretivo em caso de reprovação.

**Why this priority**: Fecha o ciclo regulatório e metrológico de auditoria (`AN-NR-MAN-1001`), garantindo que somente instrumentos aprovados avancem sua data de próxima calibração.

**Independent Test**: Pode ser testada listando certificados por status (`AGUARDANDO_VALIDACAO`, `APROVADO`, `REPROVADO`), baixando o PDF de forma autenticada (confirmando ausência de credenciais na URL), validando um certificado como `APROVADO` (com erro encontrado, ponto de maior erro, erro máximo aceitável, unidade e observação) e validando outro como `REPROVADO` com `reagendarCorretiva = true` exibindo o identificador do novo agendamento corretivo criado.

**Acceptance Scenarios**:

1. **Given** um certificado em `AGUARDANDO_VALIDACAO`, **When** o usuário aciona "Baixar PDF", **Then** o sistema solicita o documento com credenciais no cabeçalho seguro (nunca na URL) e inicia o download preservando o nome sugerido pelo servidor, exibindo erro amigável se o PDF ainda não estiver disponível (`404`/`409`/`502`).
2. **Given** um certificado em `AGUARDANDO_VALIDACAO`, **When** o usuário aciona "Validar", preenche os parâmetros metrológicos (`erroMaximoEncontrado`, `pontoMaiorErro`, `erro`, `erroMaximoAceitavel`, `unidadeMedida`, `requerCorrecao`, `observacao`) e escolhe `APROVADO`, **Then** o certificado passa a `APROVADO` (imutável) e o agendamento é concluído com avanço da próxima calibração.
3. **Given** um certificado em `AGUARDANDO_VALIDACAO`, **When** o usuário escolhe `REPROVADO` e marca a opção "Abrir novo agendamento corretivo" (`reagendarCorretiva = true`), **Then** o certificado passa a `REPROVADO`, a data de próxima calibração NÃO avança e a interface confirma a criação do novo agendamento corretivo (`agendamentoCorretivoId`).
4. **Given** um certificado já `APROVADO` ou `REPROVADO`, **When** o usuário abre seus detalhes, **Then** visualiza integralmente o parecer técnico, quem validou e quando, sem exibir botão de nova validação (imutabilidade de auditoria).

---

### Edge Cases

- O que acontece ao tentar validar um certificado já validado em outra aba? O servidor retorna `409 Conflict` e a interface informa a imutabilidade atualizando a tela.
- O que acontece quando o usuário escolhe `APROVADO` no formulário de validação? A opção `reagendarCorretiva` MUST ficar oculta/desabilitada (aplicável apenas quando `statusValidacao = REPROVADO`).
- O que acontece se o PDF externo estiver indisponível (`502 Bad Gateway`) ou o certificado ainda não tiver sido coletado (`409`)? A interface MUST exibir alerta claro com código de correlação sem abrir aba quebrada.
- O que acontece ao tentar cancelar um agendamento já `CONCLUIDO` ou `CANCELADO`? O botão "Cancelar" MUST estar oculto/desabilitado na UI.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar o **Painel de Vencimentos** paginado com contadores visuais e filtros (`filialId`, `departamentoId`, `situacaoPrazo`, `equipamentoCritico`, `q`) e destaque de cor para `ATRASADO`, `CALIBRAR`, `NO_PRAZO` e `SEM_CRONOGRAMA`.
- **FR-002**: O sistema MUST permitir editar o cronograma base (`dataUltimaCalibracao`, `dataProximaCalibracao`, `ultimoNumeroCertificado`) de um instrumento diretamente a partir do painel.
- **FR-003**: O sistema MUST permitir disparar sob demanda o monitoramento de vencimentos e exibir o relatório quantitativo da execução.
- **FR-004**: O sistema MUST listar **Agendamentos** paginados com filtros (`filialId`, `instrumentoId`, `status`) e visualização de detalhes (incluindo `externalCalibrationId`, `externalEquipmentId`, `motivoFalha` e `motivoCancelamento`).
- **FR-005**: O sistema MUST permitir criar agendamento manual (`instrumentoId`, `terceirizadaId`, `dataPrevista`, `enviarImediatamente`, `observacao`) tratando conflito `409` de agendamento aberto duplicado.
- **FR-006**: O sistema MUST disponibilizar ações contextuais por estado do agendamento: **Aprovar** (`PENDENTE_APROVACAO`), **Reenviar** (`FALHA_INTEGRACAO`) e **Cancelar** com motivo obrigatório 3–500 caracteres (qualquer estado exceto `CONCLUIDO` e `CANCELADO`).
- **FR-007**: O sistema MUST listar **Certificados** paginados com filtros (`filialId`, `instrumentoId`, `statusValidacao`, `q`) e exibir modal completo de detalhes metrológicos.
- **FR-008**: O sistema MUST disponibilizar formulário de **Validação Metrológica** exclusivamente para certificados em `AGUARDANDO_VALIDACAO`, com decisão `APROVADO`/`REPROVADO`, medições opcionais, opção condicional `reagendarCorretiva` (apenas para `REPROVADO`) e exibição do `agendamentoCorretivoId` quando gerado.
- **FR-009**: O sistema MUST realizar o download/visualização do **PDF do certificado** usando requisição autenticada com cabeçalho `Authorization: Bearer` e resposta binária (`Blob`), extraindo o nome do arquivo de `Content-Disposition` e nunca colocando token na URL.
- **FR-010**: O sistema MUST atualizar a navegação principal (`AppShell`) promovendo `Painel e Agendamentos` e `Certificados` para módulos ativos e enriquecendo a tela inicial (`OverviewPage`) com atalho/resumo de vencimentos.

### Key Entities *(include if feature involves data)*

- **PainelVencimentoItem**: Estado de vencimento de um instrumento (`instrumentoId`, `tag`, `nome`, `departamentoNome`, `classificacao`, `equipamentoCritico`, `periodicidadeDias`, `agendamentoAutomatico`, `dataUltimaCalibracao`, `dataProximaCalibracao`, `diasParaVencimento`, `situacaoPrazo`, `possuiAgendamentoAberto`).
- **ResumoMonitoramento**: Resultado de varredura sob demanda (`instrumentosAnalisados`, `agendamentosCriadosAutomaticos`, `agendamentosCriadosPendentes`, `ignoradosJaAbertos`, `executadoEm`).
- **Agendamento**: Solicitação de calibração (`id`, `filialId`, `instrumentoId`, `instrumentoTag`, `terceirizadaId`, `tipoOrigem`, `status`, `dataPrevista`, `aprovadoEm`, `externalCalibrationId`, `motivoFalha`, `motivoCancelamento`, `observacao`).
- **Certificado**: Registro metrológico (`id`, `agendamentoId`, `instrumentoId`, `instrumentoTag`, `numeroCertificado`, `numeroCertificadoAnterior`, `dataCalibracao`, `dataEmissaoCertificado`, `erroMaximoEncontrado`, `pontoMaiorErro`, `erro`, `erroMaximoAceitavel`, `unidadeMedida`, `requerCorrecao`, `statusValidacao`, `validadoPorNome`, `validadoEm`, `downloadPdfPath`, `agendamentoCorretivoId`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um operador identifica instrumentos atrasados ou a vencer e aprova ou abre um agendamento em menos de 1 minuto.
- **SC-002**: 100% das transições inválidas de estado de agendamento e validação duplicada de certificado são bloqueadas na interface e cobertas por testes automatizados.
- **SC-003**: 100% dos downloads de PDF ocorrem via requisição autenticada sem exposição de token em URL, com tratamento de erro para indisponibilidade externa (`404`/`409`/`502`).
- **SC-004**: 100% dos cenários de validação `APROVADO` e `REPROVADO` (com e sem `reagendarCorretiva`) são verificados por testes automatizados.

## Assumptions

- **Dependência de rota do `api-gateway` detectada na análise prévia SDD:** O endpoint `PUT /api/v1/instrumentos/{instrumentoId}/cronograma` pertence ao `scheduling-service`, enquanto `/api/v1/instrumentos/**` no `api-gateway` atual (`Reference/fabrica-backend/api-gateway/src/main/resources/application.yml`) aponta para `equipment-service`. Antes do teste integrado real desse endpoint específico, o `api-gateway` do backend deverá declarar uma rota de maior precedência para `/api/v1/instrumentos/*/cronograma` apontando para `scheduling-service` (registrado no `research.md` e no Diário de Bordo do TCC como evidência empírica de bug detectado antes da codificação!).
