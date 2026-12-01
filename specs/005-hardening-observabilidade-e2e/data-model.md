# Data Model & Runtime Configuration: Spec `005-hardening-observabilidade-e2e`

## 1. Contratos de Runtime e Container

| Parâmetro / Rota | Valor Padrão | Restrição |
|---|---|---|
| `ContainerRuntimeConfig.VITE_API_BASE_URL` | `http://localhost:8080` | URL HTTP/HTTPS válida sem barra final |
| `ContainerRuntimeConfig.HOST_PORT` | `3000` | Compatível com `APP_CORS_ALLOWED_ORIGINS` do `api-gateway` |
| `ContainerRuntimeConfig.INTERNAL_PORT` | `8080` | Porta não-privilegiada `nginx-unprivileged` |
| `ContainerRuntimeConfig.HEALTH_PATH` | `/healthz` | Responde `200 OK` (`text/plain`: `ok`) |
| `ErrorBoundaryState.hasError` | `boolean` | Captura exceções de renderização exibindo fallback seguro sem stack trace |
