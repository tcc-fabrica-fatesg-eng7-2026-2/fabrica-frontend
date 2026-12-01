# Feature Specification: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores

**Feature Branch**: `001-fundacao-auth-iam`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Construir a fundação da interface web do Sistema de Automação de Calibração de Instrumentos da fábrica, cobrindo autenticação de usuários, renovação transparente de sessão, estrutura de navegação adaptada a perfil (RBAC) e filial, consulta de perfil próprio, indicador de disponibilidade do sistema e gestão completa (listagem, filtros, cadastro, edição e inativação lógica) de instrumentadores."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Acesso Seguro, Sessão Contínua e Encerramento (Priority: P1)

Um administrador ou instrumentador da fábrica acessa a aplicação web, confirma que o sistema está disponível, autentica-se com seu login e senha e permanece operando durante toda a jornada de trabalho sem ser desconectado abruptamente quando sua credencial temporária expira, podendo encerrar sua sessão com segurança ao finalizar o turno.

**Why this priority**: É a porta de entrada obrigatória de todo o sistema. Sem autenticação segura, proteção de rotas e renovação contínua de sessão, nenhum módulo operacional da fábrica pode ser utilizado com rastreabilidade.

**Independent Test**: Pode ser testada integralmente tentando abrir uma página interna sem sessão (sendo redirecionado ao login), autenticando-se com credenciais válidas, recarregando a página com a sessão preservada, simulando expiração da credencial temporária com renovação transparente bem-sucedida, tentando login com senha incorreta ou usuário inativo, e realizando logout.

**Acceptance Scenarios**:

1. **Given** um visitante não autenticado tentando acessar qualquer área interna do sistema, **When** a aplicação carrega, **Then** ele é redirecionado para a tela de login e a rota originalmente desejada é preservada para retorno após autenticação bem-sucedida.
2. **Given** um visitante na tela de login, **When** a página é aberta, **Then** o sistema exibe um indicador claro de disponibilidade operacional da plataforma (operacional ou indisponível) antes mesmo da tentativa de acesso.
3. **Given** um usuário ativo na tela de login, **When** ele informa login e senha válidos e confirma o acesso, **Then** o sistema autentica o usuário, carrega seu perfil e filial de atuação e direciona-o à tela inicial da área autenticada.
4. **Given** um usuário tentando entrar com login inexistente, senha incorreta ou conta inativa, **When** ele submete o formulário de login, **Then** o sistema mantém o usuário na tela de login, exibe uma mensagem clara de falha de autenticação sem expor detalhes sigilosos e permite nova tentativa imediata.
5. **Given** um usuário autenticado com a credencial temporária expirada, mas com credencial de renovação ainda válida e conta ativa, **When** ele realiza uma ação ou navega para uma listagem, **Then** o sistema renova a sessão automaticamente em segundo plano e conclui a operação solicitada sem exigir novo login.
6. **Given** um usuário autenticado cuja renovação de sessão falha (sessão expirada ou conta inativada por um administrador), **When** ocorre a tentativa de renovação, **Then** o sistema limpa imediatamente os dados de sessão locais, redireciona para a tela de login e informa ao usuário que a sessão expirou e exige nova autenticação.
7. **Given** um usuário autenticado na aplicação, **When** ele aciona a opção "Sair", **Then** todos os dados locais da sessão são descartados e ele retorna à tela de login, não conseguindo mais acessar áreas protegidas pelo botão voltar do navegador.

---

### User Story 2 - Navegação Corporativa Adaptada ao Perfil e Filial (Priority: P1)

Após entrar no sistema, administradores e instrumentadores navegam por um ambiente web industrial consistente que exibe permanentemente quem está autenticado, seu perfil de acesso (`ADMINISTRADOR` ou `INSTRUMENTADOR`) e sua unidade fabril de atuação (ou escopo Global), disponibilizando apenas as áreas e ações permitidas ao seu perfil.

**Why this priority**: Estabelece a estrutura visual e de controle de acesso (RBAC e isolamento por filial) que sustentará todos os módulos subsequentes do sistema (Cadastros, Painel, Agendamentos, Certificados, Integrações e Notificações).

