#!/usr/bin/env node
/**
 * End-to-end smoke test against the built CLI: list the templates, build one of
 * each, check the HTML is complete and self-contained, exercise the offline
 * polish path, and prove the contrast gate fails a bad pair.
 *
 *   npm run build && npm run smoke
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'vitrine-smoke-'));
const cli = 'dist/cli.js';

const run = (args, options = {}) =>
  execFileSync(process.execPath, [cli, ...args], { encoding: 'utf8', ...options });

const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

console.log(`✓ version → ${run(['--version']).trim()}`);

const moods = run(['moods']).trim().split(/\r?\n/);
if (moods.length !== 5) fail(`expected 5 moods, got ${moods.length}`);
console.log(`✓ moods → ${moods.join(', ')}`);

const templates = JSON.parse(run(['templates', '--json']));
if (templates.length !== 5) fail(`expected 5 templates, got ${templates.length}`);
console.log(`✓ templates → ${templates.map((t) => `${t.id}(${t.fields.length})`).join(' ')}`);

for (const template of templates) {
  const out = join(dir, `${template.id}.html`);
  const started = Date.now();
  run(['build', '--template', template.id, '--brand', 'Smoke & Co', '--seed', template.seed, '--out', out]);
  const html = readFileSync(out, 'utf8');
  const ms = Date.now() - started;

  if (!html.startsWith('<!doctype html>')) fail(`${template.id}: missing doctype`);
  if (!html.trimEnd().endsWith('</html>')) fail(`${template.id}: truncated document`);
  if (!html.includes('Smoke &amp; Co')) fail(`${template.id}: brand not escaped or missing`);
  if (!html.includes('backdrop-filter')) fail(`${template.id}: no glass`);
  if (/<script[^>]+src=/.test(html)) fail(`${template.id}: external script`);
  if (!html.includes('prefers-reduced-motion')) fail(`${template.id}: no reduced-motion path`);
  if (!html.includes(`data-mood="${template.mood}"`)) fail(`${template.id}: default mood missing`);
  console.log(`✓ ${template.id.padEnd(8)} → ${(html.length / 1024).toFixed(1)} KB in ${ms}ms`);
}

// Fields set on the command line have to reach the page.
const kiosk = join(dir, 'kiosk-fields.html');
run([
  'build', '--template', 'kiosk', '--brand', 'Ash & Kiln',
  '--set', 'products=Smoke pot | 12 | test|Second pot | 24 | test',
  '--set', 'currency=£',
  '--out', kiosk,
]);
const kioskHtml = readFileSync(kiosk, 'utf8');
if (!kioskHtml.includes('Smoke pot')) fail('--set values did not reach the page');
if (!kioskHtml.includes('£12')) fail('currency symbol missing');
console.log('✓ --set → product rows and currency applied');

// Offline polish: no network, still produces a spec and a site.
const specPath = join(dir, 'site.json');
const polished = join(dir, 'polished.html');
const output = run([
  'polish', '--template', 'ledger', '--brand', 'Ledger Review',
  '--provider', 'offline', '--set', 'leadTitle=what   a surface  owes the light.',
  '--out', specPath, '--html', polished,
]);
if (!output.includes('Tidied')) fail(`offline polish did not tidy: ${output.slice(0, 120)}`);
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
if (spec.values.leadTitle !== 'what a surface owes the light') fail(`unexpected tidy result: ${spec.values.leadTitle}`);
if (!readFileSync(polished, 'utf8').includes('what a surface owes the light')) fail('polished html not written');
console.log('✓ polish (offline) → tidied leadTitle, wrote spec + html');

const palette = JSON.parse(run(['palette', '--seed', '#0f766e', '--enforce', 'AAA', '--json']));
const failing = palette.audit.filter((a) => !a.pass);
if (failing.length) fail(`palette audit failed: ${failing.map((f) => f.pair).join(', ')}`);
console.log(`✓ palette → ${palette.semantic.length} roles, ${palette.audit.length} pairs, all passing at AAA`);

let auditExit = 0;
try {
  run(['audit', '--input', 'examples/a11y-failing.json', '--target', '4.5'], { stdio: 'pipe' });
} catch (err) {
  auditExit = err.status ?? 1;
}
if (auditExit === 0) fail('contrast gate should exit non-zero on failing pairs');
console.log(`✓ contrast gate → exits ${auditExit} on bad pairs`);

const tokens = run(['tokens', '--seed', '#2563eb', '--format', 'dtcg']);
if (!tokens.includes('"$value"')) fail('token export is not DTCG');
console.log('✓ tokens → DTCG JSON emitted');

console.log('\nAll smoke checks passed.');
