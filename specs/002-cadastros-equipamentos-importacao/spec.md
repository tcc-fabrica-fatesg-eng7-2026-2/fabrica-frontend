# Feature Specification: Cadastros Industriais, Instrumentos AN-NR-MAN-1001, Importação em Lote e Parâmetros

**Feature Branch**: `002-cadastros-equipamentos-importacao`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Construir na interface web o módulo completo de Cadastros Industriais cobrindo Filiais, Departamentos/Áreas, Empresas Terceirizadas, Instrumentos de Medição alinhados à planilha AN-NR-MAN-1001, Importação em lote (.xlsx/.csv) e Parâmetros Operacionais (globais e por filial), respeitando RBAC e isolamento multi-filial."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gestão de Filiais, Departamentos e Empresas Terceirizadas (Priority: P1)

Um administrador precisa manter atualizada a estrutura organizacional da fábrica (Filiais, Departamentos/Áreas por filial e Empresas Terceirizadas credenciadas para calibração) para que todos os instrumentos possam ser vinculados corretamente antes de entrar no ciclo de calibração.

**Why this priority**: Filiais, departamentos e empresas terceirizadas são entidades estruturais obrigatórias para o cadastro de instrumentos e para a importação da planilha `AN-NR-MAN-1001`.

**Independent Test**: Pode ser testada integralmente cadastrando, filtrando, editando e inativando logicamente uma filial (como administrador global), um departamento vinculado a uma filial ativa e uma empresa terceirizada, validando conflitos de duplicidade e bloqueio de inativação quando há dependências ativas.

**Acceptance Scenarios**:

1. **Given** um administrador global autenticado na área de Filiais, **When** ele cadastra uma nova filial com nome, CNPJ válido e endereço opcional, **Then** a filial é criada como ativa e aparece imediatamente na listagem paginada.
2. **Given** um administrador tentando inativar uma filial que ainda possui departamentos ou instrumentos ativos, **When** confirma a inativação, **Then** o sistema bloqueia a operação exibindo mensagem clara informando o vínculo ativo.
3. **Given** um usuário local (administrador local ou instrumentador) na área de Filiais ou Departamentos, **When** consulta a listagem, **Then** visualiza apenas os dados da própria filial; para `INSTRUMENTADOR`, todas as ações de criação, edição e inativação permanecem ocultas/bloqueadas.
4. **Given** um administrador na área de Departamentos/Áreas, **When** cria ou edita um departamento associado a uma filial ativa (nome, código e descrição opcionais), **Then** o registro é persistido respeitando unicidade de nome por filial.
5. **Given** um administrador na área de Empresas Terceirizadas, **When** cadastra, edita ou inativa uma empresa credenciada (nome, CNPJ, e-mail, telefone e código externo), **Then** o cadastro é atualizado preservando unicidade de CNPJ e impedindo inativação quando vinculada a instrumentos ativos.

---

### User Story 2 - Gestão Completa de Instrumentos de Medição AN-NR-MAN-1001 (Priority: P1)

Administradores e instrumentadores da unidade fabril precisam consultar, filtrar em profundidade, cadastrar e editar instrumentos de medição com todos os atributos metrológicos da planilha `AN-NR-MAN-1001`, enquanto apenas administradores podem inativar logicamente instrumentos descontinuados.

**Why this priority**: O cadastro de instrumentos é o núcleo de dados do domínio industrial, alimentando diretamente o painel de vencimentos, agendamentos e validações de certificados.