**Independent Test**: Pode ser testada independentemente autenticando-se uma vez como `ADMINISTRADOR` (global e local) e outra como `INSTRUMENTADOR`, verificando a exibição correta de identidade/perfil/filial no cabeçalho, a visibilidade das opções de navegação, a consulta da tela "Meu Perfil" e o bloqueio de ações administrativas para o perfil técnico.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado, **When** a área interna é carregada, **Then** a barra superior e o menu lateral exibem o nome completo, o perfil de acesso (`Administrador` ou `Instrumentador`) e a filial de atuação (identificando explicitamente `Acesso Global` para administradores multi-filial).
2. **Given** um usuário autenticado navegando pelo menu lateral, **When** ele visualiza os módulos do sistema, **Then** os módulos ativos desta entrega (`Início / Visão Geral`, `Instrumentadores` e `Meu Perfil`) são acessíveis diretamente, enquanto módulos previstos para entregas futuras do roteiro ficam claramente sinalizados como em planejamento/próxima etapa sem gerar páginas quebradas.
3. **Given** um usuário autenticado (de qualquer perfil), **When** ele acessa a área "Meu Perfil", **Then** visualiza todos os seus dados cadastrais atualizados (nome completo, matrícula, e-mail, telefone, login, perfil, filial, status e datas de criação/atualização) em modo de leitura, sem qualquer exibição de senha.
4. **Given** um usuário com perfil `INSTRUMENTADOR`, **When** ele acessa o módulo de `Instrumentadores` ou tenta abrir diretamente um endereço de criação/edição administrativa, **Then** ações administrativas (cadastrar, editar, inativar) ficam ocultas ou bloqueadas, e uma tentativa de acesso direto a rota administrativa exibe aviso claro de acesso não autorizado sem quebrar a aplicação.
5. **Given** um usuário utilizando tela desktop ou tablet/janela reduzida, **When** redimensiona a interface, **Then** o menu de navegação adapta-se de forma recolhível mantendo legibilidade e operação integral via teclado.

---

### User Story 3 - Gestão Completa de Instrumentadores (Priority: P1)

Um administrador precisa localizar, filtrar, inspecionar, cadastrar, atualizar e inativar logicamente os instrumentadores da fábrica (respeitando seu escopo de filial), enquanto um instrumentador precisa apenas consultar os colegas ativos de sua própria filial para referência operacional.

**Why this priority**: É o primeiro fluxo transacional completo de negócio do sistema, integrando integralmente o domínio de identidade e demonstrando criação, leitura paginada/filtrada, edição, inativação lógica, validação de formulários e regras RBAC/multi-filial de ponta a ponta.

**Independent Test**: Pode ser testada integralmente com um administrador listando e paginando instrumentadores, aplicando busca por nome/matrícula/e-mail e filtros de status/perfil/filial, cadastrando um novo instrumentador com validação de campos e tratamento de duplicidade, editando seus dados (com e sem alteração de senha), inativando-o com confirmação explícita, e verificando as restrições de leitura para `INSTRUMENTADOR` e de filial única para `ADMINISTRADOR` local.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado no módulo `Instrumentadores`, **When** a tela é aberta, **Then** o sistema exibe uma tabela paginada com nome completo, matrícula, e-mail, login, perfil, filial e status (`Ativo` ou `Inativo`), além de resumo do total de registros e controles de navegação entre páginas.
2. **Given** um administrador global na listagem de instrumentadores, **When** ele combina busca textual (por nome, matrícula ou e-mail) com filtros de filial, perfil (`ADMINISTRADOR` / `INSTRUMENTADOR`) e status (`Ativo` / `Inativo`), **Then** a listagem é atualizada refletindo apenas os registros correspondentes e reinicia a paginação para a primeira página.
3. **Given** um administrador vinculado a uma filial específica (não global), **When** ele acessa a listagem ou abre o formulário de cadastro/edição, **Then** a interface restringe automaticamente a consulta e o campo de filial à sua própria unidade fabril, impedindo operação em outras filiais.
4. **Given** um usuário com perfil `INSTRUMENTADOR` na listagem de instrumentadores, **When** ele visualiza a tela, **Then** são exibidos apenas os instrumentadores ativos da sua própria filial (sem exibir o filtro de inativos nem botões de criar, editar ou inativar).
5. **Given** um administrador acionando "Novo Instrumentador", **When** ele preenche nome completo, matrícula, e-mail, login, senha (mínimo 6 caracteres), perfil, filial e telefone (opcional) e salva, **Then** o novo cadastro é criado como ativo, uma confirmação visual de sucesso é exibida e a listagem é atualizada automaticamente.
6. **Given** um administrador preenchendo o formulário de criação ou edição com campos obrigatórios vazios, e-mail malformado ou senha com menos de 6 caracteres, **When** ele tenta salvar, **Then** a interface impede o envio e destaca a mensagem de validação diretamente junto a cada campo inválido.
7. **Given** um administrador tentando cadastrar ou editar um instrumentador com login, e-mail ou matrícula já em uso por outro cadastro, **When** o servidor rejeita por conflito de unicidade, **Then** a interface mantém os dados digitados no formulário e exibe claramente a mensagem de conflito indicando qual informação já existe.
8. **Given** um administrador editando um instrumentador existente, **When** ele altera nome, matrícula, e-mail, telefone, perfil, filial ou informa uma nova senha opcional (deixando o campo senha em branco para mantê-la inalterada), **Then** apenas os dados atualizados são persistidos, o login permanece protegido contra alteração indevida e a confirmação de atualização é exibida.
9. **Given** um administrador acionando "Inativar" em um instrumentador ativo, **When** ele confirma a ação na caixa de diálogo de confirmação (explicando que a operação preserva o histórico e revoga novos acessos), **Then** o status do registro muda para `Inativo` na listagem sem removê-lo do histórico.
10. **Given** um administrador tentando inativar a própria conta ou o último administrador ativo do sistema, **When** ele tenta realizar a inativação, **Then** a interface desabilita a auto-inativação na linha do próprio usuário e, caso ocorra recusa por regra de último administrador, exibe mensagem clara explicando o bloqueio sem corromper o estado da tela.

