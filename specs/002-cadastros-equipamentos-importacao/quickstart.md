# Quickstart & Validation Guide: Spec `002-cadastros-equipamentos-importacao`

**Contracts**: [cadastros-frontend-contracts.yaml](./contracts/cadastros-frontend-contracts.yaml)  
**Data Model**: [data-model.md](./data-model.md)

## 1. Quality Gates Offline (MSW v2)

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## 2. Cenários de Validação Ponta a Ponta (`api-gateway:8080`)

1. **Filiais & Departamentos & Terceirizadas (US1)**: Como `admin` global, criar filial, criar departamento vinculado, cadastrar empresa terceirizada e confirmar bloqueio `409` ao tentar inativar filial com departamento ativo.
2. **Instrumentos `AN-NR-MAN-1001` (US2)**: Cadastrar instrumento com classificação `PCC`, `equipamentoCritico = true`, range e faixa de uso, filtrar por classificação/criticidade/departamento e confirmar que `INSTRUMENTADOR` pode editar mas não vê botão "Inativar".
3. **Importação em Lote (US3)**: Selecionar filial e enviar `AN-NR-MAN-1001 v 07 - Registro de Calibração..xlsx` (ou `.csv`), verificando contadores (`totalLidas`, `criados`, `atualizados`, `ignorados`) e tabela de erros.
4. **Parâmetros Operacionais (US4)**: Alterar `DIAS_ANTECEDENCIA_AVISO` como `ADMINISTRADOR` e confirmar leitura protegida para `INSTRUMENTADOR`.