**Independent Test**: Pode ser testada filtrando instrumentos por departamento, classificação (`PCC`/`PPRO`/`NORMA`/`CONTROLE`), criticidade, frequência, agendamento automático, status e busca textual; cadastrando um instrumento completo com validação de faixas e periodicidade; editando atributos como `INSTRUMENTADOR` da filial; e confirmando que apenas `ADMINISTRADOR` pode inativar.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado no módulo de Instrumentos, **When** combina filtros de filial, departamento, terceirizada padrão, classificação (`PCC`, `PPRO`, `NORMA`, `CONTROLE`), equipamento crítico, frequência (`SEMESTRAL`, `ANUAL`, `PERSONALIZADA`), agendamento automático, status e busca textual, **Then** a tabela paginada exibe somente os instrumentos correspondentes com destaque visual para criticidade e classificação.
2. **Given** um `ADMINISTRADOR` ou `INSTRUMENTADOR` (dentro da própria filial) acionando "Novo Instrumento", **When** preenche TAG, nome, filial, departamento, localização, unidade de medida, classificação, criticidade, frequência, periodicidade (obrigatória quando `PERSONALIZADA`), ranges/faixas de uso, TAG anterior, cor da etiqueta, equipamento associado, nº SAP, nº plano, terceirizada padrão e agendamento automático, **Then** o instrumento é criado como ativo e exibido na listagem.
3. **Given** um usuário informando faixa de medição inválida (`rangeInicial >= rangeFinal` ou `faixaUsoInicial >= faixaUsoFinal`) ou frequência `PERSONALIZADA` sem periodicidade em dias válida (`1..3650`), **When** tenta salvar, **Then** a interface bloqueia o envio destacando o erro junto ao campo correspondente.
4. **Given** um `INSTRUMENTADOR` visualizando a listagem de instrumentos da própria filial, **When** consulta os botões de ação, **Then** pode visualizar detalhes, cadastrar e editar instrumentos da sua filial, mas o botão "Inativar" não é exibido (exclusivo de `ADMINISTRADOR`).
5. **Given** um `ADMINISTRADOR` acionando "Inativar" em um instrumento ativo e confirmando no diálogo, **Then** o instrumento passa a `Inativo` sem perder seu histórico metrológico.

---

### User Story 3 - Importação em Lote da Planilha AN-NR-MAN-1001 (Priority: P1)

Um administrador precisa importar centenas de instrumentos de uma unidade fabril diretamente a partir da planilha padrão `AN-NR-MAN-1001` (`.xlsx` ou `.csv`), acompanhando um relatório consolidado de criados, atualizados, ignorados e eventuais erros por aba e linha.

**Why this priority**: Viabiliza a carga inicial real da fábrica e demonstração imediata com a planilha oficial do TCC sem digitação manual registro a registro.

**Independent Test**: Pode ser testada como `ADMINISTRADOR` selecionando filial (quando global), anexando arquivo `.xlsx` ou `.csv`, disparando o envio e inspecionando o relatório detalhado (`totalLidas`, `criados`, `atualizados`, `ignorados` e tabela `erros[]` com aba, linha, TAG e motivo), além de validar bloqueio de extensões inválidas e ocultação para `INSTRUMENTADOR`.

**Acceptance Scenarios**:

1. **Given** um administrador global abrindo o diálogo de Importação `AN-NR-MAN-1001`, **When** seleciona a filial de destino e escolhe um arquivo `.xlsx` ou `.csv` válido e confirma, **Then** o sistema envia o arquivo e apresenta um resumo estruturado com total lido, criados, atualizados, ignorados e lista detalhada de eventuais erros (aba, linha, TAG, motivo), atualizando automaticamente a listagem de instrumentos.
2. **Given** um administrador local abrindo a importação, **When** seleciona um arquivo válido, **Then** a filial de destino é inferida automaticamente como a sua própria filial sem permitir escolha de outra unidade.
3. **Given** um administrador tentando selecionar um arquivo com extensão diferente de `.xlsx`/`.csv` ou vazio, **When** tenta enviar, **Then** a interface impede o envio com mensagem clara de formato aceito.

---

### User Story 4 - Gestão de Parâmetros Operacionais Globais e por Filial (Priority: P2)

Um administrador precisa consultar os parâmetros operacionais resolvidos por filial (como dias de antecedência de aviso de vencimento e políticas padrão) e alterar valores globais ou específicos de uma unidade fabril com validação aderente ao tipo do parâmetro.

**Why this priority**: Permite ajustar dinamicamente o comportamento do monitoramento de vencimentos sem recompilar ou reimplantar serviços.

