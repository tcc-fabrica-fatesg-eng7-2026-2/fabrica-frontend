# Research: Spec `006-modernizacao-ui-marca-readme`

## 1. Identidade Visual Vetorial (SVG + Favicon)
- **Decision**: Criar um símbolo vetorial geométrico proprietário inspirado em um mostrador/calibrador metrológico industrial (arco graduado de precisão + ponteiro calibrado + ponto de conformidade) em `public/favicon.svg` (para o navegador via `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`) e no componente React reutilizável `src/shared/components/BrandLogo.tsx` (com suporte a `variant="full" | "mark"`, `theme="dark" | "light"` e `size="sm" | "md" | "lg"`).
- **Rationale**: SVG puro garante nitidez infinita em telas Retina/4K e projetores de banca, zero peso adicional de imagens rasterizadas, suporte imediato a dark/light themes e total compatibilidade com Vitest/jsdom sem loaders extras.
- **Alternatives considered**: PNG/ICO estático (perde nitidez e dificulta tematização); manter ícone genérico `Activity` do `lucide-react` (não constrói identidade própria da plataforma).

## 2. Fundo de Grades Técnicas na Tela de Login Split-Screen
- **Decision**: Implementar utilitários CSS puros em `src/index.css` (`.bg-login-grid` para a área clara do formulário com grade sutil `28px × 28px` + brilho radial suave, e `.bg-brand-grid-dark` para o painel institucional escuro à esquerda), compostos em layout `lg:grid lg:grid-cols-12` na `LoginPage`.
- **Rationale**: Gradientes lineares CSS nativos rendem em 60fps sem requisições de rede adicionais, preservam alto contraste WCAG AA no cartão de formulário e traduzem visualmente a estética técnica/engenharia de metrologia industrial.
- **Alternatives considered**: Imagem SVG/PNG externa de fundo (adiciona dependência de ativo e risco de distorção em diferentes DPIs); fundo escuro chapado `bg-slate-900` (visual datado e menos acolhedor).

## 3. Menu Lateral Agrupado e Colapsável com Persistência Segura
- **Decision**: Reestruturar `AppShell.tsx` com 3 grupos temáticos (`Operação Metrológica`, `Cadastros & Infraestrutura`, `Governança & Conta`), botão desktop dedicado para recolher/expandir a barra lateral (`w-68` ↔ `w-20`), cabeçalho contextual com título do módulo ativo baseado na rota atual, e serviço pequeno `src/shared/layout/sidebarPreference.ts` encapsulando `localStorage` (`fabrica.ui.sidebarCollapsed`) com tratamento `try/catch`.
- **Rationale**: Organiza os 9 módulos ativos por domínio operacional, maximiza área útil em tabelas densas (`AN-NR-MAN-1001`, agendamentos, certificados) e mantém 100% de acessibilidade (`aria-expanded`, `title`, `aria-label`) e compatibilidade com a gaveta mobile existente.
- **Alternatives considered**: Menu superior horizontal (não escala para 9 módulos + badges de filial/perfil); persistência via contexto global complexo (overengineering para preferência puramente visual).

## 4. Indicadores Operacionais na Tela `Visão Geral` (Home)
- **Decision**: Enriquecer `OverviewPage.tsx` com cartões de resumo operacional reutilizando exclusivamente os hooks TanStack Query já homologados (`usePainelVencimentos`, `useAgendamentos`, `useCertificados`) respeitando o escopo `filialId` do usuário autenticado, com skeleton de carregamento e fallback gracioso (`—` / indisponível) sem bloquear os cartões de contexto e a grade completa de 8 atalhos de módulos.
- **Rationale**: Atende estritamente ao Princípio II (zero endpoints novos ou chamadas fora do `api-gateway:8080`) e ao Princípio V (isolamento por filial), elevando a tela inicial de uma página estática de 4 links para um painel executivo real.
- **Alternatives considered**: Criar agregador novo no backend (fora do escopo do repositório frontend); exibir números estáticos fictícios (viola veracidade operacional do TCC).

## 5. Documentação Profissional `README.md` para TCC I
- **Decision**: Criar `README.md` na raiz do repositório em PT-BR estruturado com badges, sumário navegável, diagrama arquitetural Mermaid, tabela completa de stack, seção dedicada à metodologia SDD (GitHub Spec Kit, Constitution v1.0.0, mapa das Specs `001`–`006`), consolidação das métricas reais de tokens/qualidade (`docs/tcc/`), guias de execução local e Docker, comandos de qualidade/CI e quadro formal dos 4 integrantes do TCC.
- **Rationale**: Serve simultaneamente como porta de entrada técnica para desenvolvedores e evidência acadêmica organizada para a banca avaliadora do TCC I.
- **Alternatives considered**: Manter apenas `docs/tcc/README.md` interno (deixa a página inicial do repositório no GitHub sem documentação raiz).