---

### User Story 4 - Estados Operacionais, Erros Padronizados e Rastreabilidade de Suporte (Priority: P2)

Durante o uso diário da plataforma, operadores e administradores devem receber feedback imediato e compreensível em situações de carregamento, ausência de resultados, falha de conectividade ou erros retornados pelo servidor, sempre com opção de tentar novamente e identificação rastreável para suporte técnico.

**Why this priority**: Reduz frustração operacional na planta industrial e assegura previsibilidade na demonstração acadêmica e em cenários de falha parcial do backend.

**Independent Test**: Pode ser testada simulando respostas lentas (estado de carregamento), busca sem resultados (estado vazio com botão para limpar filtros), falha de rede/indisponibilidade do servidor (alerta recuperável com botão "Tentar novamente") e resposta de erro estruturada com código de correlação visível ao usuário.

**Acceptance Scenarios**:

1. **Given** uma consulta em andamento na listagem de instrumentadores ou carregamento de perfil, **When** os dados ainda não chegaram, **Then** a interface exibe indicadores visuais claros de carregamento sem travar a navegação lateral.
2. **Given** uma busca ou combinação de filtros que não retorna registros, **When** a resposta vazia é recebida, **Then** a interface exibe um estado vazio informativo com ação rápida para limpar filtros e (para administradores) atalho para cadastrar o primeiro instrumentador.
3. **Given** uma falha de comunicação com o servidor ou erro inesperado durante consulta ou envio de formulário, **When** a falha ocorre, **Then** a interface exibe um alerta claro em português com botão de nova tentativa e, quando disponível, o identificador de correlação da solicitação para apoio ao diagnóstico.

---

### Edge Cases