**Independent Test**: Pode ser testada listando parâmetros resolvidos (exibindo se o valor efetivo vem do escopo Global ou da Filial), editando um parâmetro do tipo `NUMERO`, `BOOLEAN`, `LISTA` ou `TEXTO` como administrador, verificando validação de tipo/valores permitidos e confirmando modo somente leitura para `INSTRUMENTADOR`.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado na tela de Parâmetros, **When** seleciona uma filial (ou visualiza a própria), **Then** a tela lista cada parâmetro com chave, descrição, tipo de valor, origem efetiva (`Global` vs `Filial`) e valor vigente.
2. **Given** um `ADMINISTRADOR` editando um parâmetro do tipo `LISTA` ou `BOOLEAN`, **When** abre o formulário de edição, **Then** a interface apresenta controle compatível (seleção restrita aos `valoresPermitidos` ou alternância booleana) e aplica a atualização imediatamente.
3. **Given** um `INSTRUMENTADOR` acessando a tela de Parâmetros, **When** visualiza os registros, **Then** pode consultar os valores vigentes em modo somente leitura, sem controles de alteração.

---

### Edge Cases

- O que acontece se um administrador tentar cadastrar uma Filial ou Terceirizada com CNPJ já existente ou um Instrumento com TAG duplicada na mesma filial? O sistema MUST preservar o formulário preenchido e destacar o conflito `409` no campo correspondente.
- O que acontece se um administrador tentar editar um departamento para outra filial? O vínculo de filial do departamento MUST permanecer imutável na edição.
- O que acontece quando `frequencia` é alterada de `PERSONALIZADA` para `SEMESTRAL` (180 dias) ou `ANUAL` (365 dias) no formulário de instrumento? A interface MUST sinalizar a periodicidade padrão correspondente e ocultar/opcionalizar a entrada manual de dias.
- O que acontece se a importação `AN-NR-MAN-1001` concluir com sucesso parcial (alguns criados e alguns erros por linha)? O relatório MUST exibir claramente tanto os contadores de sucesso quanto a tabela completa de erros por aba/linha para correção.
- O que acontece se um administrador local tentar criar uma nova Filial? A ação MUST estar oculta/bloqueada (exclusiva de `ADMINISTRADOR` global).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar área de navegação "Cadastros Industriais" com abas/rotas dedicadas para `Instrumentos`, `Filiais`, `Departamentos`, `Terceirizadas` e `Parâmetros`.
- **FR-002**: O sistema MUST permitir listagem paginada, busca, visualização de detalhes, cadastro, edição e inativação lógica de **Filiais** (escrita exclusiva para `ADMINISTRADOR` global; leitura escopada por filial).
- **FR-003**: O sistema MUST permitir listagem paginada com filtros (`filialId`, `ativo`, `q`), cadastro, edição e inativação lógica de **Departamentos/Áreas** (escrita exclusiva para `ADMINISTRADOR`, respeitando escopo de filial).
- **FR-004**: O sistema MUST permitir listagem paginada com filtros (`ativo`, `q`), cadastro, edição e inativação lógica de **Empresas Terceirizadas** (escrita exclusiva para `ADMINISTRADOR`).
- **FR-005**: O sistema MUST permitir listagem paginada de **Instrumentos** com filtros combinados (`filialId`, `departamentoId`, `terceirizadaPadraoId`, `classificacao`, `equipamentoCritico`, `frequencia`, `agendamentoAutomatico`, `ativo`, `q`), reiniciando a paginação a cada alteração de filtro.
- **FR-006**: O sistema MUST permitir visualizar todos os atributos `AN-NR-MAN-1001` de um instrumento (TAG, etiqueta anterior, cor, departamento, localização, equipamento associado, descrição, range, faixa de uso, unidade de medida, classificação, criticidade, frequência, periodicidade em dias, nº SAP, nº plano, terceirizada padrão, agendamento automático e status).
- **FR-007**: O sistema MUST permitir que `ADMINISTRADOR` e `INSTRUMENTADOR` (na própria filial) cadastrem e editem instrumentos, validando intervalos numéricos (`rangeInicial < rangeFinal`, `faixaUsoInicial < faixaUsoFinal`) e obrigatoriedade de `periodicidadeDias` (`1..3650`) quando `frequencia = PERSONALIZADA`.
- **FR-008**: O sistema MUST restringir a inativação lógica de instrumentos exclusivamente ao perfil `ADMINISTRADOR`, mediante diálogo de confirmação explícito.
- **FR-009**: O sistema MUST disponibilizar fluxo de importação em lote `.xlsx`/`.csv` (`AN-NR-MAN-1001`) exclusivo para `ADMINISTRADOR`, exigindo seleção de filial para admin global e apresentando relatório consolidado (`totalLidas`, `criados`, `atualizados`, `ignorados`, `erros[]`).
- **FR-010**: O sistema MUST listar os **Parâmetros Operacionais** resolvidos com precedência filial → global, indicando claramente a origem efetiva do valor.
- **FR-011**: O sistema MUST permitir exclusivamente a `ADMINISTRADOR` atualizar valores de parâmetros (escopo global `-1` apenas para admin global; escopo da filial para admin local/global), adaptando o campo de entrada ao `tipoValor` (`NUMERO`, `LISTA`, `BOOLEAN`, `TEXTO`).
- **FR-012**: O sistema MUST tratar todos os erros estruturados (`400`, `403`, `404`, `409`, `422`) com mensagens acionáveis por campo e identificador de correlação.

