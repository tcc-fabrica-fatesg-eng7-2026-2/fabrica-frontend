# Feature Specification: Modernização Visual, Identidade Vetorial, Login Split-Screen, Navegação Colapsável e Documentação TCC

**Feature Branch**: `feat/006-modernizacao-ui-marca-readme`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Modernizar a interface da plataforma com identidade visual vetorial própria (ícone do site e logotipo), tela de login split-screen limpa e profissional com painel institucional à esquerda e fundo de grades técnicas à direita, navegação lateral esquerda agrupada e colapsável, tela inicial (Visão Geral) aprimorada com indicadores operacionais e atalhos completos para os módulos, refinamento visual geral e documentação README.md profissional para o TCC incluindo metodologia SDD, tecnologias e integrantes do grupo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Identidade Visual Vetorial Unificada (Logo e Ícone do Site) (Priority: P1)

Qualquer usuário ou avaliador da banca do TCC que acessa a plataforma deve reconhecer imediatamente uma identidade visual proprietária voltada à metrologia e calibração industrial — presente na aba do navegador (ícone do site), no painel institucional da tela de acesso e no topo do menu lateral — transmitindo acabamento corporativo e profissionalismo.

**Why this priority**: A identidade vetorial é a base visual compartilhada por todas as telas da plataforma (login, navegação autenticada e navegador), substituindo ícones genéricos por uma marca coerente com o domínio metrológico.

**Independent Test**: Pode ser testada inspecionando o documento principal da aplicação (presença do ícone vetorial vinculado como ícone do site) e verificando a renderização da marca vetorial na tela de login e na barra lateral tanto no modo expandido quanto no modo recolhido.

**Acceptance Scenarios**:

1. **Given** qualquer rota da aplicação carregada no navegador, **When** o documento é inspecionado, **Then** o ícone do site aponta para o símbolo vetorial oficial da plataforma com título corporativo adequado.
2. **Given** a tela de acesso ou o shell autenticado renderizados, **When** o usuário visualiza o cabeçalho da marca, **Then** a marca vetorial proprietária é exibida com nitidez em qualquer resolução e com texto acessível adequado (sem ícones genéricos soltos no lugar do logotipo).
3. **Given** o menu lateral alternado entre o modo expandido e o modo compacto, **When** o usuário altera o estado do menu, **Then** a marca se adapta exibindo logotipo completo (símbolo + nome) no modo expandido e apenas o símbolo vetorial centralizado no modo compacto.

---

### User Story 2 - Tela de Acesso Split-Screen com Painel Institucional e Fundo de Grades (Priority: P1)

Um operador ou administrador que acessa a plataforma para autenticar-se deve encontrar uma tela de login limpa, moderna e profissional composta por um painel institucional à esquerda (apresentando a marca, proposta da plataforma e destaques operacionais) e uma área de autenticação à direita sobre um fundo de grades técnicas sutis, mantendo intactos todos os fluxos de validação, disponibilidade da plataforma e mensagens de erro com correlação.

**Why this priority**: A tela de login é a primeira impressão da plataforma para usuários industriais e avaliadores da banca, definindo o padrão estético e funcional do sistema.

**Independent Test**: Pode ser testada acessando a rota de login em usuário não autenticado, verificando a presença da estrutura em duas regiões (painel institucional à esquerda e formulário sobre área com fundo de grades à direita), além de executar login válido, credenciais inválidas, aviso de sessão encerrada e verificação de saúde operacional.

**Acceptance Scenarios**:

1. **Given** um usuário não autenticado acessando a tela de login em tela desktop, **When** a página é exibida, **Then** o painel institucional aparece à esquerda com a marca vetorial, resumo da plataforma e pilares operacionais, enquanto o formulário de acesso aparece à direita em um cartão limpo sobre um fundo de grades técnicas sutis.
2. **Given** um usuário acessando a tela de login em tela móvel, **When** a página é exibida, **Then** a marca e o formulário permanecem plenamente legíveis e operáveis sem rolagem horizontal ou sobreposição de elementos.
3. **Given** o formulário de login exibido, **When** o usuário insere credenciais válidas, inválidas ou verifica a disponibilidade da plataforma, **Then** todos os comportamentos existentes de autenticação, exibição/ocultação de senha, indicador de disponibilidade e alertas de erro com código de correlação continuam operando integralmente.

