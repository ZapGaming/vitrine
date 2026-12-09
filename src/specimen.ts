/**
 * Self-contained HTML style guide. No assets, no build step, no network:
 * one file you can drop in a browser or a design review.
 */

import type { PaletteResult, Ramp } from './palette.js';
import { TONE_STOPS } from './palette.js';
import type { SpacingScale, TypeScale } from './scale.js';
import type { GridResult } from './grid.js';

export interface SpecimenInput {
  palette: PaletteResult;
  type?: TypeScale;
  space?: SpacingScale;
  grid?: GridResult;
  title?: string;
  tokensCss?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const isLight = (hex: string): boolean => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r as number) + 0.7152 * lin(g as number) + 0.0722 * lin(b as number) > 0.45;
};

function rampRow(name: string, ramp: Ramp): string {
  const swatches = TONE_STOPS.map((stop) => {
    const tone = ramp[stop];
    const fg = isLight(tone.hex) ? '#111111' : '#ffffff';
    return `      <div class="swatch" style="background:${tone.hex};color:${fg}">
        <span class="stop">${stop}</span>
        <span class="hex">${tone.hex}</span>
      </div>`;
  }).join('\n');
  return `<div class="ramp">
  <div class="ramp-head"><h3>${esc(name)}</h3><code>${esc(ramp[500].oklch)}</code></div>
  <div class="ramp-row">
${swatches}
  </div>
</div>`;
}

function semanticGrid(palette: PaletteResult): string {
  return palette.semantic
    .map((t) => {
      const bgRole = /on-|text/.test(t.role) ? 'bg' : '';
      return `    <div class="role">
      <div class="chip" style="background:${t.hex};color:${isLight(t.hex) ? '#111' : '#fff'}">Aa</div>
      <div class="role-meta">
        <strong>${esc(t.role)}</strong>
        <code>${esc(t.name)}</code>
        <span>${esc(t.hex)}${bgRole ? '' : ` · ${esc(t.source ?? '')}`}</span>
      </div>
    </div>`;
    })
    .join('\n');
}

function auditTable(palette: PaletteResult): string {
  const rows = palette.audit
    .map(
      (a) => `    <tr>
      <td>${esc(a.pair)}</td>
      <td><span class="pill" style="background:${a.background};color:${a.foreground}">Aa</span></td>
      <td class="num">${a.ratio.toFixed(2)}:1</td>
      <td class="num">Lc ${a.apca}</td>
      <td><span class="badge ${a.pass ? 'ok' : 'bad'}">${a.pass ? a.best : 'fail'}</span></td>
    </tr>`,
    )
    .join('\n');
  return `<table class="audit">
    <thead><tr><th>Pair</th><th>Preview</th><th>WCAG</th><th>APCA</th><th>Verdict</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>`;
}

function typeSection(scale: TypeScale): string {
  const rows = [...scale.steps]
    .reverse()
    .map(
      (s) => `    <div class="type-row">
      <div class="type-meta"><code>${esc(s.token)}</code><span>${s.px}px / ${s.lineHeight}</span></div>
      <div class="type-sample" style="font-size:${s.rem}rem;line-height:${s.lineHeight};letter-spacing:${s.letterSpacing}">
        ${esc('Design is how it works')}
      </div>
    </div>`,
    )
    .join('\n');
  return `<div class="type-scale">
${rows}
  </div>`;
}

function spacingSection(scale: SpacingScale): string {
  const max = Math.max(...scale.steps.map((s) => s.px), 1);
  const rows = scale.steps
    .map(
      (s) => `    <div class="space-row">
      <code>${esc(s.token)}</code>
      <div class="bar" style="width:${Math.max(2, (s.px / max) * 100)}%"></div>
      <span class="num">${s.px}px</span>
    </div>`,
    )
    .join('\n');
  return `<div class="spacing">
${rows}
  </div>`;
}

function gridSection(grid: GridResult): string {
  const cols = Array.from({ length: grid.columns }, () => '<i></i>').join('');
  const rows = grid.breakpoints
    .map(
      (b) => `      <tr><td>${esc(b.name)}</td><td class="num">${b.minWidth}</td><td class="num">${b.columns}</td><td class="num">${b.columnWidth}px</td></tr>`,
    )
    .join('\n');
  return `<div class="grid-demo">${cols}</div>
  <table class="audit compact">
    <thead><tr><th>Breakpoint</th><th>Min width</th><th>Columns</th><th>Column</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table>`;
}

