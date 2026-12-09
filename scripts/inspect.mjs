#!/usr/bin/env node
/**
 * Zero-dependency page inspector: drives headless Chrome over CDP (Node 21+
 * ships a global WebSocket) to report layout truth instead of guesses —
 * console errors, overflow, element geometry and text contrast.
 *
 *   node scripts/inspect.mjs http://127.0.0.1:8123/ [width] [height]
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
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

const url = process.argv[2];
if (!url) {
  console.error('usage: node scripts/inspect.mjs <url> [width] [height]');
  process.exit(1);
}
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 1000);

const profile = mkdtempSync(join(tmpdir(), 'vitrine-inspect-'));
const port = 9222 + Math.floor(Math.random() * 400);

const chrome = spawn(CHROME, [
  '--headless=new',
  ...SANDBOX,
  '--disable-gpu',
  '--hide-scrollbars',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  `--window-size=${width},${height}`,
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('chrome did not expose a page target');
}

const wsUrl = await target();
const ws = new WebSocket(wsUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let seq = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];

ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    pageErrors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = (seq += 1);
    pending.set(id, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`${method} timed out`));
      }
    }, 20000);
  });

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(2500);

const probe = `(() => {
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) };
  };
  const vis = [];
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    vis.push({ el, r });
  }
  const doc = document.documentElement;
  const overflowX = doc.scrollWidth - doc.clientWidth;

  const offenders = vis
    .filter(({ r }) => r.right > window.innerWidth + 2 || r.left < -2)
    .slice(0, 8)
    .map(({ el, r }) => ({ tag: el.tagName.toLowerCase(), cls: el.className?.toString?.().slice(0, 40), right: Math.round(r.right), left: Math.round(r.left) }));

  const lum = (c) => {
    const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (css) => {
    const m = css.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const parts = m[1].split(/[,\\s/]+/).filter(Boolean).map(Number);
    return { rgb: parts.slice(0, 3), a: parts.length > 3 ? parts[3] : 1 };
  };
  const bgOf = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return 'gradient';
      const bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0.5) return bg.rgb;
      node = node.parentElement;
    }
    const bodyBg = parse(getComputedStyle(document.body).backgroundColor);
    return bodyBg ? bodyBg.rgb : [0, 0, 0];
  };
  const textSample = [...document.querySelectorAll('h1,h2,p,li,a,small,dt,dd,span')]
    .filter((el) => el.childElementCount === 0 && el.textContent.trim().length > 2)
    .slice(0, 40)
    .map((el) => {
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      if (!fg || fg.a < 0.9) return null; // transparent text (background-clip) cannot be measured here
      const bg = bgOf(el);
      if (bg === 'gradient') return null; // gradient/glass surfaces are checked by eye, not by this probe
      const L1 = lum(fg.rgb), L2 = lum(bg);
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      return { text: el.textContent.trim().slice(0, 30), ratio: Math.round(ratio * 100) / 100, size: cs.fontSize };
    })
    .filter(Boolean);

  const sections = [...document.querySelectorAll('section, header, footer, nav, blockquote')]
    .map((el) => ({ tag: el.tagName.toLowerCase(), id: el.id || null, ...rect(el) }));

  const iframes = [...document.querySelectorAll('iframe')].map((f) => {
    let inner = null;
    try { inner = f.contentDocument ? f.contentDocument.documentElement.scrollHeight : 'blocked'; } catch { inner = 'blocked'; }
    return { src: (f.getAttribute('src') ?? 'srcdoc').slice(0, 40), ...rect(f), innerHeight: inner };
  });

  const fontsLoaded = document.fonts ? document.fonts.status : 'n/a';

  return {
    title: document.title,
    viewport: [window.innerWidth, window.innerHeight],
    scrollHeight: doc.scrollHeight,
    overflowX,
    offenders,
    sections,
    iframes,
    fontsLoaded,
    bodyFont: getComputedStyle(document.body).fontFamily.split(',')[0],
    h1Font: document.querySelector('h1') ? getComputedStyle(document.querySelector('h1')).fontFamily.split(',')[0] : null,
    minTextRatio: textSample.length ? Math.min(...textSample.map((t) => t.ratio)) : null,
    lowContrast: textSample.filter((t) => t.ratio < 4.5).slice(0, 6),
    visibleNodes: vis.length,
    glassCount: [...document.querySelectorAll('.glass')].length,
  };
})()`;

const { result } = await send('Runtime.evaluate', { expression: probe, returnByValue: true, awaitPromise: false });

const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const shotPath = join('C:/Users/zapm1/.capy/worktrees/jam_01M9DKFC2MBGZYYTBF631ZJ5CQ/.shots', `inspect-${Date.now()}.png`);
writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));

ws.close();
chrome.kill();

console.log(JSON.stringify({
  url,
  ...result.value,
  consoleErrors,
  pageErrors,
  screenshot: shotPath,
}, null, 2));