---

### User Story 3 - Menu Lateral Agrupado/Colapsável, Visão Geral Renovada e Acabamento de Interface (Priority: P1)

Um usuário autenticado precisa navegar com rapidez e clareza entre todos os módulos da plataforma por meio de uma barra lateral esquerda organizada por grupos lógicos e recolhível para ganhar área útil de trabalho, além de iniciar sua jornada em uma tela `Visão Geral` moderna que concentre boas-vindas, contexto de perfil/filial, indicadores operacionais resumidos (vencimentos, agendamentos e certificados) e cartões de acesso rápido para todos os módulos ativos.

**Why this priority**: O menu lateral e a tela inicial são o núcleo diário da experiência autenticada; modernizá-los eleva a usabilidade industrial e a legibilidade operacional em toda a plataforma.

**Independent Test**: Pode ser testada autenticando um usuário, validando os grupos do menu lateral, acionando o controle de recolher/expandir a barra lateral (verificando persistência e acessibilidade), verificando o título contextual no cabeçalho e confirmando que a `Visão Geral` exibe o contexto do operador, indicadores resumidos e atalhos funcionais para todos os módulos ativos.

**Acceptance Scenarios**:

1. **Given** um usuário autenticado visualizando a barra lateral esquerda no desktop, **When** observa a navegação principal, **Then** os módulos aparecem agrupados em categorias claras (Operação Metrológica, Cadastros & Infraestrutura e Governança & Conta), com destaque visual nítido para a rota ativa.
2. **Given** a barra lateral expandida no desktop, **When** o usuário aciona o botão de recolher menu lateral, **Then** a barra reduz sua largura exibindo apenas ícones com rótulos acessíveis (`title`/`aria-label`), preserva todos os links navegáveis e memoriza a preferência do usuário entre recarregamentos; ao acionar novamente, expande-se por completo.
3. **Given** o usuário na tela `Visão Geral`, **When** a página conclui o carregamento, **Then** são exibidos o cabeçalho de boas-vindas com status da plataforma, o resumo de contexto do operador (perfil, escopo de filial e matrícula), indicadores operacionais resumidos obtidos da plataforma (instrumentos atrasados/a calibrar, agendamentos pendentes e certificados aguardando validação) com fallback gracioso caso algum serviço esteja indisponível, e atalhos diretos para todos os módulos ativos.
4. **Given** um usuário em dispositivos móveis ou tablet, **When** abre e fecha a gaveta lateral de navegação, **Then** a navegação agrupada funciona de forma fluida e o foco/acessibilidade permanecem preservados.
5. **Given** o usuário interagindo com qualquer tela da plataforma (botões, campos de entrada, seletores, alertas, modais, tabelas, páginas de perfil, acesso negado e página não encontrada), **When** navega e opera os controles, **Then** toda a interface apresenta hierarquia tipográfica limpa, contraste adequado, foco visível por teclado e consistência visual com o novo sistema de design.

---

### User Story 4 - Documentação Profissional do Repositório (`README.md`) para TCC (Priority: P2)

Professores orientadores, avaliadores da banca e futuros mantenedores que abrirem o repositório devem encontrar um `README.md` raiz completo, estruturado e profissional contendo visão do produto, contexto do TCC I, arquitetura da solução, tecnologias adotadas, detalhamento completo da metodologia Spec-Driven Development (SDD) aplicada com o GitHub Spec Kit, métricas empíricas consolidadas, instruções claras de execução local/containerizada/testes e créditos formais aos integrantes da equipe.

**Why this priority**: O `README.md` é a vitrine técnica e acadêmica do repositório para avaliação do TCC I, consolidando todo o trabalho de engenharia e evidências empíricas SDD.

**Independent Test**: Pode ser testada revisando o arquivo `README.md` na raiz do repositório e verificando a presença de todas as seções obrigatórias, aderência exata aos comandos/arquivos reais do projeto, links válidos para artefatos em `specs/` e `docs/tcc/`, e listagem fiel dos quatro integrantes do grupo.

**Acceptance Scenarios**:

