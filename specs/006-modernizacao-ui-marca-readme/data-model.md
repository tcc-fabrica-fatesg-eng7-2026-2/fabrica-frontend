# Data Model: Spec `006-modernizacao-ui-marca-readme`

## 1. Preferência de Barra Lateral (`SidebarPreference`)

Persistida localmente no navegador pelo módulo `src/shared/layout/sidebarPreference.ts`:

| Campo / Chave | Tipo | Restrições | Padrão | Descrição |
|---|---|---|---|---|
| `STORAGE_KEY` | `string` (const) | Valor fixo `'fabrica.ui.sidebarCollapsed'` | `'fabrica.ui.sidebarCollapsed'` | Chave isolada em `localStorage` |
| `collapsed` | `boolean` | Somente `'true'` mapeia para `true`; qualquer outro valor ou falha de leitura retorna `false` | `false` | Estado de recolhimento da sidebar no desktop |

**Regras de resiliência**:
- Leituras e escritas em `window.localStorage` DEVEM ser protegidas por `try/catch` para não lançar exceções em modos restritos/privados.

---

## 2. Estrutura de Navegação Agrupada (`NavigationGroup` / `NavigationItem`)

Definida em `src/shared/layout/AppShell.tsx`:

| Entidade | Campo | Tipo | Restrições | Descrição |
|---|---|---|---|---|
| `NavigationGroup` | `id` | `'operacao' \| 'cadastros' \| 'governanca'` | Obrigatório, único | Identificador semântico do grupo |
| `NavigationGroup` | `label` | `string` | Obrigatório, não vazio | Cabeçalho exibido quando a sidebar está expandida |
| `NavigationGroup` | `items` | `NavigationItem[]` | Mínimo 1 item | Destinos ordenados do grupo |
| `NavigationItem` | `to` | `string` | Rota SPA válida (`/`, `/painel`, `/agendamentos`, `/certificados`, `/cadastros`, `/integracoes`, `/notificacoes`, `/instrumentadores`, `/perfil`) | Caminho de destino |
| `NavigationItem` | `label` | `string` | Obrigatório; usado em `title` e `aria-label` no modo recolhido | Rótulo amigável do módulo |
| `NavigationItem` | `description` | `string` | Obrigatório (curta) | Subtítulo contextual no cabeçalho superior |
| `NavigationItem` | `end` | `boolean?` | `true` apenas para `/` | Matching exato da rota raiz |

---

## 3. Propriedades da Marca Vetorial (`BrandLogoProps`)

Definida em `src/shared/components/BrandLogo.tsx`:

| Campo | Tipo | Restrições | Padrão | Descrição |
|---|---|---|---|---|
| `variant` | `'full' \| 'mark'` | Enum fechado | `'full'` | `'full'` exibe símbolo + wordmark; `'mark'` exibe apenas o símbolo vetorial |
| `theme` | `'dark' \| 'light'` | Enum fechado | `'dark'` | Ajusta contraste de tipografia e moldura para fundos escuros ou claros |
| `size` | `'sm' \| 'md' \| 'lg'` | Enum fechado | `'md'` | Escala proporcional do símbolo e tipografia |
| `className` | `string?` | Opcional | `''` | Classes auxiliares de posicionamento |

---

## 4. Resumo Executivo da Home (`OverviewSummaryMetrics`)

Agregado puramente em cliente na `OverviewPage` a partir dos contratos existentes de leitura (Spec `003`), respeitando `filialId` do usuário autenticado:

| Campo | Fonte API (via `api-gateway:8080`) | Regra de Derivação | Fallback em Erro |
|---|---|---|---|
| `atrasados` | `GET /api/v1/painel/vencimentos` | Contagem de itens com `situacaoPrazo === 'ATRASADO'` | `null` (exibe `—`) |
| `aCalibrar` | `GET /api/v1/painel/vencimentos` | Contagem de itens com `situacaoPrazo === 'CALIBRAR'` | `null` (exibe `—`) |
| `agendamentosPendentes` | `GET /api/v1/agendamentos?status=PENDENTE_APROVACAO` | `meta.totalElements` | `null` (exibe `—`) |
| `certificadosAguardando` | `GET /api/v1/certificados?statusValidacao=AGUARDANDO_VALIDACAO` | `meta.totalElements` | `null` (exibe `—`) |
