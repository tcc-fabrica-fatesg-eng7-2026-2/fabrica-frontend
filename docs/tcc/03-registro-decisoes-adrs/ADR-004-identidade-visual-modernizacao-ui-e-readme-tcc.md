# ADR-004 — Identidade Visual Vetorial, Modernização UI (Split-Screen + Sidebar Colapsável) e Documentação `README.md` para TCC

- **Status:** Aceito
- **Data:** 2026-12-10
- **Spec Associada:** `006-modernizacao-ui-marca-readme`
- **Princípios da Constitution Impactados:** I (Spec-First), II (Arquitetura Modular), IV (TDD), V (Segurança/Multi-Tenant), VI (Usabilidade Industrial & Acessibilidade), VII (Rastreabilidade TCC)

## Contexto

Com os 5 módulos funcionais do roadmap inicial (`Specs 001–005`) entregues e validados com 57/57 testes automatizados, surgiu a necessidade de elevar o nível de apresentação visual e documental do `fabrica-frontend` para demonstração na banca do TCC I:
1. Substituir o ícone genérico (`Activity`) por uma marca vetorial autoral (SVG) usada como favicon e logotipo da plataforma.
2. Transformar a tela de login em um layout split-screen limpo e profissional com painel institucional à esquerda e área de autenticação à direita sobre um fundo de grades técnicas sutis.
3. Modernizar o menu lateral esquerdo com agrupamento por contexto operacional e suporte a colapso no desktop, além de enriquecer a tela inicial (`Visão Geral`) com indicadores operacionais reais e atalhos para todos os módulos ativos.
4. Entregar um `README.md` raiz abrangente cobrindo arquitetura, stack tecnológica, metodologia SDD com GitHub Spec Kit, métricas empíricas e créditos nominais aos 4 integrantes do TCC.

## Decisão

1. **Marca Vetorial Autoral em SVG Puro**: Criar `public/favicon.svg` e `src/shared/components/BrandLogo.tsx` representando um mostrador metrológico calibrado (arco graduado, ponteiro de precisão e ponto de conformidade), evitando dependências de imagens rasterizadas.
2. **Design System Industrial Limpo em Tailwind v4**: Introduzir utilitários CSS puros `.bg-login-grid` e `.bg-brand-grid-dark` em `src/index.css` e refinar de forma consistente os componentes compartilhados (`Button`, `Input`, `Select`, `Badge`, `Alert`, `Modal`, `EmptyState`, `Pagination`, `HealthBadge`) e páginas auxiliares (`ProfilePage`, `ForbiddenPage`, `NotFoundPage`).
3. **Sidebar Agrupada e Colapsável**: Estruturar `AppShell.tsx` em 3 grupos (`Operação Metrológica`, `Cadastros & Infraestrutura`, `Governança & Conta`) com controle acessível de recolhimento/expansão persistido com resiliência em `localStorage` via `sidebarPreference.ts` (sem armazenar nenhum dado sensível).
4. **Visão Geral Executiva com Contratos Existentes**: Consumir na `OverviewPage` os endpoints já homologados via `api-gateway:8080` (`usePainelVencimentos`, `useAgendamentos`, `useCertificados`) respeitando `filialId` e exibindo fallback gracioso em caso de indisponibilidade parcial.
5. **Documentação Raiz `README.md` Orientada ao TCC I**: Consolidar arquitetura (com diagrama Mermaid), stack, SDD, Constitution, métricas empíricas reais de `docs/tcc/`, execução local/Docker, testes/CI e a equipe de 4 integrantes na raiz do repositório.

## Consequências

- **Positivas**: Interface coesa e pronta para demonstração executiva/acadêmica; maior área útil para tabelas densas graças à sidebar colapsável; nenhuma nova dependência de runtime; zero breaking changes nos fluxos e testes das Specs `001`–`005`.
- **Trade-offs / Cuidados**: A `OverviewPage` dispara 3 consultas leves de leitura ao abrir a rota raiz (cacheadas pelo TanStack Query e tratadas com fallback gracioso para não prejudicar a resiliência).