1. **Given** a raiz do repositório, **When** o leitor abre `README.md`, **Then** encontra seções estruturadas cobrindo: Visão Geral e Problema Industrial, Arquitetura & Comunicação via API Gateway, Stack Tecnológica, Metodologia SDD (GitHub Spec Kit, Constitution, Fluxo e Mapa de Specs `001`–`006`), Evidências Empíricas e Rastreabilidade de Tokens, Módulos da Plataforma, Estrutura de Diretórios, Como Executar (Local e Docker), Testes e Pipeline CI, e Equipe do TCC.
2. **Given** a seção de Integrantes do TCC no `README.md`, **When** o leitor consulta os autores, **Then** constam nominalmente e com grafia correta todos os quatro integrantes: Daniel Douglas Melo Gomes Neto, José Carlos Vaz Felipe, Lucas Alves dos Reis e Pedro Henrique Pereira Medeiros Spíndola.
3. **Given** os comandos de instalação, desenvolvimento, testes e build documentados no `README.md`, **When** comparados às definições reais do projeto, **Then** 100% dos scripts, portas e caminhos citados correspondem aos arquivos reais do repositório.

---

### Edge Cases

- **Preferência de barra lateral em ambiente com armazenamento restrito**: Se o armazenamento local do navegador estiver indisponível ou bloquear gravação, o controle de recolher/expandir a barra lateral deve continuar operando em memória sem gerar erros de execução.
- **Falha parcial ao carregar indicadores operacionais na Visão Geral**: Se uma das consultas de resumo operacional (vencimentos, agendamentos ou certificados) falhar ou retornar indisponibilidade momentânea, a tela `Visão Geral` deve permanecer totalmente utilizável, exibindo estado de fallback limpo nos cartões afetados sem travar a navegação nem mascarar o indicador de saúde.
- **Telas estreitas (mobile) e zoom de acessibilidade (200%)**: O layout split-screen do login deve colapsar o painel lateral institucional de forma elegante (ou exibir cabeçalho compacto da marca) em telas menores, garantindo que o formulário seja visível imediatamente sem rolagem horizontal.
- **Contraste sobre fundo de grades técnicas**: O padrão de grade no fundo da tela de login deve manter opacidade sutil para nunca prejudicar a legibilidade de textos, rótulos, alertas ou bordas do cartão de login.
- **Compatibilidade com fluxos e testes automatizados existentes**: Nenhum rótulo acessível essencial, nome de rota, controle de formulário ou comportamento de segurança/RBAC já estabelecido nas Specs `001` a `005` pode ser quebrado pela modernização visual.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar um ícone vetorial autoral dedicado à gestão metrológica industrial e vinculá-lo como ícone do site (favicon) no documento principal da aplicação.
- **FR-002**: O sistema MUST renderizar a marca vetorial proprietária de forma consistente na tela de login, na barra lateral expandida e em versão compacta (símbolo) na barra lateral recolhida, com atributos adequados de acessibilidade.
- **FR-003**: A tela de login MUST adotar layout split-screen em resoluções amplas, apresentando painel institucional à esquerda (marca vetorial, proposta de valor da plataforma e destaques dos módulos principais) e área de autenticação à direita com fundo de grades técnicas sutis envolvendo um cartão de login limpo e de alto contraste.
- **FR-004**: A tela de login MUST manter integralmente o indicador de disponibilidade operacional com tentativa de nova verificação, validação de campos, alternância de visibilidade de senha, alerta de sessão encerrada e exibição de erros com código de correlação.
- **FR-005**: A barra lateral esquerda autenticada MUST organizar os links de navegação em grupos temáticos claros (Operação Metrológica, Cadastros & Infraestrutura e Governança & Conta), destacando inequivocamente o módulo ativo.
- **FR-006**: A barra lateral esquerda autenticada MUST oferecer controle acessível para recolher e expandir em telas desktop, exibindo ícones com dicas/rótulos acessíveis quando recolhida e persistindo a preferência do usuário de forma segura.
- **FR-007**: O cabeçalho superior autenticado MUST exibir o contexto da tela/módulo atual, manter visíveis os indicadores de perfil e escopo de filial, dados do operador autenticado e ação de encerramento de sessão, além do acionador da gaveta lateral em dispositivos móveis.
- **FR-008**: A tela `Visão Geral` (Home) MUST exibir cabeçalho executivo de boas-vindas com status de saúde da plataforma, resumo do contexto do operador autenticado, cartões de indicadores operacionais (instrumentos atrasados/a calibrar, agendamentos pendentes e certificados aguardando validação) com fallback gracioso em caso de indisponibilidade, e grade de atalhos rápidos cobrindo todos os módulos ativos da plataforma.
- **FR-009**: Os componentes visuais compartilhados (botões, campos de texto, seletores, badges, alertas, modais, estado vazio, paginação e páginas auxiliares de perfil, acesso negado e página não encontrada) MUST receber refinamento visual coerente com a nova identidade industrial moderna, preservando contraste, estados de foco por teclado e contratos semânticos existentes.
- **FR-010**: O repositório MUST conter um arquivo `README.md` profissional na raiz documentando visão do projeto, contexto acadêmico do TCC I, arquitetura, stack tecnológica, metodologia SDD com GitHub Spec Kit, governança (`Constitution`), roadmap de Specs (`001`–`006`), métricas empíricas e rastreabilidade de tokens, estrutura de diretórios, instruções de execução local e containerizada, testes, pipeline CI e a lista completa dos 4 integrantes do TCC.
- **FR-011**: Todos os marcos e evidências desta especificação MUST atualizar a documentação acadêmica do TCC (diário de bordo, registro de decisão arquitetural, comparativo e contabilização de tokens/métricas).

