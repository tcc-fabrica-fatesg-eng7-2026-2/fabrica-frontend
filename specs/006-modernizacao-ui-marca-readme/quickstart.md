# Quickstart Validation Guide: Spec `006-modernizacao-ui-marca-readme`

## Pré-requisitos
- Node.js 22+ e `npm`
- Dependências instaladas (`npm ci` ou `npm install`)

## 1. Validação Automatizada Offline (Quality Gates)

Execute todos os portões de qualidade na raiz do repositório:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run tcc:test
```

**Resultado esperado**:
- `typecheck`: `0` erros TypeScript (`strict: true`).
- `lint`: `0` erros e `0` warnings ESLint.
- `test`: 100% das suítes existentes (Specs `001`–`005`) + novas suítes da Spec `006` verdes sem skips.
- `build`: geração bem-sucedida de `dist/` incluindo `dist/favicon.svg`.
- `tcc:test`: 100% dos testes do rastreador de tokens verdes.

## 2. Validação Visual e Interativa Local

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse `http://localhost:5173` e verifique:

1. **Identidade & Favicon**:
   - A aba do navegador exibe o ícone vetorial SVG da `Fábrica Calibração`.
2. **Tela de Login (`/login`)**:
   - No desktop (`>= 1024px`), exibe o painel institucional escuro à esquerda (logo SVG + destaques metrológicos) e a área limpa de login à direita sobre o fundo de grades técnicas sutis.
   - Em largura mobile (`< 1024px`), exibe a marca compacta acima do cartão de login sem rolagem horizontal.
   - O `HealthBadge`, validação de campos, alternância de senha e erros com `X-Correlation-Id` funcionam integralmente.
3. **Menu Lateral Esquerdo & Cabeçalho**:
   - Os 9 destinos aparecem organizados nos 3 grupos (`Operação Metrológica`, `Cadastros & Infraestrutura`, `Governança & Conta`).
   - Clicar em `Recolher menu lateral` reduz a barra para ícones + símbolo SVG, persiste ao recarregar (`F5`) e expande novamente ao clicar em `Expandir menu lateral`.
   - O cabeçalho superior mostra o título do módulo ativo, badges de perfil/filial e botão `Sair`.
4. **Visão Geral (`/`)**:
   - Exibe boas-vindas, contexto do operador, cartões de indicadores operacionais (vencimentos, agendamentos, certificados) e grade completa de atalhos rápidos para todos os módulos.
5. **Documentação TCC (`README.md`)**:
   - Conferir na raiz do repositório a presença das seções de tecnologias, SDD, arquitetura, execução, métricas empíricas e os 4 integrantes do grupo.
