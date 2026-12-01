# Research & Architectural Decisions: Spec `002-cadastros-equipamentos-importacao`

**Date**: 2026-12-01

## 1. Upload `multipart/form-data` no `httpClient` Central

- **Decision**: Estender `src/shared/http/httpClient.ts` para detectar `options.body instanceof FormData`: quando for `FormData`, NÃO definir `Content-Type: application/json` (deixando o navegador gerar o boundary `multipart/form-data`) e NÃO executar `JSON.stringify`, mantendo `Authorization: Bearer`, `X-Correlation-Id`, single-flight refresh e normalização RFC 7807 intactos.
- **Rationale**: Reutiliza toda a infraestrutura de segurança e resiliência da Spec `001` sem criar um segundo cliente HTTP.
- **Alternatives considered**: Chamar `fetch` diretamente no componente de importação (rejeitado por duplicar refresh token e tratamento RFC 7807).

## 2. Organização Modular do Contexto `cadastros`

- **Decision**: Criar `src/modules/cadastros/` com sub-recursos coesos (`filiais`, `departamentos`, `terceirizadas`, `instrumentos`, `parametros`) acessados por uma navegação por sub-abas sob `/cadastros/*` (`/cadastros/instrumentos`, `/cadastros/filiais`, `/cadastros/departamentos`, `/cadastros/terceirizadas`, `/cadastros/parametros`).
- **Rationale**: Mantém o menu lateral enxuto (5–6 entradas principais) e espelha exatamente o Bounded Context `equipment-service`.
- **Alternatives considered**: 5 itens separados no menu lateral principal (polui a navegação quando somados às Specs `003` e `004`).

## 3. Selects Encadeados Filial → Departamento e Validação de Intervalos

- **Decision**: No formulário de Instrumentos, ao alterar `filialId`, carregar `departamentos` da filial selecionada (limpando `departamentoId` anterior) e validar no Zod via `.superRefine` que `rangeInicial < rangeFinal`, `faixaUsoInicial < faixaUsoFinal` e `periodicidadeDias` obrigatório quando `frequencia === 'PERSONALIZADA'`.
- **Rationale**: Evita erros `422` evitáveis no servidor e garante coerência metrológica antes da submissão.