### Key Entities *(include if feature involves data)*

- **SidebarPreference**: Preferência persistida do estado de recolhimento da barra lateral esquerda no desktop (`expanded` ou `collapsed`), com fallback seguro em memória.
- **NavigationGroup**: Agrupamento lógico de itens de navegação contendo título da seção e lista ordenada de destinos operacionais com rótulo, rota e ícone.
- **OverviewSummaryMetrics**: Visão consolidada de indicadores operacionais exibidos na tela inicial, agregando contagens de vencimentos críticos/pendentes, agendamentos em aberto e certificados aguardando validação no escopo da filial do usuário autenticado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos usuários conseguem identificar visualmente a marca proprietária na aba do navegador, na tela de login e na barra lateral (modos expandido e recolhido) sem ícones genéricos substituindo o logotipo.
- **SC-002**: 100% dos fluxos críticos de autenticação, navegação RBAC, gestão de cadastros, painel, agendamentos, certificados, integrações e notificações das Specs `001`–`005` permanecem totalmente aprovados após a modernização visual (0 regressões).
- **SC-003**: Usuários em telas desktop conseguem recolher e expandir a barra lateral esquerda em 1 clique com preservação da preferência após recarregamento e acesso completo a todos os 9 destinos de navegação.
- **SC-004**: A tela `Visão Geral` apresenta indicadores operacionais e atalhos diretos para 100% dos módulos operacionais ativos, carregando sem bloqueio mesmo se algum indicador secundário falhar.
- **SC-005**: O `README.md` raiz cobre integralmente todos os tópicos definidos para o TCC I (tecnologias, arquitetura, metodologia SDD, métricas empíricas, execução, testes e os 4 integrantes nomeados) com 100% de aderência aos comandos e caminhos existentes no repositório.

## Assumptions

- O design visual segue a linha industrial corporativa moderna em tons de grafite/ardósia (`slate`), azul cobalto/índigo e acentos semânticos de precisão (ciano, esmeralda, âmbar e vermelho), garantindo legibilidade e contraste em monitores industriais e projetores de banca acadêmica.
- Nenhuma nova rota de backend é necessária: os indicadores resumidos da tela inicial reutilizam exclusivamente os contratos de leitura já disponíveis via API Gateway (respeitando escopo de filial do usuário autenticado).
- A tela de login mantém o modo claro/limpo na área do formulário sobre o fundo de grades técnicas, contrastando com o painel institucional escuro à esquerda para máxima sofisticação visual e foco no preenchimento das credenciais.
- O `README.md` será redigido em português brasileiro (PT-BR), seguindo o mesmo idioma da documentação do TCC e da interface da plataforma.