- O que acontece se duas requisições simultâneas falharem por expiração da credencial temporária ao mesmo tempo? A renovação de sessão MUST ser coordenada em uma única tentativa compartilhada (sem disparar múltiplas renovações concorrentes) e ambas as operações originais MUST ser repetidas após a renovação bem-sucedida.
- O que acontece se um usuário já autenticado acessar manualmente a página de login? Ele MUST ser redirecionado automaticamente para a área interna autenticada sem precisar digitar credenciais novamente.
- O que acontece se um usuário acessar um endereço inexistente dentro da aplicação? A aplicação MUST apresentar uma página amigável de "Página não encontrada" com botão para retornar ao início (ou ao login, se não autenticado).
- O que acontece ao tentar salvar o formulário de edição de instrumentador sem alterar a senha? O campo de senha MUST ser opcional na edição; quando deixado vazio, nenhuma nova senha é enviada e a senha atual permanece preservada.
- O que acontece quando um usuário digita espaços extras no início ou fim de login, e-mail ou matrícula? A interface MUST remover espaços laterais antes de validar e enviar os dados.
- O que acontece se um administrador tentar visualizar detalhes de um instrumentador inexistente ou pertencente a outra filial (via alteração manual do endereço do navegador)? A interface MUST exibir aviso claro de registro não encontrado ou acesso negado com botão para voltar à listagem.
- O que acontece se o serviço estiver temporariamente fora do ar no momento do carregamento da tela de login? A tela de login MUST continuar renderizando normalmente, sinalizar claramente o status "Indisponível" no indicador de saúde e oferecer ação para verificar novamente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar tela de login com campos de login e senha, opção de exibir/ocultar senha, validação prévia de preenchimento obrigatório (login mínimo 3 caracteres, senha mínima 6 caracteres) e feedback claro de erro de autenticação.
- **FR-002**: O sistema MUST consultar e exibir na tela de login o estado público de disponibilidade da plataforma, permitindo nova verificação manual em caso de indisponibilidade.
- **FR-003**: O sistema MUST proteger todas as rotas internas exigindo sessão autenticada, redirecionando usuários não autenticados para a tela de login e restaurando a rota de destino após autenticação bem-sucedida.
- **FR-004**: O sistema MUST manter a sessão do usuário entre recarregamentos da página validando a identidade atual na inicialização e renovando automaticamente credenciais temporárias expiradas por meio da credencial de renovação antes de encerrar a sessão.
- **FR-005**: O sistema MUST coordenar renovações concorrentes de sessão em fila única para evitar encerramentos falsos quando múltiplas consultas ocorrem simultaneamente durante a expiração da credencial temporária.
- **FR-006**: O sistema MUST disponibilizar ação de encerramento de sessão ("Sair") visível na barra superior, limpando integralmente credenciais e dados de usuário armazenados localmente.
- **FR-007**: O sistema MUST exibir permanentemente na área autenticada um cabeçalho e menu lateral com nome completo, perfil (`ADMINISTRADOR` ou `INSTRUMENTADOR`) e filial de atuação do usuário (exibindo `Acesso Global` quando o identificador de filial corresponder ao escopo global).
- **FR-008**: O sistema MUST estruturar a navegação principal com os módulos do sistema de calibração, mantendo plenamente navegáveis as áreas desta entrega (`Visão Geral`, `Instrumentadores` e `Meu Perfil`) e sinalizando visualmente como "Em breve" os módulos das entregas subsequentes (`Filiais e Equipamentos`, `Painel e Agendamentos`, `Certificados`, `Integrações e Notificações`).
- **FR-009**: O sistema MUST disponibilizar a tela "Meu Perfil" apresentando os dados cadastrais completos do usuário autenticado (nome, matrícula, e-mail, telefone, login, perfil, filial, status e datas de registro) sem nunca expor senhas.
- **FR-010**: O sistema MUST disponibilizar a tela de listagem paginada de `Instrumentadores` exibindo nome, matrícula, e-mail, login, perfil, filial e status, com controles de paginação (página atual, total de registros, tamanho de página e navegação anterior/próxima).
- **FR-011**: O sistema MUST permitir filtrar a listagem de instrumentadores por busca textual (nome, matrícula ou e-mail), perfil (`ADMINISTRADOR` ou `INSTRUMENTADOR`), status (`Ativo` ou `Inativo`) e filial, respeitando as restrições do perfil e do escopo de filial do usuário autenticado.
- **FR-012**: O sistema MUST disponibilizar visualização detalhada de um instrumentador selecionado, incluindo todos os atributos cadastrais públicos e metadados de criação/atualização.
- **FR-013**: O sistema MUST permitir exclusivamente a usuários com perfil `ADMINISTRADOR` cadastrar novos instrumentadores com nome completo (2–150 caracteres), matrícula (2–40 caracteres), e-mail válido (até 180 caracteres), telefone opcional (até 30 caracteres), login (3–80 caracteres), senha inicial (6–100 caracteres), perfil e filial.
- **FR-014**: O sistema MUST permitir exclusivamente a usuários com perfil `ADMINISTRADOR` editar dados de um instrumentador existente (nome, matrícula, e-mail, telefone, perfil, filial, status e redefinição opcional de senha), mantendo o login somente leitura na edição e preservando a senha atual quando o campo de nova senha ficar vazio.
- **FR-015**: O sistema MUST permitir exclusivamente a usuários com perfil `ADMINISTRADOR` inativar logicamente um instrumentador ativo mediante confirmação explícita em diálogo dedicado, desabilitando a ação para a própria conta do usuário logado.
- **FR-016**: O sistema MUST restringir automaticamente o escopo de filial na listagem, filtros e formulários quando o usuário autenticado estiver vinculado a uma filial específica, impedindo visualização ou alteração de cadastros de outras filiais.
- **FR-017**: O sistema MUST ocultar controles administrativos e bloquear o acesso direto a fluxos de criação/edição para usuários com perfil `INSTRUMENTADOR`, exibindo tela/aviso de permissão insuficiente quando necessário.
- **FR-018**: O sistema MUST normalizar e exibir de forma legível todas as falhas estruturadas retornadas pela plataforma (incluindo mensagens por campo em erros de validação, alertas de conflito de duplicidade/regra de negócio e identificador de correlação para suporte).
- **FR-019**: O sistema MUST apresentar estados explícitos de carregamento, estado vazio com ação de recuperação, feedback de confirmação de sucesso para operações de escrita e layout responsivo operável em desktop e tablet com suporte básico a navegação por teclado e rótulos acessíveis.
- **FR-020**: O sistema MUST nunca registrar senhas ou credenciais de sessão em mensagens visíveis de erro, URLs do navegador ou logs do console.

