#!/usr/bin/env node
/**
 * Black-box smoke test: speaks raw JSON-RPC to the built stdio server, exactly
 * as a client would. Run with `npm run build && npm run smoke`.
 */

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const bin = resolve(here, '..', 'dist', 'index.js');

const child = spawn(process.execPath, [bin], { stdio: ['pipe', 'pipe', 'inherit'] });

let buffer = '';
const pending = new Map();
let nextId = 1;

child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => {
  buffer += chunk;
  let index;
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (!line) continue;
    const message = JSON.parse(line);
    const resolver = pending.get(message.id);
    if (resolver) {
      pending.delete(message.id);
      resolver(message);
    }
  }
});

const request = (method, params) =>
  new Promise((resolvePromise, reject) => {
    const id = nextId++;
    pending.set(id, resolvePromise);
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    setTimeout(() => reject(new Error(`timeout on ${method}`)), 10_000);
  });

const notify = (method, params) =>
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`);

const fail = (message) => {
  console.error(`✗ ${message}`);
  child.kill();
  process.exit(1);
};

const init = await request('initialize', {
  protocolVersion: '2025-06-18',
  capabilities: {},
  clientInfo: { name: 'smoke', version: '1.0.0' },
});

if (init.result?.serverInfo?.name !== 'designkit-mcp') fail(`unexpected server: ${JSON.stringify(init.result)}`);
console.log(`✓ initialize → ${init.result.serverInfo.name} v${init.result.serverInfo.version}`);
console.log(`✓ instructions: ${(init.result.instructions ?? '').split('\n')[0]}…`);

notify('notifications/initialized', {});

const tools = await request('tools/list', {});
const names = tools.result.tools.map((t) => t.name);
console.log(`✓ tools/list → ${names.length} tools: ${names.join(', ')}`);
if (names.length !== 7) fail(`expected 7 tools, got ${names.length}`);

const calls = [
  ['build_palette', { seed: '#2563eb', scheme: 'triadic' }],
  ['audit_contrast', { pairs: [{ foreground: '#8a8a8a', background: '#ffffff', label: 'body' }] }],
  ['build_type_scale', { ratio: 'perfect-fourth' }],
  ['build_spacing_scale', { base: 4 }],
  ['build_layout_grid', { columns: 12 }],
  ['export_design_tokens', { seed: '#0f766e', format: 'dtcg' }],
];

for (const [name, args] of calls) {
  const started = Date.now();
  const result = await request('tools/call', { name, arguments: args });
  if (result.error) fail(`${name} → ${JSON.stringify(result.error)}`);
  if (result.result.isError) fail(`${name} → ${result.result.content[0].text}`);
  const body = result.result.content[0].text;
  console.log(`✓ ${name} → ${body.length} chars in ${Date.now() - started}ms`);
}

const specimen = await request('tools/call', {
  name: 'render_specimen',
  arguments: { seed: '#7c3aed', title: 'Smoke Test', path: 'docs/design-system.html' },
});
if (specimen.error || specimen.result.isError) fail(`render_specimen → ${JSON.stringify(specimen.error ?? specimen.result)}`);
const specimenText = specimen.result.content[0].text;
console.log(`✓ render_specimen → ${specimenText.split('\n')[1] ?? ''}`);

const bad = await request('tools/call', { name: 'build_palette', arguments: { seed: 'nope' } });
if (!bad.result.isError) fail('expected an isError result for an invalid colour');
console.log(`✓ invalid input handled: ${bad.result.content[0].text}`);

console.log('\nAll smoke checks passed.');
child.kill();
