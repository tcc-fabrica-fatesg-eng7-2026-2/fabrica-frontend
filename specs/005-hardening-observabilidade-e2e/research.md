# Research & Architectural Decisions: Spec `005-hardening-observabilidade-e2e`

**Date**: 2026-12-01

## 1. Container Não-Privilegiado (`nginxinc/nginx-unprivileged`)

- **Decision**: Utilizar imagem multi-stage `node:22-alpine` (build estático `npm ci && npm run build`) → `nginxinc/nginx-unprivileged:1.27-alpine` escutando na porta `8080` interna (exposta em `3000:8080` no `docker-compose.yml`, já autorizada no CORS do `api-gateway`).
- **Rationale**: Executa nativamente como UID `101` (non-root) sem necessidade de bind em porta privilegiada `<1024`, com imagem final leve (~45 MB), headers de segurança HTTP e SPA fallback limpo.

## 2. Variável `VITE_API_BASE_URL` no Build Docker

- **Decision**: Aceitar `ARG VITE_API_BASE_URL=http://localhost:8080` no estágio de build do `Dockerfile` (padrão pronto para acesso do navegador ao `api-gateway` local), mantendo possibilidade de apontar para URL de homologação/produção no build.
- **Rationale**: Como a SPA roda no navegador do usuário, o endpoint do `api-gateway` deve ser acessível pelo browser (`http://localhost:8080` em stack local).
