# Data Model & Validation Rules: Spec `002-cadastros-equipamentos-importacao`

**Backend Reference**: `Reference/fabrica-backend/specs/002-cadastros-equipamentos/contracts/equipment-openapi.yaml` e `specs/007-.../spec007-openapi.yaml`

## 1. Enums

- `ClassificacaoInstrumento`: `'PCC' | 'PPRO' | 'NORMA' | 'CONTROLE'`
- `FrequenciaCalibracao`: `'SEMESTRAL' | 'ANUAL' | 'PERSONALIZADA'`
- `TipoValorParametro`: `'NUMERO' | 'LISTA' | 'BOOLEAN' | 'TEXTO'`

## 2. Entidades e Restrições de Campos

| Entidade | Campos e Restrições Canônicas |
|---|---|
| `Filial` | `Filial.id` (UUID), `Filial.nome` (2..150), `Filial.cnpj` (14..18, único), `Filial.endereco` (nullable, <=255), `Filial.ativo` (boolean), `createdAt`, `updatedAt` |
| `Departamento` | `Departamento.id` (UUID), `Departamento.filialId` (UUID, imutável na edição), `Departamento.nome` (2..120, único na filial), `Departamento.codigo` (nullable, <=30), `Departamento.descricao` (nullable, <=500), `Departamento.ativo` (boolean) |
| `Terceirizada` | `Terceirizada.id` (UUID), `Terceirizada.nome` (2..180), `Terceirizada.cnpj` (14..18, único), `Terceirizada.emailContato` (nullable email, <=180), `Terceirizada.telefoneContato` (nullable, <=30), `Terceirizada.codigoExterno` (nullable, <=64), `Terceirizada.ativo` (boolean) |
| `Instrumento` | `Instrumento.id` (UUID), `Instrumento.filialId` (UUID), `Instrumento.departamentoId` (UUID), `Instrumento.terceirizadaPadraoId` (nullable UUID), `Instrumento.tag` (2..60, única na filial), `Instrumento.tagAnterior` (nullable <=60), `Instrumento.corEtiqueta` (nullable <=30), `Instrumento.nome` (2..180), `Instrumento.localizacao` (2..180), `Instrumento.equipamentoAssociado` (nullable <=180), `Instrumento.descricao` (nullable <=1000), `Instrumento.rangeInicial` / `rangeFinal` (`rangeInicial < rangeFinal` quando ambos preenchidos), `Instrumento.faixaUsoInicial` / `faixaUsoFinal` (`faixaUsoInicial < faixaUsoFinal` quando ambos preenchidos), `Instrumento.unidadeMedida` (1..30), `Instrumento.classificacao` (enum), `Instrumento.equipamentoCritico` (boolean), `Instrumento.frequencia` (enum), `Instrumento.periodicidadeDias` (1..3650, obrigatório se `PERSONALIZADA`), `Instrumento.numeroSap` (nullable <=60), `Instrumento.numeroPlano` (nullable <=60), `Instrumento.agendamentoAutomatico` (boolean), `Instrumento.ativo` (boolean) |
| `ImportacaoRelatorio` | `ImportacaoRelatorio.totalLidas`, `ImportacaoRelatorio.criados`, `ImportacaoRelatorio.atualizados`, `ImportacaoRelatorio.ignorados`, `ImportacaoRelatorio.erros[]` (`aba`, `linha`, `tag`, `motivo`) |
| `ParametroResolved` | `ParametroResolved.chave`, `ParametroResolved.descricao`, `ParametroResolved.tipoValor`, `ParametroResolved.porFilial`, `ParametroResolved.filialIdEfetiva`, `ParametroResolved.valor` (1..255), `ParametroResolved.valoresPermitidos` |

## 3. Matriz RBAC

| Recurso | `ADMINISTRADOR` Global | `ADMINISTRADOR` Local | `INSTRUMENTADOR` |
|---|---|---|---|
| Filiais (C/U/D) | Sim | Não (leitura própria filial) | Não (leitura própria filial) |
| Departamentos (C/U/D) | Sim (todas) | Sim (própria filial) | Somente leitura (própria filial) |
| Terceirizadas (C/U/D) | Sim | Sim | Somente leitura |
| Instrumentos (C/U) | Sim (todas) | Sim (própria filial) | Sim (própria filial) |
| Instrumentos (Inativar / Importar) | Sim | Sim (própria filial) | Bloqueado |
| Parâmetros (PUT) | Global (`-1`) ou filial | Própria filial | Somente leitura |
