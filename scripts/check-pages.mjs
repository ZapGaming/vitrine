#!/usr/bin/env node
/**
 * Runs the layout/contrast inspector over several pages and fails if any has
 * horizontal overflow or a console error.
 *
 *   node scripts/check-pages.mjs http://127.0.0.1:8130 [page ...]
 */

import { execFileSync } from 'node:child_process';

const base = process.argv[2] ?? 'http://127.0.0.1:8130';
const pages = process.argv.slice(3).length
  ? process.argv.slice(3)
  : ['index.html', 'studio.html', 'example.html', 'example-ledger.html', 'example-kiosk.html', 'example-folio.html', 'example-salon.html'];

let failed = 0;

for (const page of pages) {
  const url = `${base}/${page}`;
  try {
    const raw = execFileSync(process.execPath, ['scripts/inspect.mjs', url, '1440', '1000'], {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    });
    const report = JSON.parse(raw);
    const errors = [...(report.consoleErrors ?? []), ...(report.pageErrors ?? [])];
    const overflow = report.overflowX ?? 0;
    const minText = report.minTextRatio;
    const ok = overflow <= 0 && errors.length === 0;
    const symbol = ok ? '✓' : '✗';
    console.log(
      `${symbol} ${page.padEnd(26)} overflow ${String(overflow).padStart(3)}px · errors ${errors.length} · ` +
        `min text ${minText === null ? 'n/a' : `${minText}:1`} · ${report.visibleNodes} nodes`,
    );
    if (errors.length) for (const error of errors) console.error(`    ${error}`);
    if (!ok) failed += 1;
  } catch (err) {
    console.error(`✗ ${page}: ${err.message.split('\n')[0]}`);
    failed += 1;
  }
}

if (failed) {
  console.error(`\n${failed} page(s) failed`);
  process.exit(1);
}
console.log(`\nAll ${pages.length} pages clean.`);
