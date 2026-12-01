#!/usr/bin/env node
/**
 * TCC Token & SDD Metrics Tracker (zero dependencies)
 *
 * Mantem a base estruturada `docs/tcc/metrics.json`, sincroniza tokens reais
 * a partir de logs `transcript.jsonl` do Antigravity CLI (com checkpoint incremental
 * para evitar dupla contagem) e gera automaticamente `docs/tcc/04-metricas-consumo-e-qualidade.md`
 * e `docs/tcc/metrics.csv`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

export const VALID_PHASES = [
  'bootstrap',
  'constitution',
  'specify',
  'clarify',
  'plan',
  'tasks',
  'analyze',
  'implement',
  'review',
  'fix',
];

export const VALID_ESTIMATION_MODES = ['reported', 'estimated'];

export function estimateTokensFromText(text) {
  if (!text) return 0;
  // Heuristica conservadora (~4 caracteres por token para PT-BR + codigo)
  return Math.ceil(String(text).length / 4);
}

export function createEmptyStore() {
  return {
    schemaVersion: '1.1.0',
    project: 'fabrica-frontend',
    methodology: 'Spec-Driven Development (GitHub Spec Kit)',
    updatedAt: new Date().toISOString(),
    transcriptCheckpoints: {},
    entries: [],
  };
}

export function loadStore(metricsPath) {
  if (!fs.existsSync(metricsPath)) {
    return createEmptyStore();
  }
  const raw = fs.readFileSync(metricsPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.entries)) {
    throw new Error(`Arquivo de metricas invalido: "entries" deve ser um array em ${metricsPath}`);
  }
  if (!parsed.transcriptCheckpoints || typeof parsed.transcriptCheckpoints !== 'object') {
    parsed.transcriptCheckpoints = {};
  }
  parsed.schemaVersion = parsed.schemaVersion || '1.1.0';
  return parsed;
}

export function saveStore(metricsPath, store) {
  fs.mkdirSync(path.dirname(metricsPath), { recursive: true });
  store.schemaVersion = '1.1.0';
  store.updatedAt = new Date().toISOString();
  fs.writeFileSync(metricsPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
}

function toNonNegativeInt(value, fieldName) {
  const num = Number(value ?? 0);
  if (!Number.isInteger(num) || num < 0) {
    throw new Error(`Campo "${fieldName}" deve ser um inteiro >= 0 (recebido: ${value})`);
  }
  return num;
}

export function parseTranscriptUsage(transcriptContent, options = {}) {
  const afterStep =
    options.afterStep !== undefined && options.afterStep !== null ? Number(options.afterStep) : -1;
  const upToStep =
    options.upToStep !== undefined && options.upToStep !== null
      ? Number(options.upToStep)
      : Number.POSITIVE_INFINITY;

  const lines = String(transcriptContent || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  let inputTokens = 0;
  let cachedTokens = 0;
  let outputTokens = 0;
  let reasoningTokens = 0;
  let modelTurns = 0;
  let userPrompts = 0;
  let maxStepIndex = afterStep;

  for (const line of lines) {
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue;
    }

    const step = Number(record.step_index);
    if (!Number.isFinite(step) || step <= afterStep || step > upToStep) {
      continue;
    }

    if (step > maxStepIndex) {
      maxStepIndex = step;
    }

    if (record.type === 'USER_INPUT' && record.source === 'USER_EXPLICIT') {
      userPrompts += 1;
    }

    if (record.type === 'PLANNER_RESPONSE') {
      modelTurns += 1;
      inputTokens += Number(record.input_tokens || 0);
      cachedTokens += Number(record.cache_read_tokens || 0);
      outputTokens += Number(record.output_tokens || 0);
      reasoningTokens += Number(record.reasoning_tokens || 0);
    }
  }

  return {
    afterStep,
    maxStepIndex,
    modelTurns,
    userPrompts: Math.max(userPrompts, modelTurns > 0 ? 1 : 0),
    inputTokens,
    cachedTokens,
    outputTokens,
    reasoningTokens,
    totalTokens: inputTokens + outputTokens + reasoningTokens,
  };
}

export function buildEntry(input) {
  const spec = String(input.spec || '').trim();
  const phase = String(input.phase || '').trim();
  const estimationMode = String(input.estimationMode || 'estimated').trim();

  if (!spec) {
    throw new Error('Parametro obrigatorio ausente: --spec');
  }
  if (!VALID_PHASES.includes(phase)) {
    throw new Error(`Fase invalida "${phase}". Valores aceitos: ${VALID_PHASES.join(', ')}`);
  }
  if (!VALID_ESTIMATION_MODES.includes(estimationMode)) {
    throw new Error(
      `Modo de estimativa invalido "${estimationMode}". Valores aceitos: ${VALID_ESTIMATION_MODES.join(', ')}`
    );
  }

  const inputTokens = toNonNegativeInt(input.inputTokens, 'input-tokens');
  const outputTokens = toNonNegativeInt(input.outputTokens, 'output-tokens');
  const cachedTokens = toNonNegativeInt(input.cachedTokens, 'cached-tokens');
  const reasoningTokens = toNonNegativeInt(input.reasoningTokens, 'reasoning-tokens');
  const prompts = toNonNegativeInt(input.prompts ?? 1, 'prompts');
  const artifacts = toNonNegativeInt(input.artifacts ?? 0, 'artifacts');
  const testsTotal = toNonNegativeInt(input.testsTotal ?? 0, 'tests-total');
  const testsPassed = toNonNegativeInt(input.testsPassed ?? 0, 'tests-passed');

  if (testsPassed > testsTotal) {
    throw new Error(`tests-passed (${testsPassed}) nao pode ser maior que tests-total (${testsTotal})`);
  }

  const totalTokens = inputTokens + outputTokens + reasoningTokens;

  return {
    id: input.id || `LOG-${String(Date.now())}`,
    timestamp: input.timestamp || new Date().toISOString(),
    date: (input.timestamp || new Date().toISOString()).slice(0, 10),
    spec,
    phase,
    model: String(input.model || 'Antigravity CLI').trim(),
    estimationMode,
    prompts,
    inputTokens,
    outputTokens,
    cachedTokens,
    reasoningTokens,
    totalTokens,
    artifacts,
    testsTotal,
    testsPassed,
    notes: String(input.notes || '').trim(),
  };
}

export function aggregateMetrics(entries) {
  const totals = {
    sessions: entries.length,
    prompts: 0,
    inputTokens: 0,
    outputTokens: 0,
    cachedTokens: 0,
    reasoningTokens: 0,
    totalTokens: 0,
    artifacts: 0,
    latestTestsPassed: 0,
    latestTestsTotal: 0,
  };

  const bySpec = new Map();
  const byPhase = new Map();

  for (const entry of entries) {
    totals.prompts += entry.prompts;
    totals.inputTokens += entry.inputTokens;
    totals.outputTokens += entry.outputTokens;
    totals.cachedTokens += entry.cachedTokens;
    totals.reasoningTokens += entry.reasoningTokens;
    totals.totalTokens += entry.totalTokens;
    totals.artifacts += entry.artifacts;

    if (entry.testsTotal > 0) {
      totals.latestTestsTotal = entry.testsTotal;
      totals.latestTestsPassed = entry.testsPassed;
    }

    const specAcc = bySpec.get(entry.spec) || {
      spec: entry.spec,
      sessions: 0,
      prompts: 0,
      inputTokens: 0,
      outputTokens: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      artifacts: 0,
    };
    specAcc.sessions += 1;
    specAcc.prompts += entry.prompts;
    specAcc.inputTokens += entry.inputTokens;
    specAcc.outputTokens += entry.outputTokens;
    specAcc.cachedTokens += entry.cachedTokens;
    specAcc.reasoningTokens += entry.reasoningTokens;
    specAcc.totalTokens += entry.totalTokens;
    specAcc.artifacts += entry.artifacts;
    bySpec.set(entry.spec, specAcc);

    const phaseAcc = byPhase.get(entry.phase) || {
      phase: entry.phase,
      sessions: 0,
      prompts: 0,
      inputTokens: 0,
      outputTokens: 0,
      reasoningTokens: 0,
      totalTokens: 0,
      artifacts: 0,
    };
    phaseAcc.sessions += 1;
    phaseAcc.prompts += entry.prompts;
    phaseAcc.inputTokens += entry.inputTokens;
    phaseAcc.outputTokens += entry.outputTokens;
    phaseAcc.reasoningTokens += entry.reasoningTokens;
    phaseAcc.totalTokens += entry.totalTokens;
    phaseAcc.artifacts += entry.artifacts;
    byPhase.set(entry.phase, phaseAcc);
  }

  return {
    totals,
    bySpec: Array.from(bySpec.values()),
    byPhase: Array.from(byPhase.values()),
  };
}

function fmt(n) {
  return Number(n || 0).toLocaleString('pt-BR');
}

function escapeMd(text) {
  return String(text || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

export function renderMarkdownReport(store) {
  const { totals, bySpec, byPhase } = aggregateMetrics(store.entries);

  const specRows =
    bySpec.length > 0
      ? bySpec
          .map(
            (s) =>
              `| \`${s.spec}\` | ${fmt(s.sessions)} | ${fmt(s.prompts)} | ${fmt(s.inputTokens)} | ${fmt(s.outputTokens)} | ${fmt(s.cachedTokens)} | ${fmt(s.reasoningTokens)} | **${fmt(s.totalTokens)}** | ${fmt(s.artifacts)} |`
          )
          .join('\n')
      : '| _Sem registros ainda_ | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 0 |';

  const phaseRows =
    byPhase.length > 0
      ? byPhase
          .map(
            (p) =>
              `| \`${p.phase}\` | ${fmt(p.sessions)} | ${fmt(p.prompts)} | ${fmt(p.inputTokens)} | ${fmt(p.outputTokens)} | ${fmt(p.reasoningTokens)} | **${fmt(p.totalTokens)}** | ${fmt(p.artifacts)} |`
          )
          .join('\n')
      : '| _Sem registros ainda_ | 0 | 0 | 0 | 0 | 0 | **0** | 0 |';

  const entryRows =
    store.entries.length > 0
      ? store.entries
          .map(
            (e) =>
              `| ${e.date} | \`${e.spec}\` | \`${e.phase}\` | ${escapeMd(e.model)} | \`${e.estimationMode}\` | ${fmt(e.prompts)} | ${fmt(e.inputTokens)} | ${fmt(e.outputTokens)} | ${fmt(e.cachedTokens)} | ${fmt(e.reasoningTokens)} | **${fmt(e.totalTokens)}** | ${fmt(e.artifacts)} | ${e.testsPassed}/${e.testsTotal} | ${escapeMd(e.notes)} |`
          )
          .join('\n')
      : '| - | - | - | - | - | 0 | 0 | 0 | 0 | 0 | **0** | 0 | 0/0 | Nenhum evento registrado |';

  return `# Métricas de Consumo de Tokens e Qualidade — \`fabrica-frontend\` (TCC)

> **Arquivo gerado automaticamente** a partir de \`docs/tcc/metrics.json\` por \`scripts/tcc-token-tracker.mjs\`.
> Última atualização: \`${store.updatedAt}\`

## 1. Resumo Consolidado

| Indicador | Valor Acumulado |
|---|---:|
| Sessões / Marcos SDD registrados | ${fmt(totals.sessions)} |
| Total de Prompts trocados | ${fmt(totals.prompts)} |
| Tokens de Entrada (Input) | ${fmt(totals.inputTokens)} |
| Tokens de Saída (Output) | ${fmt(totals.outputTokens)} |
| Tokens em Cache (Cached — informativo) | ${fmt(totals.cachedTokens)} |
| Tokens de Raciocínio (Reasoning) | ${fmt(totals.reasoningTokens)} |
| **Total de Tokens Computados (Input + Output + Reasoning)** | **${fmt(totals.totalTokens)}** |
| Artefatos criados/atualizados | ${fmt(totals.artifacts)} |
| Última suíte de testes registrada | ${totals.latestTestsPassed}/${totals.latestTestsTotal} |

## 2. Consumo Acumulado por Spec

| Spec | Registros | Prompts | Input | Output | Cached | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
${specRows}

## 3. Consumo Acumulado por Fase SDD

| Fase SDD | Registros | Prompts | Input | Output | Reasoning | Total Tokens | Artefatos |
|---|---:|---:|---:|---:|---:|---:|---:|
${phaseRows}

## 4. Histórico Cronológico Detalhado

| Data | Spec | Fase | Modelo / Agente | Origem | Prompts | Input | Output | Cached | Reasoning | Total | Artefatos | Testes | Observações |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
${entryRows}

## 5. Metodologia de Contabilização (Rigor Acadêmico)

- **\`reported\`**: valores extraídos diretamente dos logs reais do agente (\`transcript.jsonl\` via \`sync-transcript\`) ou dos indicadores de uso de tokens reportados pela interface/CLI.
- **\`estimated\`**: estimativa conservadora (~4 caracteres/token) usada apenas quando o log real não estiver disponível (reconciliável posteriormente via \`sync-transcript --reconcile\`).
- **Fórmula do Total Computado**: \`inputTokens + outputTokens + reasoningTokens\` (\`cachedTokens\` é mantido separado para transparência de reaproveitamento de contexto).

### Sincronizar tokens reais automaticamente do \`transcript.jsonl\`

\`\`\`bash
node scripts/tcc-token-tracker.mjs sync-transcript \\
  --transcript "<caminho>/transcript.jsonl" \\
  --spec 001-fundacao-auth-iam \\
  --phase specify \\
  --model "Gemini (Antigravity CLI)" \\
  --artifacts 3 \\
  --tests-total 7 \\
  --tests-passed 7 \\
  --notes "Especificacao funcional e checklist da Spec 001"
\`\`\`

### Exportar para planilha do TCC (CSV)

\`\`\`bash
node scripts/tcc-token-tracker.mjs export-csv
\`\`\`
`;
}

export function renderCsv(store) {
  const header = [
    'id',
    'timestamp',
    'date',
    'spec',
    'phase',
    'model',
    'estimationMode',
    'prompts',
    'inputTokens',
    'outputTokens',
    'cachedTokens',
    'reasoningTokens',
    'totalTokens',
    'artifacts',
    'testsTotal',
    'testsPassed',
    'notes',
  ].join(',');

  const escapeCsv = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = store.entries.map((e) =>
    [
      e.id,
      e.timestamp,
      e.date,
      e.spec,
      e.phase,
      e.model,
      e.estimationMode,
      e.prompts,
      e.inputTokens,
      e.outputTokens,
      e.cachedTokens,
      e.reasoningTokens,
      e.totalTokens,
      e.artifacts,
      e.testsTotal,
      e.testsPassed,
      e.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return `${[header, ...rows].join('\n')}\n`;
}

function parseCliArgs(argv) {
  const [command, ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = rest[i + 1];
      if (!next || next.startsWith('--')) {
        options[key] = true;
      } else {
        options[key] = next;
        i += 1;
      }
    }
  }
  return { command, options };
}

function printHelp() {
  console.log(`TCC Token & SDD Metrics Tracker

Uso:
  node scripts/tcc-token-tracker.mjs record --spec <id> --phase <fase> [opcoes]
  node scripts/tcc-token-tracker.mjs sync-transcript --transcript <jsonl> --spec <id> --phase <fase> [opcoes]
  node scripts/tcc-token-tracker.mjs render [--root <dir>]
  node scripts/tcc-token-tracker.mjs summary [--root <dir>]
  node scripts/tcc-token-tracker.mjs export-csv [--root <dir>]
  node scripts/tcc-token-tracker.mjs estimate-file --file <caminho>

Fases aceitas: ${VALID_PHASES.join(', ')}

Opcoes de "sync-transcript":
  --transcript <path>           Obrigatorio. Caminho do arquivo transcript.jsonl
  --checkpoint-key <string>     Chave de checkpoint incremental (padrao: nome da pasta da conversa)
  --after-step <int>            Sobrescreve o checkpoint inicial (padrao: ultimo step sincronizado)
  --up-to-step <int>            Limita a leitura ate este step_index (util para reconciliacao retroativa)
  --reconcile                   Atualiza o ultimo registro existente do mesmo spec+phase em vez de duplicar
  --spec, --phase, --model, --artifacts, --tests-total, --tests-passed, --notes, --root
`);
}

function deriveCheckpointKey(transcriptPath, explicitKey) {
  if (explicitKey) return String(explicitKey).trim();
  // Usa o identificador anonimo da pasta da conversa (sem gravar caminhos pessoais no repo)
  const parts = path.resolve(transcriptPath).split(path.sep);
  const brainIdx = parts.lastIndexOf('brain');
  if (brainIdx >= 0 && parts[brainIdx + 1]) {
    return parts[brainIdx + 1];
  }
  return path.basename(transcriptPath);
}

function runCli() {
  const { command, options } = parseCliArgs(process.argv.slice(2));
  const rootDir = options.root ? path.resolve(options.root) : DEFAULT_ROOT;
  const metricsPath = path.join(rootDir, 'docs', 'tcc', 'metrics.json');
  const reportPath = path.join(rootDir, 'docs', 'tcc', '04-metricas-consumo-e-qualidade.md');
  const csvPath = path.join(rootDir, 'docs', 'tcc', 'metrics.csv');

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    return;
  }

  if (command === 'estimate-file') {
    if (!options.file) {
      throw new Error('Informe --file <caminho>');
    }
    const content = fs.readFileSync(path.resolve(options.file), 'utf8');
    const estimated = estimateTokensFromText(content);
    console.log(JSON.stringify({ file: options.file, characters: content.length, estimatedTokens: estimated }, null, 2));
    return;
  }

  if (command === 'sync-transcript') {
    if (!options.transcript) {
      throw new Error('Parametro obrigatorio ausente: --transcript');
    }
    const transcriptFile = path.resolve(options.transcript);
    if (!fs.existsSync(transcriptFile)) {
      throw new Error(`Transcript nao encontrado: ${transcriptFile}`);
    }

    const store = loadStore(metricsPath);
    const checkpointKey = deriveCheckpointKey(transcriptFile, options['checkpoint-key']);
    const savedCheckpoint = store.transcriptCheckpoints[checkpointKey];
    const afterStep =
      options['after-step'] !== undefined
        ? Number(options['after-step'])
        : savedCheckpoint !== undefined
          ? Number(savedCheckpoint)
          : -1;
    const upToStep = options['up-to-step'] !== undefined ? Number(options['up-to-step']) : undefined;

    const usage = parseTranscriptUsage(fs.readFileSync(transcriptFile, 'utf8'), {
      afterStep,
      upToStep,
    });

    const entry = buildEntry({
      spec: options.spec,
      phase: options.phase,
      model: options.model || 'Gemini (Antigravity CLI)',
      estimationMode: 'reported',
      prompts: options.prompts !== undefined ? options.prompts : usage.userPrompts,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      cachedTokens: usage.cachedTokens,
      reasoningTokens: usage.reasoningTokens,
      artifacts: options.artifacts,
      testsTotal: options['tests-total'],
      testsPassed: options['tests-passed'],
      notes:
        options.notes ||
        `Sincronizado de transcript (${usage.modelTurns} turnos de modelo, steps ${afterStep + 1}..${usage.maxStepIndex})`,
    });

    if (options.reconcile) {
      const idx = store.entries.findIndex(
        (existing) => existing.spec === entry.spec && existing.phase === entry.phase
      );
      if (idx >= 0) {
        entry.id = store.entries[idx].id;
        store.entries[idx] = entry;
      } else {
        store.entries.push(entry);
      }
    } else {
      store.entries.push(entry);
    }

    if (usage.maxStepIndex > (savedCheckpoint ?? -1)) {
      store.transcriptCheckpoints[checkpointKey] = usage.maxStepIndex;
    }

    saveStore(metricsPath, store);
    fs.writeFileSync(reportPath, renderMarkdownReport(store), 'utf8');
    console.log(
      `[tcc-token-tracker] Sincronizado ${entry.spec}/${entry.phase} (steps ${afterStep + 1}..${usage.maxStepIndex}): ${entry.inputTokens} in + ${entry.outputTokens} out = ${entry.totalTokens} tokens (cache: ${entry.cachedTokens}).`
    );
    return;
  }

  if (command === 'record') {
    const store = loadStore(metricsPath);
    const entry = buildEntry({
      spec: options.spec,
      phase: options.phase,
      model: options.model,
      estimationMode: options['estimation-mode'],
      prompts: options.prompts,
      inputTokens: options['input-tokens'],
      outputTokens: options['output-tokens'],
      cachedTokens: options['cached-tokens'],
      reasoningTokens: options['reasoning-tokens'],
      artifacts: options.artifacts,
      testsTotal: options['tests-total'],
      testsPassed: options['tests-passed'],
      notes: options.notes,
    });
    store.entries.push(entry);
    saveStore(metricsPath, store);
    fs.writeFileSync(reportPath, renderMarkdownReport(store), 'utf8');
    console.log(
      `[tcc-token-tracker] Registrado ${entry.spec}/${entry.phase}: ${entry.totalTokens} tokens (origem: ${entry.estimationMode}).`
    );
    console.log(`[tcc-token-tracker] Relatorio atualizado: ${reportPath}`);
    return;
  }

  if (command === 'render') {
    const store = loadStore(metricsPath);
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, renderMarkdownReport(store), 'utf8');
    console.log(`[tcc-token-tracker] Relatorio renderizado em ${reportPath}`);
    return;
  }

  if (command === 'export-csv') {
    const store = loadStore(metricsPath);
    fs.mkdirSync(path.dirname(csvPath), { recursive: true });
    fs.writeFileSync(csvPath, renderCsv(store), 'utf8');
    console.log(`[tcc-token-tracker] CSV exportado em ${csvPath}`);
    return;
  }

  if (command === 'summary') {
    const store = loadStore(metricsPath);
    const { totals, bySpec } = aggregateMetrics(store.entries);
    console.log(JSON.stringify({ totals, bySpec }, null, 2));
    return;
  }

  throw new Error(`Comando desconhecido: ${command}. Use --help para ver as opcoes.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    runCli();
  } catch (err) {
    console.error(`[tcc-token-tracker] Erro: ${err.message}`);
    process.exit(1);
  }
}