export function renderSpecimen(input: SpecimenInput): string {
  const { palette, type, space, grid } = input;
  const title = input.title ?? 'Design System';
  const role = (name: string) => palette.semantic.find((t) => t.role === name)?.hex ?? '#000';
  const bg = role('bg');
  const fg = role('text');
  const muted = role('text-muted');
  const border = role('border');
  const surface = role('surface');
  const primary = role('primary');

  const sections: string[] = [];

  sections.push(`<section id="color">
  <h2>Colour ramps</h2>
  <p class="lede">Eleven-step OKLCH tonal ramps. Chroma is gamut-mapped per step, so every swatch is printable in sRGB without channel clipping.</p>
${Object.entries(palette.ramps)
  .map(([name, ramp]) => rampRow(name, ramp))
  .join('\n')}
</section>`);

  sections.push(`<section id="roles">
  <h2>Semantic roles</h2>
  <p class="lede">Resolved for ${esc(palette.mode)} mode with contrast enforcement.</p>
  <div class="roles">
${semanticGrid(palette)}
  </div>
</section>`);

  sections.push(`<section id="contrast">
  <h2>Contrast audit</h2>
  <p class="lede">WCAG 2.2 ratios and APCA Lc values for the pairs that carry meaning.</p>
${auditTable(palette)}
</section>`);

  if (type) {
    sections.push(`<section id="type">
  <h2>Type scale</h2>
  <p class="lede">${type.ratioName} · ratio ${type.ratio} · base ${type.baseSize}px, fluid between ${type.minViewport}–${type.maxViewport}px.</p>
${typeSection(type)}
</section>`);
  }

  if (space) {
    sections.push(`<section id="space">
  <h2>Spacing</h2>
  <p class="lede">${space.ratioName} ladder from a ${space.base}px unit${space.snap ? `, snapped to ${space.snap}px` : ''}.</p>
${spacingSection(space)}
</section>`);
  }

  if (grid) {
    sections.push(`<section id="grid">
  <h2>Layout grid</h2>
  <p class="lede">${grid.columns}-column grid, ${grid.maxWidth}px container, fluid gutters.</p>
${gridSection(grid)}
</section>`);
  }

  if (input.tokensCss) {
    sections.push(`<section id="tokens">
  <h2>Tokens</h2>
  <details>
    <summary>CSS custom properties</summary>
    <pre><code>${esc(input.tokensCss)}</code></pre>
  </details>
</section>`);
  }

  const nav = [
    ['color', 'Colour'],
    ['roles', 'Roles'],
    ['contrast', 'Contrast'],
    ...(type ? [['type', 'Type']] : []),
    ...(space ? [['space', 'Spacing']] : []),
    ...(grid ? [['grid', 'Grid']] : []),
    ...(input.tokensCss ? [['tokens', 'Tokens']] : []),
  ]
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join('\n      ');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="designkit-mcp">
<title>${esc(title)}</title>
<style>
  :root {
    --bg: ${bg};
    --surface: ${surface};
    --fg: ${fg};
    --muted: ${muted};
    --border: ${border};
    --primary: ${primary};
    --radius: 12px;
    --shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 12px 32px -12px rgb(0 0 0 / 0.16);
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--fg);
    font: 16px/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Inter, sans-serif;
    font-feature-settings: "cv11", "ss01";
    -webkit-font-smoothing: antialiased;
  }
  code { font-family: ui-monospace, "SF Mono", "Cascadia Code", Menlo, monospace; font-size: 0.8125em; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 clamp(16px, 4vw, 40px) 96px; }
  header.hero { padding: clamp(48px, 9vw, 104px) 0 clamp(24px, 4vw, 40px); border-bottom: 1px solid var(--border); margin-bottom: 48px; }
  .eyebrow { text-transform: uppercase; letter-spacing: 0.14em; font-size: 12px; color: var(--muted); margin: 0 0 12px; }
  h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); line-height: 1.02; letter-spacing: -0.03em; margin: 0 0 16px; }
  .lede { color: var(--muted); max-width: 62ch; margin: 0 0 24px; }
  .badges { display: flex; flex-wrap: wrap; gap: 8px; }
  .tag { font-size: 12px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--border); color: var(--muted); background: var(--surface); }
  nav.toc { position: sticky; top: 0; z-index: 5; display: flex; gap: 20px; overflow-x: auto; padding: 12px 0; margin-bottom: 40px; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); font-size: 14px; }
  nav.toc a { color: var(--muted); text-decoration: none; white-space: nowrap; }
  nav.toc a:hover { color: var(--fg); }
  section { margin-bottom: 64px; scroll-margin-top: 72px; }
  h2 { font-size: 1.5rem; letter-spacing: -0.02em; margin: 0 0 8px; }
  h3 { font-size: 0.9375rem; margin: 0; font-weight: 600; }
  .ramp { margin: 24px 0 32px; }
  .ramp-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; gap: 12px; }
  .ramp-head code { color: var(--muted); }
  .ramp-row { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 4px; }
  .swatch { aspect-ratio: 1 / 1.15; border-radius: 8px; padding: 8px; display: flex; flex-direction: column; justify-content: space-between; font-size: 11px; font-family: ui-monospace, Menlo, monospace; }
  .swatch .hex { opacity: 0.85; }
  .roles { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
  .role { display: flex; gap: 12px; align-items: center; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); }
  .chip { width: 46px; height: 46px; border-radius: 10px; display: grid; place-items: center; font-weight: 600; border: 1px solid rgb(0 0 0 / 0.08); flex: none; }
  .role-meta { display: flex; flex-direction: column; min-width: 0; font-size: 13px; }
  .role-meta code { color: var(--muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; }
  .role-meta span { color: var(--muted); font-size: 11px; }
  table.audit { width: 100%; border-collapse: collapse; font-size: 14px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  table.audit th, table.audit td { text-align: left; padding: 10px 14px; border-bottom: 1px solid var(--border); }
  table.audit th { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); font-weight: 600; }
  table.audit tr:last-child td { border-bottom: 0; }
  table.audit.compact { margin-top: 20px; max-width: 560px; }
  .num { font-variant-numeric: tabular-nums; font-family: ui-monospace, Menlo, monospace; font-size: 13px; }
  .pill { display: inline-grid; place-items: center; width: 44px; height: 26px; border-radius: 6px; font-weight: 600; font-size: 13px; border: 1px solid rgb(0 0 0 / 0.08); }
  .badge { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 999px; letter-spacing: 0.02em; }
  .badge.ok { background: color-mix(in srgb, #16a34a 18%, transparent); color: #15803d; }
  .badge.bad { background: color-mix(in srgb, #dc2626 16%, transparent); color: #b91c1c; }
  .type-row { display: grid; grid-template-columns: 130px 1fr; gap: 24px; align-items: baseline; padding: 16px 0; border-bottom: 1px solid var(--border); }
  .type-meta { display: flex; flex-direction: column; color: var(--muted); font-size: 12px; }
  .type-meta code { color: var(--fg); font-size: 12px; }
  .type-sample { min-width: 0; overflow-wrap: break-word; }
  .space-row { display: grid; grid-template-columns: 48px 1fr 64px; gap: 12px; align-items: center; padding: 5px 0; font-size: 13px; }
  .bar { height: 12px; border-radius: 4px; background: var(--primary); opacity: 0.85; }
  .space-row .num { color: var(--muted); text-align: right; }
  .grid-demo { display: grid; grid-template-columns: repeat(${grid?.columns ?? 12}, minmax(0, 1fr)); gap: 8px; margin: 20px 0 8px; }
  .grid-demo i { display: block; height: 72px; border-radius: 6px; background: color-mix(in srgb, var(--primary) 16%, transparent); border: 1px solid color-mix(in srgb, var(--primary) 28%, transparent); }
  details { border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 16px; background: var(--surface); }
  summary { cursor: pointer; font-weight: 600; font-size: 14px; }
  pre { overflow-x: auto; font-size: 12.5px; line-height: 1.55; padding: 16px 0 4px; margin: 0; }
  footer { border-top: 1px solid var(--border); padding-top: 24px; color: var(--muted); font-size: 13px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  @media (max-width: 720px) {
    .ramp-row { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    .type-row { grid-template-columns: 1fr; gap: 4px; }
    .grid-demo { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  @media print {
    nav.toc { display: none; }
    section { break-inside: avoid; }
  }
</style>
</head>
<body>
<div class="wrap">
  <header class="hero">
    <p class="eyebrow">Design system specimen</p>
    <h1>${esc(title)}</h1>
    <p class="lede">Generated with designkit-mcp — OKLCH colour, WCAG 2.2 and APCA contrast, modular type and spacing, and a responsive grid, all in one file.</p>
    <div class="badges">
      <span class="tag">${esc(palette.scheme)}</span>
      <span class="tag">${esc(palette.mode)} mode</span>
      <span class="tag">${Object.keys(palette.ramps).length} ramps</span>
      ${type ? `<span class="tag">${type.ratio} type ratio</span>` : ''}
      ${space ? `<span class="tag">${space.base}px spacing base</span>` : ''}
      ${grid ? `<span class="tag">${grid.columns}-col grid</span>` : ''}
    </div>
  </header>

  <nav class="toc">
      ${nav}
  </nav>

${sections.join('\n\n')}

  <footer>
    <span>designkit-mcp · design tokens generated, not hand-tuned</span>
    <span>${new Date().toISOString().slice(0, 10)}</span>
  </footer>
</div>
</body>
</html>
`;
}
