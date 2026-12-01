# Research & Architectural Decisions: Spec `003-painel-agendamentos-certificados`

**Date**: 2026-12-01

## 1. Download Autenticado de PDF via `Blob` no `httpClient`

- **Decision**: Adicionar método `requestBlob(path, options)` em `src/shared/http/httpClient.ts` retornando `{ blob: Blob; filename: string | null; correlationId: string }`, preservando `Authorization: Bearer`, `X-Correlation-Id`, fila *single-flight* de refresh e parse de erros `application/problem+json` quando `!response.ok`. O nome do arquivo é extraído do header `Content-Disposition` (já exposto via `exposedHeaders` no `api-gateway`).
- **Rationale**: Atende integralmente ao Princípio V da Constitution (nunca colocar JWT em query string ou `<a href>` direto).

## 2. Achado Arquitetural de Integração (`PUT /api/v1/instrumentos/{id}/cronograma`)

- **Decision**: Documentar formalmente que no `Reference/fabrica-backend/api-gateway/src/main/resources/application.yml` a regra `Path=/api/v1/instrumentos/**` roteia para `equipment-service`, podendo sombrear `PUT /api/v1/instrumentos/{instrumentoId}/cronograma` do `scheduling-service`. O frontend manterá o contrato canônico `/api/v1/instrumentos/{instrumentoId}/cronograma` via `api-gateway:8080`, e o time de backend adicionará rota específica de maior precedência (`order: -1`) para `/api/v1/instrumentos/*/cronograma` → `scheduling-service`.
- **Rationale**: Evidência empírica valiosa para o TCC: a etapa SDD de auditoria de contratos detectou uma colisão de roteamento no gateway antes de uma única linha de código ser escrita.

## 3. Fluxo de Validação Metrológica (`APROVADO` vs `REPROVADO`)

- **Decision**: Usar campo de rádio/toggle explícito para `statusValidacao` (`APROVADO` | `REPROVADO`), exibindo o checkbox `reagendarCorretiva` somente quando `REPROVADO` está selecionado e solicitando confirmação visual clara antes de submeter (pois a validação é imutável no backend).