### Key Entities *(include if feature involves data)*

- **Filial**: Unidade fabril (`id`, `nome`, `cnpj`, `endereco`, `ativo`, `createdAt`, `updatedAt`).
- **Departamento**: Área/setor vinculado a uma filial (`id`, `filialId`, `nome`, `codigo`, `descricao`, `ativo`, `createdAt`, `updatedAt`).
- **EmpresaTerceirizada**: Laboratório/empresa credenciada (`id`, `nome`, `cnpj`, `emailContato`, `telefoneContato`, `codigoExterno`, `ativo`, `createdAt`, `updatedAt`).
- **Instrumento**: Equipamento de medição alinhado à `AN-NR-MAN-1001` (`id`, `filialId`, `departamentoId`, `departamentoNome`, `terceirizadaPadraoId`, `terceirizadaPadraoNome`, `tag`, `tagAnterior`, `corEtiqueta`, `nome`, `localizacao`, `equipamentoAssociado`, `descricao`, `rangeInicial`, `rangeFinal`, `faixaUsoInicial`, `faixaUsoFinal`, `unidadeMedida`, `classificacao`, `equipamentoCritico`, `frequencia`, `periodicidadeDias`, `numeroSap`, `numeroPlano`, `agendamentoAutomatico`, `ativo`, `createdAt`, `updatedAt`).
- **RelatorioImportacao**: Resultado consolidado de carga em lote (`totalLidas`, `criados`, `atualizados`, `ignorados`, `erros[{ aba, linha, tag, motivo }]`).
- **ParametroOperacional**: Configuração resolvida (`chave`, `descricao`, `tipoValor`, `porFilial`, `filialIdEfetiva`, `valor`, `valoresPermitidos`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um administrador consegue cadastrar uma filial, criar um departamento, vincular uma terceirizada e registrar um instrumento `AN-NR-MAN-1001` completo em menos de 3 minutos.
- **SC-002**: 100% dos atributos obrigatórios e opcionais da planilha `AN-NR-MAN-1001` suportados pelo serviço de cadastros são visualizáveis e editáveis na interface.
- **SC-003**: A importação em lote `.xlsx`/`.csv` exibe relatório completo de sucesso e erros por aba/linha em 100% das execuções válidas ou parcialmente válidas.
- **SC-004**: 100% das regras de RBAC (escrita de filiais apenas admin global; escrita de departamentos/terceirizadas/parâmetros/inativação apenas admin; criação/edição de instrumentos permitida a instrumentador da filial) são verificadas por testes automatizados.

## Assumptions

- O endpoint de importação recebe `multipart/form-data` com campo `file` e query param `filialId` opcional (obrigatório para admin global).
- Ao concluir esta Spec `002`, o item "Filiais e Equipamentos" no menu lateral (`AppShell`) deixa o estado "Em breve" e passa a ser um módulo ativo de navegação, integrando-se opcionalmente ao seletor de filiais da Spec `001`.
