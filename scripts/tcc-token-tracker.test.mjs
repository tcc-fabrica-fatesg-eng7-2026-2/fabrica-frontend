import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  aggregateMetrics,
  buildEntry,
  createEmptyStore,
  estimateTokensFromText,
  parseTranscriptUsage,
  renderCsv,
  renderMarkdownReport,
} from './tcc-token-tracker.mjs';

test('estimateTokensFromText calcula estimativa conservadora (~4 chars/token)', () => {
  assert.equal(estimateTokensFromText(''), 0);
  assert.equal(estimateTokensFromText('12345678'), 2);
  assert.equal(estimateTokensFromText('12345'), 2);
});

test('buildEntry valida fase, numeros nao negativos e total computado', () => {
  const entry = buildEntry({
    spec: '001-fundacao-auth-iam',
    phase: 'specify',
    model: 'Gemini',
    estimationMode: 'reported',
    prompts: 2,
    inputTokens: 1000,
    outputTokens: 400,
    cachedTokens: 300,
    reasoningTokens: 100,
    artifacts: 3,
    testsTotal: 10,
    testsPassed: 10,
    notes: 'Spec inicial',
  });

  assert.equal(entry.totalTokens, 1500);
  assert.equal(entry.cachedTokens, 300);

  assert.throws(() => buildEntry({ spec: '001', phase: 'invalida' }), /Fase invalida/);
  assert.throws(
    () => buildEntry({ spec: '001', phase: 'plan', testsTotal: 5, testsPassed: 6 }),
    /nao pode ser maior/
  );
});

