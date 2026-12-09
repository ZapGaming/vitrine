#!/usr/bin/env node
/**
 * End-to-end smoke test against the built CLI: build a real site, check the
 * HTML is complete and self-contained, and confirm the contrast gate fails
 * a bad pair. Run with `npm run build && npm run smoke`.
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

const version = run(['--version']).trim();
console.log(`✓ version → ${version}`);

const moods = run(['moods']).trim().split(/\r?\n/);
console.log(`✓ moods → ${moods.join(', ')}`);
if (moods.length !== 5) fail(`expected 5 moods, got ${moods.length}`);

for (const [brand, seed, mood] of [
  ['Ninefold', '#c2703f', 'dusk'],
  ['Aurelia', '#4f6df5', 'dawn'],
  ['Halcyon', '#b0176b', 'noir'],
]) {
  const out = join(dir, `${brand.toLowerCase()}.html`);
  const started = Date.now();
  run(['build', '--brand', brand, '--tagline', 'glass and light', '--seed', seed, '--mood', mood, '--out', out]);
  const html = readFileSync(out, 'utf8');
  const ms = Date.now() - started;

  if (!html.startsWith('<!doctype html>')) fail(`${brand}: missing doctype`);
  if (!html.trimEnd().endsWith('</html>')) fail(`${brand}: truncated document`);
  if (!html.includes(brand)) fail(`${brand}: brand missing from output`);
  if (!html.includes('backdrop-filter')) fail(`${brand}: no glass`);
  if (/<script[^>]+src=/.test(html)) fail(`${brand}: external script`);
  if (!html.includes('prefers-reduced-motion')) fail(`${brand}: no reduced-motion path`);
  console.log(`✓ build ${brand} → ${(html.length / 1024).toFixed(1)} KB in ${ms}ms (${mood}, ${seed})`);
}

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
