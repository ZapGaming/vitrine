/**
 * The site generator: takes a brief and a seed colour and emits one
 * self-contained HTML page — frosted glass, soft curves, hand-drawn marks,
 * and motion that respects prefers-reduced-motion.
 */

import { buildPalette } from './palette.js';
import { buildTypeScale } from './scale.js';
import { parseColor, rgbToOklch, formatHex } from './color.js';

export const MOODS = ['dusk', 'dawn', 'studio', 'mineral', 'noir'] as const;
export type Mood = (typeof MOODS)[number];

export interface SiteOptions {
  brand: string;
  tagline: string;
  seed: string;
  mood?: Mood;
  sections?: {
    work?: boolean;
    story?: boolean;
    quote?: boolean;
    cta?: boolean;
  };
  email?: string;
  /** Hand-drawn marks woven through the page. */
  scribbles?: boolean;
  /** Interface copy for the primary call to action. */
  ctaLabel?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface MoodSpec {
  glowA: string;
  glowB: string;
  glowC: string;
  veil: string;
  grain: number;
  tilt: number;
}

function moodSpec(mood: Mood): MoodSpec {
  switch (mood) {
    case 'dawn':
      return { glowA: '34%', glowB: '78%', glowC: '56%', veil: '0.62', grain: 0.05, tilt: 6 };
    case 'studio':
      return { glowA: '18%', glowB: '62%', glowC: '40%', veil: '0.8', grain: 0.04, tilt: 4 };
    case 'mineral':
      return { glowA: '46%', glowB: '88%', glowC: '22%', veil: '0.9', grain: 0.06, tilt: 3 };
    case 'noir':
      return { glowA: '12%', glowB: '36%', glowC: '18%', veil: '0.97', grain: 0.08, tilt: 8 };
    case 'dusk':
    default:
      return { glowA: '22%', glowB: '58%', glowC: '34%', veil: '0.86', grain: 0.05, tilt: 7 };
  }
}

const SCRIBBLE = {
  underline: `<svg class="scrawl scrawl-underline" viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M3 12.5c34-6.2 68-8.4 103-7.4 34 .9 71 4.6 111 9.1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  circle: `<svg class="scrawl scrawl-circle" viewBox="0 0 240 120" fill="none" aria-hidden="true"><path d="M118 8c46-2 108 16 114 48 6 33-46 56-104 56S8 92 10 62C12 33 68 10 122 9c18 0 34 2 48 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  arrow: `<svg class="scrawl scrawl-arrow" viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M8 12c26 4 52 18 70 40 6 8 11 17 14 27" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M78 66c6 6 12 11 19 15 3-9 5-17 5-26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  star: `<svg class="scrawl scrawl-star" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M5 12l30 16M35 12L5 28" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
};

function artTile(seedHue: number, index: number, palette: string[]): string {
  const a = palette[index % palette.length]!;
  const b = palette[(index + 2) % palette.length]!;
  const c = palette[(index + 4) % palette.length]!;
  return `<div class="tile" data-tilt>
      <div class="tile-art" style="--h:${(seedHue + index * 26) % 360}deg;--a:${a};--b:${b};--c:${c}">
        <span class="tile-blob"></span>
        <span class="tile-blob b2"></span>
        <span class="tile-sheen"></span>
      </div>
      <div class="tile-meta"><span>Case study</span><strong>${String(index + 1).padStart(2, '0')}</strong></div>
    </div>`;
}

export function buildSite(options: SiteOptions): string {
  const mood: Mood = options.mood ?? 'dusk';
  const spec = moodSpec(mood);
  const scribbles = options.scribbles ?? true;
  const sections = { work: true, story: true, quote: true, cta: true, ...options.sections };

  const palette = buildPalette({
    seed: options.seed,
    scheme: 'analogous',
    mode: 'dark',
    enforce: 'AA',
  });
  const type = buildTypeScale({ baseSize: 17, ratio: 'perfect-fourth', below: 1, above: 4, fluid: true });

  const role = (name: string) => palette.semantic.find((t) => t.role === name)?.hex ?? '#ffffff';
  const ramp = palette.ramps.brand!;
  const hue = Math.round(rgbToOklch(parseColor(options.seed)).h);
  const tileColors = [ramp[500].hex, ramp[300].hex, ramp[700].hex, palette.ramps.accent?.[400].hex ?? ramp[400].hex, ramp[200].hex, ramp[600].hex];
  const veil = parseColor(role('bg'));
  const veilHex = formatHex(veil);

  const size = Object.fromEntries(type.steps.map((s) => [s.token, s.fluid ?? `${s.rem}rem`]));

  const nav = `<header class="nav">
    <div class="nav-inner glass">
      <a class="brand" href="#top"><span class="brand-mark" aria-hidden="true"></span>${esc(options.brand)}</a>
      <nav class="nav-links" aria-label="Sections">
        ${sections.work ? '<a href="#work">Work</a>' : ''}
        ${sections.story ? '<a href="#story">Studio</a>' : ''}
        <a href="#contact">Contact</a>
      </nav>
      <a class="btn btn-small" href="#contact">${esc(options.ctaLabel ?? 'Start a project')}</a>
    </div>
  </header>`;

  const hero = `<section class="hero" id="top">
      <div class="hero-copy">
        <p class="eyebrow reveal">
          <span class="eyebrow-dot"></span>${esc(mood)} edition · est. 2026
        </p>
        <h1 class="reveal" style="--d:60ms">
          <span class="ink">${esc(options.brand)}</span>
          <span class="script">${esc(options.tagline)}<span class="underline-wrap">${scribbles ? SCRIBBLE.underline : ''}</span></span>
        </h1>
        <p class="lede reveal" style="--d:140ms">
          A small studio working in glass, light and slow motion. We build brand worlds that feel
          handmade — then make them fast, accessible and unmistakably yours.
        </p>
        <div class="cta-row reveal" style="--d:220ms">
          <a class="btn" href="#contact">${esc(options.ctaLabel ?? 'Start a project')}<span class="btn-shine" aria-hidden="true"></span></a>
          <a class="btn btn-ghost" href="#work">See the work${scribbles ? SCRIBBLE.arrow : ''}</a>
        </div>
        <dl class="stats reveal" style="--d:300ms">
          <div><dt>Projects</dt><dd>48</dd></div>
          <div><dt>Studios</dt><dd>3</dd></div>
          <div><dt>Since</dt><dd>2019</dd></div>
        </dl>
      </div>

      <div class="hero-art reveal" style="--d:180ms" aria-hidden="true">
        <div class="pane pane-1 glass" data-tilt>
          <div class="pane-glow"></div>
          <div class="pane-lines"></div>
          <span class="pane-label">frost / 01</span>
        </div>
        <div class="pane pane-2 glass" data-tilt>
          <div class="pane-blob"></div>
          <span class="pane-label">bloom / 02</span>
        </div>
        <div class="pane pane-3 glass" data-tilt>
          <div class="pane-ring"></div>
          <span class="pane-label">curve / 03</span>
        </div>
        <span class="float-chip glass">obj. 07 — etched</span>
      </div>
    </section>`;

  const marquee = `<div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        ${Array.from({ length: 2 })
          .map(
            () =>
              `<span>art direction</span><em>✦</em><span>glass interfaces</span><em>✦</em><span>brand systems</span><em>✦</em><span>motion</span><em>✦</em><span>type design</span><em>✦</em>`,
          )
          .join('')}
      </div>
    </div>`;

  const work = sections.work
    ? `<section class="section" id="work">
      <div class="section-head">
        <p class="eyebrow reveal"><span class="eyebrow-dot"></span>Selected work</p>
        <h2 class="reveal" style="--d:60ms">Objects, interfaces, and the light between them</h2>
      </div>
      <div class="work-grid">
        ${tileColors.slice(0, 4).map((_, i) => artTile(hue, i, tileColors)).join('\n')}
      </div>
    </section>`
    : '';

  const story = sections.story
    ? `<section class="section split" id="story">
      <div class="story-copy">
        <p class="eyebrow reveal"><span class="eyebrow-dot"></span>The studio</p>
        <h2 class="reveal" style="--d:60ms">Made by hand, tuned by measurement</h2>
        <p class="reveal" style="--d:120ms">
          Every surface here is mixed from one seed colour — the ramp, the type scale and the
          contrast ratios all come from the same system, so a new hue re-tunes the whole site
          instead of breaking it.
        </p>
        <ul class="marks reveal" style="--d:180ms">
          <li><span class="mark" aria-hidden="true"></span>Perceptually even colour, gamut-safe</li>
          <li><span class="mark" aria-hidden="true"></span>Contrast enforced at build time</li>
          <li><span class="mark" aria-hidden="true"></span>Motion that yields to reduced-motion</li>
        </ul>
      </div>
      <div class="story-art glass reveal" style="--d:140ms" data-tilt>
        <div class="orb"></div>
        <div class="orb orb-2"></div>
        <div class="story-grid"></div>
        ${scribbles ? `<span class="story-note">hand-finished<svg viewBox="0 0 120 60" fill="none" aria-hidden="true"><path d="M4 40c18-16 38-24 62-25 8 0 14 1 20 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>` : ''}
      </div>
    </section>`
    : '';

  const quote = sections.quote
    ? `<section class="section quote-section">
      <blockquote class="quote glass reveal">
        <p>“They gave us a system, not a skin. Two years on we're still shipping from it.”</p>
        <footer><span class="avatar" aria-hidden="true"></span><span><strong>Ada Marlowe</strong><small>Founder, Ninefold</small></span></footer>
        ${scribbles ? SCRIBBLE.circle : ''}
      </blockquote>
    </section>`
    : '';

  const cta = sections.cta
    ? `<section class="section cta-section" id="contact">
      <div class="cta-panel glass reveal">
        <div class="cta-glow" aria-hidden="true"></div>
        <h2>Let's make something worth keeping</h2>
        <p>Tell us what you're building. We reply within two working days.</p>
        <form class="cta-form" onsubmit="event.preventDefault();this.classList.add('sent');this.querySelector('button').textContent='Thank you';">
          <label class="visually-hidden" for="email">Email</label>
          <input id="email" type="email" placeholder="you@studio.com" required>
          <button type="submit" class="btn">${esc(options.ctaLabel ?? 'Start a project')}</button>
        </form>
        <p class="cta-small">${esc(options.email ?? 'hello@' + options.brand.toLowerCase().replace(/[^a-z0-9]+/g, '') + '.studio')}</p>
        ${scribbles ? SCRIBBLE.star : ''}
      </div>
    </section>`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="vitrine">
<title>${esc(options.brand)} — ${esc(options.tagline)}</title>
<meta name="description" content="${esc(options.tagline)}. ${esc(options.brand)} is a design studio working in glass, light and slow motion.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: ${veilHex};
    --ink: ${role('text')};
    --muted: ${role('text-muted')};
    --primary: ${role('primary')};
    --accent: ${palette.ramps.accent?.[400].hex ?? role('primary')};
    --glass-tint: color-mix(in oklab, ${ramp[200].hex} 22%, transparent);
    --glass-line: color-mix(in oklab, ${ramp[100].hex} 34%, transparent);
    --hair: color-mix(in oklab, ${role('text')} 14%, transparent);
    --grain: ${spec.grain};
    --veil: ${spec.veil};
    --r-lg: 36px;
    --r-md: 26px;
    --r-sm: 16px;
    --serif: "Instrument Serif", "Playfair Display", ui-serif, Georgia, serif;
    --sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --ease: cubic-bezier(.2,.7,.2,1);
  }
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body {
    margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans);
    font-size: clamp(15.5px, 1.05vw, 17px); line-height: 1.65; font-weight: 300;
    -webkit-font-smoothing: antialiased; overflow-x: hidden;
  }
  a { color: inherit; text-decoration: none; }
  h1, h2, blockquote p { font-family: var(--serif); font-weight: 400; letter-spacing: -0.02em; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  /* ---------- atmosphere: shades, grain, drifting light ---------- */
  .atmosphere { position: fixed; inset: 0; z-index: -2; overflow: hidden; pointer-events: none; }
  .atmosphere::before {
    content: ""; position: absolute; inset: -20%;
    background:
      radial-gradient(38% 34% at ${spec.glowA} 14%, color-mix(in oklab, ${ramp[400].hex} 46%, transparent), transparent 64%),
      radial-gradient(32% 38% at ${spec.glowB} 74%, color-mix(in oklab, ${ramp[600].hex} 38%, transparent), transparent 66%),
      radial-gradient(26% 24% at ${spec.glowC} 94%, color-mix(in oklab, ${palette.ramps.accent?.[300].hex ?? ramp[300].hex} 30%, transparent), transparent 68%),
      radial-gradient(120% 90% at 50% 0%, transparent 38%, rgb(0 0 0 / calc(var(--veil) * 0.92)) 100%);
    filter: blur(34px) saturate(120%);
    animation: drift 34s var(--ease) infinite alternate;
  }
  .atmosphere::after {
    content: ""; position: absolute; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
    opacity: var(--grain); mix-blend-mode: overlay;
  }
  @keyframes drift {
    0%   { transform: translate3d(-2%, -1%, 0) scale(1.02) rotate(0.4deg); }
    50%  { transform: translate3d(2%, 2%, 0) scale(1.08) rotate(-0.6deg); }
    100% { transform: translate3d(-1%, 3%, 0) scale(1.04) rotate(0.2deg); }
  }

  .shell { width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto; }

  /* ---------- glass ---------- */
  .glass {
    position: relative;
    background:
      linear-gradient(152deg, rgb(255 255 255 / 0.13), rgb(255 255 255 / 0.03) 46%, rgb(255 255 255 / 0.07));
    backdrop-filter: blur(26px) saturate(150%);
    -webkit-backdrop-filter: blur(26px) saturate(150%);
    border: 1px solid var(--glass-line);
    border-radius: var(--r-lg);
    box-shadow:
      0 40px 90px -50px rgb(0 0 0 / 0.9),
      0 2px 12px -6px rgb(0 0 0 / 0.5),
      inset 0 1px 0 rgb(255 255 255 / 0.24),
      inset 0 -1px 0 rgb(255 255 255 / 0.06);
  }
  .glass::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: linear-gradient(115deg, rgb(255 255 255 / 0.18), transparent 32%, transparent 68%, rgb(255 255 255 / 0.08));
    mix-blend-mode: screen; opacity: .8;
  }

  /* ---------- nav ---------- */
  .nav { position: sticky; top: 0; z-index: 40; padding: 18px 0; }
  .nav-inner {
    width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto;
    display: flex; align-items: center; gap: 22px; padding: 10px 12px 10px 20px;
    border-radius: 999px;
  }
  .brand { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-size: 1.24rem; letter-spacing: -0.01em; }
  .brand-mark {
    width: 26px; height: 26px; border-radius: 50%;
    background: conic-gradient(from 210deg, ${ramp[300].hex}, ${ramp[500].hex}, ${ramp[200].hex}, ${ramp[300].hex});
    box-shadow: inset 0 1px 2px rgb(255 255 255 / .5), 0 4px 14px -4px ${ramp[500].hex};
    animation: spin 14s linear infinite;
  }
  @keyframes spin { to { transform: rotate(1turn); } }
  .nav-links { display: flex; gap: 24px; margin-left: auto; font-size: .9rem; color: var(--muted); }
  .nav-links a { position: relative; padding: 4px 0; }
  .nav-links a::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px;
    background: currentColor; transform: scaleX(0); transform-origin: left;
    transition: transform .45s var(--ease);
  }
  .nav-links a:hover { color: var(--ink); }
  .nav-links a:hover::after { transform: scaleX(1); }

  /* ---------- buttons ---------- */
  .btn {
    position: relative; display: inline-flex; align-items: center; gap: 10px;
    padding: 14px 24px; border-radius: 999px; border: 1px solid transparent;
    background: linear-gradient(160deg, rgb(255 255 255 / .95), rgb(255 255 255 / .78));
    color: ${veilHex}; font: inherit; font-weight: 500; font-size: .95rem; cursor: pointer;
    overflow: hidden; isolation: isolate;
    box-shadow: 0 18px 40px -22px rgb(255 255 255 / .6), inset 0 1px 0 rgb(255 255 255 / .9);
    transition: transform .5s var(--ease), box-shadow .5s var(--ease);
  }
  .btn:hover { transform: translateY(-2px); box-shadow: 0 26px 50px -24px ${ramp[200].hex}; }
  .btn::after {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background: linear-gradient(120deg, transparent 30%, rgb(255 255 255 / .9) 50%, transparent 66%);
    transform: translateX(-120%);
  }
  .btn:hover::after { animation: sheen 1.1s var(--ease); }
  @keyframes sheen { to { transform: translateX(120%); } }
  .btn-small { padding: 9px 18px; font-size: .85rem; }
  .btn-ghost {
    background: rgb(255 255 255 / .06); color: var(--ink);
    border-color: var(--glass-line); box-shadow: inset 0 1px 0 rgb(255 255 255 / .16);
  }
  .btn-ghost:hover { box-shadow: inset 0 1px 0 rgb(255 255 255 / .24), 0 18px 40px -26px ${ramp[300].hex}; }
  .btn-shine { display: none; }

  /* ---------- hero ---------- */
  .hero {
    display: grid; grid-template-columns: 1.05fr .95fr; gap: clamp(24px, 5vw, 64px);
    align-items: center; padding: clamp(40px, 7vw, 96px) 0 clamp(48px, 8vw, 104px);
    width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto;
  }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 9px; font-size: .72rem; letter-spacing: .18em;
    text-transform: uppercase; color: var(--muted); margin: 0 0 22px;
  }
  .eyebrow-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 22%, transparent); animation: pulse 3.4s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 9px color-mix(in oklab, var(--accent) 4%, transparent); } }
  h1 { font-size: clamp(2.9rem, 7.4vw, 5.6rem); line-height: .94; margin: 0 0 26px; }
  .ink { display: block; background: linear-gradient(96deg, var(--ink) 12%, color-mix(in oklab, ${ramp[100].hex} 78%, var(--ink)) 52%, ${ramp[200].hex} 96%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .script { display: block; font-style: italic; font-size: .74em; color: color-mix(in oklab, ${ramp[200].hex} 82%, var(--ink)); position: relative; }
  .underline-wrap { position: absolute; left: 0; right: 8%; bottom: -14px; color: ${ramp[300].hex}; }
  .scrawl { overflow: visible; display: block; }
  .scrawl-underline { width: 100%; height: 18px; }
  .scrawl-underline path { stroke-dasharray: 340; stroke-dashoffset: 340; animation: draw 1.5s var(--ease) .55s forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .lede { color: var(--muted); max-width: 46ch; margin: 0 0 32px; font-size: 1.02rem; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .cta-row .scrawl-arrow { width: 46px; height: 34px; color: ${ramp[300].hex}; margin-left: 2px; animation: nudge 4s ease-in-out infinite; }
  @keyframes nudge { 50% { transform: translate(3px, -3px); } }
  .stats { display: flex; gap: 34px; margin: 44px 0 0; padding: 0; }
  .stats div { display: flex; flex-direction: column-reverse; gap: 2px; }
  .stats dt { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
  .stats dd { margin: 0; font-family: var(--serif); font-size: 1.9rem; }

  /* hero art: stacked glass panes */
  .hero-art { position: relative; aspect-ratio: 1/1.02; }
  .pane {
    position: absolute; overflow: hidden;
    transition: transform .7s var(--ease);
    will-change: transform;
  }
  .pane-1 { inset: 4% 12% 26% 0; transform: rotate(-5deg); }
  .pane-2 { inset: 22% 0 12% 26%; transform: rotate(6deg); }
  .pane-3 { inset: 52% 30% 2% 4%; transform: rotate(-2deg); }
  .pane-label {
    position: absolute; bottom: 12px; left: 16px; font-size: .66rem; letter-spacing: .16em;
    text-transform: uppercase; color: color-mix(in oklab, var(--ink) 62%, transparent);
  }
  .pane-glow {
    position: absolute; inset: -30%;
    background: radial-gradient(circle at 40% 40%, ${ramp[300].hex}, transparent 62%);
    filter: blur(18px); animation: breathe 9s ease-in-out infinite;
  }
  @keyframes breathe { 50% { transform: scale(1.16) translate(4%, -3%); opacity: .85; } }
  .pane-lines {
    position: absolute; inset: 0;
    background: repeating-linear-gradient(72deg, rgb(255 255 255 / .14) 0 1px, transparent 1px 13px);
    opacity: .5;
  }
  .pane-blob {
    position: absolute; inset: 8% 14% 18% 10%; border-radius: 62% 38% 44% 56% / 48% 52% 48% 52%;
    background: linear-gradient(140deg, ${ramp[200].hex}, ${ramp[600].hex});
    filter: blur(.5px); opacity: .85; animation: morph 16s ease-in-out infinite;
  }
  @keyframes morph {
    0%, 100% { border-radius: 62% 38% 44% 56% / 48% 52% 48% 52%; transform: rotate(0) scale(1); }
    50% { border-radius: 42% 58% 63% 37% / 55% 44% 56% 45%; transform: rotate(8deg) scale(1.05); }
  }
  .pane-ring {
    position: absolute; inset: 14%; border-radius: 50%;
    background: conic-gradient(from 120deg, transparent, ${ramp[100].hex}, transparent 62%);
    mask: radial-gradient(closest-side, transparent 62%, #000 63%);
    -webkit-mask: radial-gradient(closest-side, transparent 62%, #000 63%);
    animation: spin 22s linear infinite;
  }
  .float-chip {
    position: absolute; right: 6%; bottom: 30%; padding: 9px 14px; border-radius: 999px;
    font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--muted);
    animation: bob 7s ease-in-out infinite;
  }
  @keyframes bob { 50% { transform: translateY(-9px); } }

  /* ---------- marquee ---------- */
  .marquee { border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair); padding: 16px 0; overflow: hidden; margin-top: 8px; }
  .marquee-track { display: flex; gap: 28px; width: max-content; animation: slide 34s linear infinite; }
  .marquee span { font-family: var(--serif); font-size: clamp(1.1rem, 2.2vw, 1.6rem); color: color-mix(in oklab, var(--ink) 74%, transparent); }
  .marquee em { color: var(--accent); font-style: normal; align-self: center; }
  @keyframes slide { to { transform: translateX(-50%); } }
  .marquee:hover .marquee-track { animation-play-state: paused; }

  /* ---------- sections ---------- */
  .section { padding: clamp(56px, 8vw, 110px) 0; width: min(1220px, 100% - clamp(24px, 5vw, 72px)); margin-inline: auto; }
  .section-head { max-width: 62ch; margin-bottom: clamp(28px, 4vw, 52px); }
  h2 { font-size: clamp(1.9rem, 4.2vw, 3.05rem); line-height: 1.04; margin: 0; }
  .section-head .reveal:last-child { margin: 0; }

  /* work tiles */
  .work-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: clamp(14px, 2.2vw, 24px); }
  .tile {
    border-radius: var(--r-lg); overflow: hidden; border: 1px solid var(--glass-line);
    background: rgb(255 255 255 / .04); transition: transform .7s var(--ease), box-shadow .7s var(--ease);
    will-change: transform;
  }
  .tile:hover { box-shadow: 0 40px 80px -50px var(--primary); }
  .tile-art { position: relative; aspect-ratio: 4/3; overflow: hidden; background: radial-gradient(120% 120% at 20% 15%, var(--c), var(--a) 46%, var(--b)); }
  .tile-blob {
    position: absolute; inset: 14%; border-radius: 46% 54% 60% 40% / 52% 44% 56% 48%;
    background: linear-gradient(150deg, var(--b), var(--c)); filter: blur(2px) saturate(120%);
    mix-blend-mode: screen; opacity: .7; animation: morph 18s ease-in-out infinite;
  }
  .tile-blob.b2 { inset: 26% 8% 12% 34%; mix-blend-mode: overlay; animation-duration: 24s; animation-direction: reverse; }
  .tile-sheen {
    position: absolute; inset: 0;
    background: linear-gradient(118deg, rgb(255 255 255 / .34), transparent 34%, transparent 62%, rgb(255 255 255 / .16));
  }
  .tile-meta { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
  .tile-meta strong { font-family: var(--serif); font-size: 1rem; color: var(--ink); letter-spacing: 0; }

  /* story */
  .split { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 4vw, 56px); align-items: center; }
  .story-copy p { color: var(--muted); max-width: 44ch; }
  .marks { list-style: none; padding: 0; margin: 28px 0 0; display: grid; gap: 12px; font-size: .95rem; }
  .marks li { display: flex; align-items: center; gap: 12px; }
  .mark { width: 20px; height: 20px; border-radius: 50%; flex: none; background: color-mix(in oklab, var(--accent) 26%, transparent); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--accent) 60%, transparent); position: relative; }
  .mark::after { content: ""; position: absolute; left: 6px; top: 6px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
  .story-art { aspect-ratio: 1/1.06; position: relative; overflow: hidden; }
  .orb { position: absolute; width: 58%; aspect-ratio: 1; left: 8%; top: 12%; border-radius: 50%; background: radial-gradient(circle at 34% 30%, rgb(255 255 255 / .8), ${ramp[300].hex} 42%, ${ramp[700].hex}); filter: blur(.4px); box-shadow: 0 30px 70px -30px ${ramp[500].hex}; animation: bob 9s ease-in-out infinite; }
  .orb-2 { width: 34%; left: 54%; top: 46%; background: radial-gradient(circle at 30% 30%, rgb(255 255 255 / .9), ${palette.ramps.accent?.[300].hex ?? ramp[200].hex} 46%, ${ramp[600].hex}); animation-duration: 12s; animation-direction: reverse; }
  .story-grid { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px), repeating-linear-gradient(90deg, rgb(255 255 255 / .07) 0 1px, transparent 1px 34px); mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); -webkit-mask: radial-gradient(circle at 50% 50%, #000 30%, transparent 74%); }
  .story-note { position: absolute; right: 22px; bottom: 18px; font-family: var(--serif); font-style: italic; font-size: 1rem; color: var(--muted); }
  .story-note svg { display: block; width: 92px; height: 44px; color: ${ramp[300].hex}; }

  /* quote */
  .quote-section { padding-top: 0; }
  .quote { margin: 0; padding: clamp(28px, 5vw, 62px); position: relative; overflow: hidden; }
  .quote p { font-family: var(--serif); font-size: clamp(1.5rem, 3.4vw, 2.5rem); line-height: 1.15; margin: 0 0 26px; max-width: 26ch; }
  .quote footer { display: flex; align-items: center; gap: 12px; font-size: .88rem; }
  .quote footer small { display: block; color: var(--muted); font-size: .78rem; }
  .avatar { width: 38px; height: 38px; border-radius: 50%; background: conic-gradient(from 40deg, ${ramp[200].hex}, ${ramp[500].hex}, ${ramp[100].hex}); box-shadow: inset 0 1px 2px rgb(255 255 255 / .6); }
  .scrawl-circle { position: absolute; right: -4%; top: 12%; width: 42%; color: color-mix(in oklab, ${ramp[300].hex} 70%, transparent); opacity: .55; }
  .scrawl-circle path { stroke-dasharray: 700; stroke-dashoffset: 700; animation: draw 2.4s var(--ease) forwards; animation-timeline: view(); animation-range: entry 20% cover 40%; }

  /* cta */
  .cta-section { padding-bottom: clamp(64px, 9vw, 120px); }
  .cta-panel { padding: clamp(32px, 6vw, 70px); text-align: center; position: relative; overflow: hidden; }
  .cta-panel h2 { margin-bottom: 12px; }
  .cta-panel p { color: var(--muted); margin: 0 auto 28px; max-width: 44ch; }
  .cta-glow { position: absolute; inset: -40% -10%; background: radial-gradient(circle at 50% 40%, color-mix(in oklab, ${ramp[400].hex} 62%, transparent), transparent 62%); filter: blur(30px); z-index: -1; animation: breathe 11s ease-in-out infinite; }
  .cta-form { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-bottom: 16px; }
  .cta-form input {
    font: inherit; color: var(--ink); padding: 13px 20px; border-radius: 999px; min-width: min(320px, 100%);
    background: rgb(255 255 255 / .07); border: 1px solid var(--glass-line); outline: none;
    transition: border-color .3s var(--ease), background .3s var(--ease);
  }
  .cta-form input::placeholder { color: color-mix(in oklab, var(--muted) 90%, transparent); }
  .cta-form input:focus { border-color: color-mix(in oklab, ${ramp[200].hex} 70%, transparent); background: rgb(255 255 255 / .12); }
  .cta-form.sent input { opacity: .5; }
  .cta-small { font-size: .8rem; color: var(--muted); margin: 0; }
  .scrawl-star { width: 30px; height: 30px; color: ${ramp[300].hex}; position: absolute; right: 8%; top: 12%; animation: spin 26s linear infinite; }

  /* reveal */
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s var(--ease), transform .9s var(--ease); transition-delay: var(--d, 0ms); }
  .reveal.in { opacity: 1; transform: none; }

  footer.site-footer { border-top: 1px solid var(--hair); padding: 32px 0 48px; }
  .footer-inner { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; font-size: .84rem; color: var(--muted); }

  @media (max-width: 900px) {
    .hero { grid-template-columns: 1fr; }
    .hero-art { aspect-ratio: 1/.8; order: -1; }
    .split { grid-template-columns: 1fr; }
    .work-grid { grid-template-columns: 1fr; }
    .nav-links { display: none; }
    .stats { gap: 24px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
    .reveal { opacity: 1; transform: none; }
    html { scroll-behavior: auto; }
  }
</style>
</head>
<body data-mood="${esc(mood)}">
<div class="atmosphere" aria-hidden="true"></div>

${nav}

<main>
  ${hero}
  ${marquee}
  ${work}
  ${story}
  ${quote}
  ${cta}
</main>

<footer class="site-footer">
  <div class="shell footer-inner">
    <span>© ${new Date().getFullYear()} ${esc(options.brand)} — ${esc(mood)} edition</span>
    <span><a href="#top">Back to top</a></span>
  </div>
</footer>

<script>
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  for (const el of document.querySelectorAll('.reveal')) io.observe(el);

  if (reduce) return;

  for (const el of document.querySelectorAll('[data-tilt]')) {
    const strength = ${spec.tilt};
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width - 0.5;
      const py = (event.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (px * strength) + 'deg) rotateX(' + (-py * strength) + 'deg) translateZ(14px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  const parallax = document.querySelector('.hero-art');
  if (parallax) {
    addEventListener('scroll', () => {
      const y = Math.min(scrollY, 700);
      parallax.style.translate = '0 ' + (y * -0.05).toFixed(2) + 'px';
    }, { passive: true });
  }
})();
</script>
</body>
</html>
`;
}