### Key Entities *(include if feature involves data)*

- **Sessão do Usuário**: Representa o estado de autenticação ativo no navegador, composto pela credencial de acesso temporária, credencial de renovação, tempo de expiração e perfil carregado do usuário autenticado.
- **Instrumentador (Usuário)**: Representa um operador técnico ou administrador do sistema de calibração. Atributos: identificador único, nome completo, matrícula funcional, e-mail, telefone (opcional), login de acesso, perfil (`ADMINISTRADOR` ou `INSTRUMENTADOR`), identificador da filial de atuação (ou indicador global `-1`), status (`ativo`/`inativo`), data de criação e data de atualização.
- **Indicador de Disponibilidade**: Representa o estado operacional público da plataforma de serviços (status operacional, identificação do serviço e instante da verificação).
- **Erro Padronizado de Operação**: Representa uma falha estruturada comunicada ao usuário, contendo título, descrição amigável, código de status, lista opcional de erros por campo (campo, código, mensagem) e identificador opcional de correlação para diagnóstico.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um usuário ativo consegue concluir o login e visualizar a área autenticada em menos de 15 segundos a partir da abertura da tela inicial, com feedback imediato sobre a disponibilidade do sistema.
- **SC-002**: Um administrador consegue cadastrar, localizar via filtro/busca, editar e inativar logicamente um instrumentador completo em menos de 2 minutos, recebendo confirmação clara em cada etapa.
- **SC-003**: 100% das tentativas de acesso não autenticado a rotas internas, ações administrativas por perfil `INSTRUMENTADOR` e operações fora da filial autorizada são bloqueadas pela interface sem exposição de dados ou travamento da aplicação.
- **SC-004**: 100% das falhas de validação de formulário e conflitos de unicidade (login, e-mail ou matrícula duplicados) exibem mensagem específica mantendo os dados preenchidos pelo usuário para correção imediata.
- **SC-005**: 100% dos cenários de aceitação das User Stories 1 a 4 (incluindo renovação transparente de sessão sob requisições simultâneas, proteção contra auto-inativação e estados vazios/erro) são cobertos por testes automatizados reproduzíveis sem dependência de serviços externos em execução.
- **SC-006**: 0 senhas ou credenciais de autenticação aparecem em URLs, mensagens de erro ou logs de console durante todos os fluxos de acesso e gestão.

## Assumptions

- O cadastro formal de **Filiais** será entregue na Spec `002-cadastros-equipamentos-importacao`; nesta Spec `001`, o administrador global informa ou seleciona o identificador textual da filial (`filialId`, por exemplo `filial-neropolis` ou `-1` para administrador global), mantendo total compatibilidade com o contrato do serviço de identidade do backend.
- A conta administrativa inicial (`admin`) já é provisionada automaticamente pelo backend em ambientes novos; fluxos de autocadastro público, recuperação de senha por e-mail ("esqueci minha senha") e MFA permanecem fora do escopo acadêmico da v1, em conformidade com o backend.
- A tela inicial (`Visão Geral`) desta Spec `001` apresenta boas-vindas operacionais, resumo da sessão/filial, status de disponibilidade e atalhos rápidos para `Instrumentadores`, `Meu Perfil` e o mapa do roteiro das próximas entregas, sendo substituída/enriquecida pelo painel completo de métricas de vencimento na Spec `003-painel-agendamentos-certificados`.
- Todos os textos, rótulos, datas e mensagens de erro da interface serão apresentados em Português do Brasil (`pt-BR`).
- Toda comunicação de dados com a plataforma ocorre por meio do ponto único de entrada configurado para o ambiente, mantendo compatibilidade integral com os contratos oficiais de disponibilidade, autenticação e gestão de instrumentadores do `fabrica-backend`.
