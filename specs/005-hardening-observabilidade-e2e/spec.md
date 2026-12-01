# Feature Specification: Hardening de Produção, Observabilidade Frontend, CI e Regressão Ponta a Ponta

**Feature Branch**: `005-hardening-observabilidade-e2e`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Preparar o fabrica-frontend para produção e demonstração final do TCC com Error Boundary global, diagnóstico de disponibilidade e cópia de código de correlação para rastreamento com o backend, empacotamento Docker não-privilegiado com servidor estático SPA, pipeline CI automatizado e suíte de regressão dos fluxos críticos ponta a ponta."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recuperação Elegante de Falhas Inesperadas e Diagnóstico de Correlação (Priority: P1)

Se ocorrer um erro inesperado de renderização ou falha operacional durante o uso da plataforma, o usuário não deve ver uma tela em branco; ele deve receber uma tela de recuperação amigável com opção de recarregar e poder copiar facilmente o identificador de correlação de erros para localização rápida nos painéis de observabilidade do backend.

**Why this priority**: Protege a demonstração ao vivo na banca e o uso em ambiente industrial contra falhas inesperadas de interface.

**Independent Test**: Pode ser testada forçando uma exceção em um componente filho dentro do `ErrorBoundary` (verificando tela de fallback e botão de recuperação) e testando a cópia do código de correlação exibido no alerta de erro.

**Acceptance Scenarios**:

1. **Given** um erro inesperado de execução dentro de qualquer tela da aplicação, **When** a exceção ocorre, **Then** a barreira global captura a falha, apresenta mensagem amigável sem expor stack trace interno ou credenciais e oferece botões "Tentar novamente" e "Voltar ao início".
2. **Given** um alerta de erro contendo um código de correlação, **When** o usuário clica em "Copiar código", **Then** o valor é copiado para a área de transferência com confirmação visual imediata.

---

### User Story 2 - Containerização Segura de Produção e Integração com a Stack do Backend (Priority: P1)

Um engenheiro ou avaliador do TCC precisa subir o `fabrica-frontend` em container Docker reproduzível, executando com usuário não-privilegiado, suportando recarregamento direto (`F5`) em qualquer rota interna da SPA e integrando-se ao `api-gateway` (`http://localhost:8080`).

**Why this priority**: Padroniza a implantação e demonstração completa da arquitetura distribuída (backend + frontend) com um único comando.

**Independent Test**: Pode ser testada executando o build da imagem Docker, verificando execução como usuário não-root, consultando `/healthz` retornando `200 OK` e recarregando uma rota profunda (`/instrumentadores`) recebendo `200 OK` com o documento da aplicação.

**Acceptance Scenarios**:

1. **Given** o repositório clonado em uma máquina com Docker, **When** o operador executa `docker compose up --build`, **Then** a imagem é compilada em múltiplos estágios e servida na porta configurada (`3000` por padrão, compatível com o CORS do `api-gateway`) usando usuário não-root.
2. **Given** o container em execução, **When** o navegador acessa diretamente `/cadastros/instrumentos` ou `/certificados` (ou recarrega via `F5`), **Then** o servidor responde com a SPA (`index.html`) em vez de `404 Not Found`.
3. **Given** o container em execução, **When** o health check consulta `/healthz`, **Then** o container responde `200 OK` confirmando prontidão.

---

### User Story 3 - Pipeline de Integração Contínua e Suíte de Regressão Crítica (Priority: P2)

Toda alteração enviada ao repositório (push ou Pull Request para `main`) deve ser validada automaticamente por um pipeline CI que bloqueia regressões de tipagem, lint, testes automatizados, build de produção e contabilizador de métricas do TCC, acompanhado por uma suíte de regressão cobrindo o fluxo ponta a ponta entre módulos.

**Why this priority**: Garante qualidade contínua auditável e replicável no repositório do TCC.

**Independent Test**: Pode ser testada executando localmente todos os passos declarados no workflow CI e rodando o teste de regressão que percorre Login → Cadastros → Painel → Agendamento → Certificado/PDF → Validação → Integrações/Notificações.

**Acceptance Scenarios**:

1. **Given** um Pull Request aberto para `main`, **When** o pipeline CI executa, **Then** ele valida verificação de tipos, lint, testes automatizados, build de produção e testes do utilitário de métricas TCC.
2. **Given** a suíte de regressão ponta a ponta, **When** executada offline contra contratos simulados, **Then** valida o fluxo integrado entre todos os módulos das Specs `001` a `004` em uma única jornada contínua.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST encapsular a aplicação em um `ErrorBoundary` global com tela de recuperação amigável, ação de reset/retorno ao início e zero vazamento de credenciais.
- **FR-002**: O sistema MUST permitir copiar o código de correlação (`X-Correlation-Id`) exibido em alertas de erro com confirmação visual.
- **FR-003**: O repositório MUST conter `Dockerfile` multi-stage executando como usuário não-root, `.dockerignore`, configuração Nginx com fallback SPA (`try_files`), headers de segurança HTTP e endpoint `/healthz`, além de `docker-compose.yml` pronto para operar em `http://localhost:3000` junto ao `api-gateway:8080`.
- **FR-004**: O repositório MUST incluir workflow CI em `.github/workflows/ci.yml` executando `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` e `npm run tcc:test` em pushes e Pull Requests para `main`.
- **FR-005**: O sistema MUST possuir suíte de regressão integrada cobrindo a jornada ponta a ponta de ponta a ponta (Auth → Cadastros → Painel/Agendamento → Certificado/Validação → Integrações/Notificações).
- **FR-006**: O repositório MUST consolidar os relatórios finais do TCC (`docs/tcc/04-metricas-consumo-e-qualidade.md`, `metrics.csv` e `05-comparativo-antes-vs-sdd.md`) com todos os marcos das Specs `000` a `005`.

### Key Entities *(include if feature involves data)*

- **ContainerRuntimeConfig**: Configuração de build e execução do container (`VITE_API_BASE_URL`, porta externa `3000`, porta interna `8080`, healthcheck `/healthz`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das exceções de renderização simuladas são capturadas pelo `ErrorBoundary` sem tela branca.
- **SC-002**: A imagem Docker constrói e sobe como usuário não-root com `/healthz` saudável em menos de 30 segundos após o build.
- **SC-003**: 100% dos checks do pipeline CI passam em Pull Requests limpos, incluindo o fluxo de regressão cobrindo todos os módulos das Specs `001`–`004`.

## Assumptions

- Os artefatos Docker base (`Dockerfile`, `.dockerignore`, `infra/nginx.conf`, `docker-compose.yml`) são antecipados no PR #4 (junto às Specs `002`–`005`) a pedido explícito do autor para permitir testes containerizados desde a Spec `001`, sendo auditados e cobertos pelo CI na conclusão da Spec `005`.
