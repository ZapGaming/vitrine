#!/usr/bin/env node
/**
 * Drives the real studio page in headless Chrome and checks the behaviour that
 * matters: every template switches, its fields render, the preview changes,
 * and the polish path runs. No network unless --live is passed.
 *
 *   node scripts/studio-check.mjs [url] [--live]
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME =
  process.env.CHROME_PATH ??
  (existsSync('/usr/bin/google-chrome')
    ? '/usr/bin/google-chrome'
    : existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const SANDBOX = process.env.CI ? ['--no-sandbox', '--disable-dev-shm-usage'] : [];
const url = process.argv[2] ?? 'http://127.0.0.1:8124/studio.html';
const live = process.argv.includes('--live');

const profile = mkdtempSync(join(tmpdir(), 'vitrine-studio-'));
const port = 9700 + Math.floor(Math.random() * 200);

const chrome = spawn(CHROME, [
  '--headless=new',
  ...SANDBOX,
  '--disable-gpu',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  '--window-size=1500,950',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i += 1) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
  } catch {
    await sleep(250);
  }
}
if (!wsUrl) {
  chrome.kill();
  console.error('chrome did not start');
  process.exit(1);
}

const ws = new WebSocket(wsUrl);
await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));

let seq = 0;
const pending = new Map();
const errors = [];

ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = (seq += 1);
    pending.set(id, (msg) => (msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`${method} timed out`));
      }
    }, 40000);
  });

const evaluate = async (expression, awaitPromise = false) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? 'evaluation failed');
  return result.value;
};

await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(2500);

const fail = (message) => {
  console.error(`✗ ${message}`);
  ws.close();
  chrome.kill();
  process.exit(1);
};

const templates = await evaluate('window.vitrine.TEMPLATES.map((t) => t.id)');
if (templates.length !== 5) fail(`expected 5 templates, got ${templates.length}`);
console.log(`✓ registry → ${templates.join(', ')}`);

for (const id of templates) {
  const info = await evaluate(`(() => {
    const chip = document.querySelector('[data-tpl="${id}"]');
    if (!chip) return { missing: true };
    chip.click();
    const fields = document.querySelectorAll('#fields [data-key]').length;
    const meta = document.getElementById('m-template').textContent;
    const size = document.getElementById('m-size').textContent;
    const iframe = document.getElementById('preview');
    return { fields, meta, size, srcdoc: (iframe.srcdoc || '').length, mood: document.getElementById('m-mood').textContent };
  })()`);

  if (info.missing) fail(`${id}: no chip`);
  if (info.meta !== id) fail(`${id}: preview reports ${info.meta}`);
  if (info.fields < 3) fail(`${id}: only ${info.fields} fields rendered`);
  if (info.srcdoc < 4000) fail(`${id}: preview HTML is ${info.srcdoc} chars`);
  console.log(`✓ ${id} → ${info.fields} fields · ${info.mood} · ${info.size}`);
}

// Deterministic polish path: fills blanks, no network.
const offline = await evaluate(
  `(async () => {
    const t = window.vitrine.getTemplate('kiosk');
    const result = await window.vitrine.polish({
      template: t, brand: 'Clay and Ash', tagline: '', seed: t.seed, mood: t.mood,
      values: {
        tagline: 'wood   fired  ceramics.',
        products: ['A | 10 | note', 'A | 10 | note', 'B | 20 | note'].join(String.fromCharCode(10)),
      }, provider: 'offline',
    });
    return { changed: result.changes.map((c) => c.key), note: result.note, tagline: String(result.values.tagline), products: String(result.values.products) };
  })()`,
  true,
);
if (!offline.changed.includes('tagline')) fail('tidy did not touch the messy tagline');
if (offline.tagline !== 'wood fired ceramics') fail('tagline tidy produced: ' + offline.tagline);
if (!offline.changed.includes('products')) fail('tidy did not dedupe the product list');
console.log(`✓ offline tidy → ${offline.changed.join(', ')} · ${offline.tagline}`);

// Prompt shape is what the model actually receives.
const prompt = await evaluate(
  `(() => {
    const t = window.vitrine.getTemplate('ledger');
    const m = window.vitrine.buildMessages({ template: t, brand: 'Ledger Review', tagline: 'notes', seed: '#4f6df5', mood: 'dawn', values: {} });
    return { system: m.system.slice(0, 60), user: m.user.length, hasKeys: m.user.includes('leadTitle') };
  })()`,
);
if (!prompt.hasKeys) fail('prompt does not list the template fields');
console.log(`✓ prompt → ${prompt.user} chars, lists fields`);

// A hostile reply must not smuggle anything through.
const sanitised = await evaluate(
  `(() => {
    const t = window.vitrine.getTemplate('kiosk');
    const reply = { fields: { tagline: '<img src=x onerror=alert(1)>glazed ware', products: 'A | 10 | note\\nB | 20 | note', nope: 'x', currency: 'y'.repeat(400) } };
    const out = window.vitrine.sanitisePatch(t, { values: {} }, reply);
    return { keys: Object.keys(out.values), tagline: out.values.tagline, currency: out.values.currency ? out.values.currency.length : 0 };
  })()`,
);
if (sanitised.tagline && sanitised.tagline.includes('<')) fail('markup survived sanitising');
if (!sanitised.keys.includes('products')) fail('valid lines field was dropped');
console.log(`✓ sanitised model reply → ${sanitised.keys.join(', ')}`);

if (live) {
  const result = await evaluate(
    `(async () => {
      const t = window.vitrine.getTemplate('folio');
      const started = Date.now();
      const r = await window.vitrine.polish({
        template: t, brand: 'Halcyon Studio', tagline: 'packaging for small makers',
        seed: t.seed, mood: t.mood, values: {}, provider: 'pollinations',
      });
      return { changed: r.changes.map((c) => c.key), note: r.note, ms: Date.now() - started, model: r.model };
    })()`,
    true,
  );
  if (result.changed.length === 0) fail('live polish returned no changes');
  console.log(`✓ live polish → ${result.changed.join(', ')} in ${result.ms}ms (${result.model})`);
} else {
  console.log('· live polish skipped (pass --live to spend a request)');
}

if (errors.length) fail(`page errors: ${errors.join(' | ')}`);

const overflow = await evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth');
if (overflow > 0) fail(`horizontal overflow: ${overflow}px`);

console.log('\nStudio checks passed.');
ws.close();
chrome.kill();
