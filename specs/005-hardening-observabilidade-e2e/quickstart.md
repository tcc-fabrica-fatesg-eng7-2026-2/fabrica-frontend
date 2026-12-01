# Quickstart & Validation Guide: Spec `005-hardening-observabilidade-e2e`

## 1. Subir o Frontend em Container Docker (Produção Local)

```bash
docker compose up --build -d
curl -i http://localhost:3000/healthz
# Abrir no navegador: http://localhost:3000
```

## 2. Validar Todos os Quality Gates do CI Localmente

```bash
npm run typecheck && npm run lint && npm test && npm run build && npm run tcc:test
```