test('parseTranscriptUsage soma tokens reais respeitando faixa afterStep..upToStep', () => {
  const sample = [
    JSON.stringify({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT' }),
    JSON.stringify({
      step_index: 1,
      type: 'PLANNER_RESPONSE',
      input_tokens: 1000,
      cache_read_tokens: 500,
      output_tokens: 200,
    }),
    JSON.stringify({ step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT' }),
    JSON.stringify({
      step_index: 3,
      type: 'PLANNER_RESPONSE',
      input_tokens: 400,
      cache_read_tokens: 1200,
      output_tokens: 150,
    }),
  ].join('\n');

  const phase1 = parseTranscriptUsage(sample, { afterStep: -1, upToStep: 1 });
  assert.equal(phase1.inputTokens, 1000);
  assert.equal(phase1.cachedTokens, 500);
  assert.equal(phase1.outputTokens, 200);
  assert.equal(phase1.totalTokens, 1200);
  assert.equal(phase1.maxStepIndex, 1);

  const phase2 = parseTranscriptUsage(sample, { afterStep: 1 });
  assert.equal(phase2.inputTokens, 400);
  assert.equal(phase2.cachedTokens, 1200);
  assert.equal(phase2.outputTokens, 150);
  assert.equal(phase2.totalTokens, 550);
  assert.equal(phase2.maxStepIndex, 3);
});

test('aggregateMetrics e renderMarkdownReport consolidam por spec e fase', () => {
  const store = createEmptyStore();
  store.entries.push(
    buildEntry({
      spec: '000-base-sdd',
      phase: 'constitution',
      inputTokens: 2000,
      outputTokens: 800,
      prompts: 2,
      artifacts: 5,
    }),
    buildEntry({
      spec: '001-fundacao-auth-iam',
      phase: 'specify',
      inputTokens: 3000,
      outputTokens: 1200,
      reasoningTokens: 300,
      prompts: 1,
      artifacts: 2,
      testsTotal: 4,
      testsPassed: 4,
    })
  );

  const agg = aggregateMetrics(store.entries);
  assert.equal(agg.totals.totalTokens, 7300);
  assert.equal(agg.totals.prompts, 3);
  assert.equal(agg.totals.latestTestsPassed, 4);
  assert.equal(agg.bySpec.length, 2);
  assert.equal(agg.byPhase.length, 2);

  const md = renderMarkdownReport(store);
  assert.match(md, /000-base-sdd/);
  assert.match(md, /001-fundacao-auth-iam/);
  assert.match(md, /4\/4/);

  const csv = renderCsv(store);
  assert.match(csv, /^id,timestamp,date,spec,phase,/);
  assert.match(csv, /001-fundacao-auth-iam,specify/);
});

test('CLI sync-transcript reconcilia registro anterior e aplica checkpoint incremental sem duplicar', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcc-tracker-sync-'));
  const scriptPath = path.resolve('scripts/tcc-token-tracker.mjs');
  const transcriptPath = path.join(tmpDir, 'transcript.jsonl');

  try {
    fs.writeFileSync(
      transcriptPath,
      [
        JSON.stringify({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT' }),
        JSON.stringify({
          step_index: 1,
          type: 'PLANNER_RESPONSE',
          input_tokens: 5000,
          cache_read_tokens: 1000,
          output_tokens: 500,
        }),
        JSON.stringify({ step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT' }),
        JSON.stringify({
          step_index: 3,
          type: 'PLANNER_RESPONSE',
          input_tokens: 2000,
          cache_read_tokens: 4000,
          output_tokens: 300,
        }),
      ].join('\n')
    );

    // Registro inicial estimado
    execFileSync(process.execPath, [
      scriptPath,
      'record',
      '--root',
      tmpDir,
      '--spec',
      '000-base-sdd',
      '--phase',
      'constitution',
      '--estimation-mode',
      'estimated',
      '--input-tokens',
      '999',
      '--output-tokens',
      '111',
    ]);

    // Reconcilia fase 0 ate step 1
    execFileSync(process.execPath, [
      scriptPath,
      'sync-transcript',
      '--root',
      tmpDir,
      '--transcript',
      transcriptPath,
      '--checkpoint-key',
      'conv-test',
      '--after-step',
      '-1',
      '--up-to-step',
      '1',
      '--reconcile',
      '--spec',
      '000-base-sdd',
      '--phase',
      'constitution',
    ]);

    // Sincroniza fase 1 incrementalmente (deve pegar apenas steps 2..3)
    execFileSync(process.execPath, [
      scriptPath,
      'sync-transcript',
      '--root',
      tmpDir,
      '--transcript',
      transcriptPath,
      '--checkpoint-key',
      'conv-test',
      '--spec',
      '001-fundacao-auth-iam',
      '--phase',
      'specify',
    ]);

    const saved = JSON.parse(fs.readFileSync(path.join(tmpDir, 'docs', 'tcc', 'metrics.json'), 'utf8'));
    assert.equal(saved.entries.length, 2);
    assert.equal(saved.entries[0].estimationMode, 'reported');
    assert.equal(saved.entries[0].totalTokens, 5500);
    assert.equal(saved.entries[1].totalTokens, 2300);
    assert.equal(saved.transcriptCheckpoints['conv-test'], 3);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI record + export-csv grava metrics.json, markdown e csv em diretorio isolado', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tcc-tracker-'));
  const scriptPath = path.resolve('scripts/tcc-token-tracker.mjs');

  try {
    execFileSync(process.execPath, [
      scriptPath,
      'record',
      '--root',
      tmpDir,
      '--spec',
      '000-base-sdd',
      '--phase',
      'constitution',
      '--estimation-mode',
      'estimated',
      '--prompts',
      '2',
      '--input-tokens',
      '1200',
      '--output-tokens',
      '600',
      '--artifacts',
      '4',
      '--tests-total',
      '4',
      '--tests-passed',
      '4',
      '--notes',
      'Teste CLI',
    ]);

    execFileSync(process.execPath, [scriptPath, 'export-csv', '--root', tmpDir]);

    const jsonPath = path.join(tmpDir, 'docs', 'tcc', 'metrics.json');
    const mdPath = path.join(tmpDir, 'docs', 'tcc', '04-metricas-consumo-e-qualidade.md');
    const csvPath = path.join(tmpDir, 'docs', 'tcc', 'metrics.csv');

    assert.ok(fs.existsSync(jsonPath));
    assert.ok(fs.existsSync(mdPath));
    assert.ok(fs.existsSync(csvPath));

    const saved = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.equal(saved.entries.length, 1);
    assert.equal(saved.entries[0].totalTokens, 1800);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
