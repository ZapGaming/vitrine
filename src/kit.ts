/**
 * Shared kit for the template modules: the type contract every template
 * implements, the glass/surface CSS they all inherit, and the small helpers
 * (escaping, field access, motion) that keep five templates coherent without
 * making them identical.
 */

import { buildPalette, type PaletteResult } from './palette.js';
import { buildTypeScale } from './scale.js';
import { parseColor, rgbToOklch, formatHex } from './color.js';

export type Mood = 'dusk' | 'dawn' | 'studio' | 'mineral' | 'noir';
export const MOODS: Mood[] = ['dusk', 'dawn', 'studio', 'mineral', 'noir'];

export type FieldType = 'text' | 'longtext' | 'lines' | 'select' | 'toggle';

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  default: string | boolean;
  /** For `select`. */
  options?: string[];
  help?: string;
  maxLength?: number;
  /** Where the model should look when it polishes this field. */
  polishHint?: string;
}

export type FieldValue = string | boolean;

export interface TemplateInput {
  brand?: string;
  tagline?: string;
  seed?: string;
  mood?: Mood;
  values: Record<string, FieldValue>;
}

export interface TemplateModule {
  id: string;
  name: string;
  blurb: string;
  /** Sits in a gallery card. */
  accent: string;
  seed: string;
  mood: Mood;
  fields: TemplateField[];
  build(input: TemplateInput): string;
}

/* ------------------------------------------------------------------ helpers */

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Field value with the module default filled in. */
export function field(template: TemplateModule, input: TemplateInput, key: string): string {
  const spec = template.fields.find((f) => f.key === key);
  const raw = input.values[key];
  if (typeof raw === 'string' && raw.length > 0) return raw;
  if (typeof raw === 'boolean') return raw ? 'true' : 'false';
  return typeof spec?.default === 'boolean' ? String(spec.default) : String(spec?.default ?? '');
}

export function boolField(template: TemplateModule, input: TemplateInput, key: string): boolean {
  const raw = input.values[key];
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw === 'true' || raw === 'on';
  const spec = template.fields.find((f) => f.key === key);
  return spec?.default === true;
}

/** Splits a `lines` field into trimmed, non-empty entries. */
export function linesField(template: TemplateModule, input: TemplateInput, key: string): string[] {
  const raw = field(template, input, key);
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function resolveBrand(input: TemplateInput, fallback: string): string {
  return (input.brand ?? '').trim() || fallback;
}

export function resolveSeed(input: TemplateInput, fallback: string): string {
  const seed = (input.seed ?? '').trim() || fallback;
  try {
    parseColor(seed);
    return seed;
  } catch {
    return fallback;
  }
}

export function resolveMood(input: TemplateInput, fallback: Mood): Mood {
  const mood = input.mood;
  return mood && MOODS.includes(mood) ? mood : fallback;
}

/* ------------------------------------------------------------------- theme */

export interface MoodSpec {
  glowA: string;
  glowB: string;
  glowC: string;
  veil: number;
  grain: number;
  tilt: number;
}

export function moodSpec(mood: Mood): MoodSpec {
  switch (mood) {
    case 'dawn':
      return { glowA: '34%', glowB: '78%', glowC: '56%', veil: 0.62, grain: 0.05, tilt: 6 };
    case 'studio':
      return { glowA: '18%', glowB: '62%', glowC: '40%', veil: 0.8, grain: 0.04, tilt: 4 };
    case 'mineral':
      return { glowA: '46%', glowB: '88%', glowC: '22%', veil: 0.9, grain: 0.06, tilt: 3 };
    case 'noir':
      return { glowA: '12%', glowB: '36%', glowC: '18%', veil: 0.97, grain: 0.08, tilt: 8 };
    case 'dusk':
    default:
      return { glowA: '22%', glowB: '58%', glowC: '34%', veil: 0.86, grain: 0.05, tilt: 7 };
  }
}

export interface Theme {
  palette: PaletteResult;
  ramp: PaletteResult['ramps'][string];
  hue: number;
  veil: string;
  spec: MoodSpec;
  css: string;
  size: Record<string, string>;
}

const rem = (n: number) => `${Math.round(n * 10000) / 10000}rem`;

/** Palette + type scale + the custom properties every template reads. */
export function theme(input: TemplateInput, template: TemplateModule): Theme {
  const seed = resolveSeed(input, template.seed);
  const mood = resolveMood(input, template.mood);
  const spec = moodSpec(mood);

  const palette = buildPalette({ seed, scheme: 'analogous', mode: 'dark', enforce: 'AA' });
  const type = buildTypeScale({ baseSize: 17, ratio: 'perfect-fourth', below: 1, above: 4, fluid: true });

  const role = (name: string) => palette.semantic.find((t) => t.role === name)?.hex ?? '#ffffff';
  const ramp = palette.ramps.brand!;
  const veil = formatHex(parseColor(role('bg')));
  const hue = Math.round(rgbToOklch(parseColor(seed)).h);

  const size = Object.fromEntries(type.steps.map((s) => [s.token, s.fluid ?? rem(s.rem)]));

  const css = `
  :root {
    --bg: ${veil};
    --ink: ${role('text')};
    --muted: ${role('text-muted')};
    --faint: ${ramp[300].hex};
    --primary: ${role('primary')};
    --accent: ${palette.ramps.accent?.[400].hex ?? role('primary')};
    --glow: ${ramp[400].hex};
    --glow-2: ${ramp[600].hex};
    --edge: color-mix(in oklab, ${ramp[100].hex} 34%, transparent);
    --panel: rgb(255 255 255 / 0.055);
    --hair: rgb(255 255 255 / 0.11);
    --grain: ${spec.grain};
    --veil: ${spec.veil};
    --r-xl: 44px;
    --r-lg: 30px;
    --r-md: 20px;
    --serif: "Instrument Serif", "Playfair Display", ui-serif, Georgia, serif;
    --sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    --ease: cubic-bezier(.2,.7,.2,1);
    --shell: min(1200px, 100% - clamp(24px, 5vw, 72px));
  }`;

  return { palette, ramp, hue, veil, spec, css, size };
}

/* --------------------------------------------------------------- base styles */

/** The glass, atmosphere, type and motion every template inherits. */
export function baseCss(t: Theme): string {
  return `${t.css}
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 96px; -webkit-text-size-adjust: 100%; }
  body {
    margin: 0; background: var(--bg); color: var(--ink); font-family: var(--sans);
    font-size: clamp(15.5px, 1vw, 17px); font-weight: 300; line-height: 1.62;
    -webkit-font-smoothing: antialiased; overflow-x: hidden;
  }
  h1, h2, h3, .serif, blockquote p { font-family: var(--serif); font-weight: 400; letter-spacing: -.015em; line-height: 1.02; }
  a { color: inherit; text-decoration: none; }
  img { max-width: 100%; display: block; }
  .shell { width: var(--shell); margin-inline: auto; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 9px; font-size: .7rem; letter-spacing: .2em;
    text-transform: uppercase; color: var(--faint); margin: 0 0 18px; font-weight: 500;
  }
  .eyebrow i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 20%, transparent); }

  /* atmosphere */
  .atmosphere { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
  .atmosphere::before {
    content: ""; position: absolute; inset: -25%;
    background:
      radial-gradient(38% 34% at ${t.spec.glowA} 14%, color-mix(in oklab, var(--glow) 46%, transparent), transparent 64%),
      radial-gradient(32% 38% at ${t.spec.glowB} 74%, color-mix(in oklab, var(--glow-2) 38%, transparent), transparent 66%),
      radial-gradient(26% 24% at ${t.spec.glowC} 94%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 68%),
      radial-gradient(120% 90% at 50% 0%, transparent 38%, rgb(0 0 0 / calc(var(--veil) * 0.92)) 100%);
    filter: blur(34px) saturate(130%);
    animation: drift 42s var(--ease) infinite alternate;
  }
  .atmosphere::after {
    content: ""; position: absolute; inset: 0; opacity: var(--grain); mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  @keyframes drift { 50% { transform: translate3d(2%, 1.6%, 0) scale(1.07) rotate(.8deg); } }

  /* glass */
  .glass {
    position: relative;
    background: linear-gradient(152deg, rgb(255 255 255 / 0.12), rgb(255 255 255 / 0.028) 48%, rgb(255 255 255 / 0.07));
    backdrop-filter: blur(26px) saturate(150%);
    -webkit-backdrop-filter: blur(26px) saturate(150%);
    border: 1px solid var(--edge);
    box-shadow: 0 40px 100px -60px rgb(0 0 0 / .9), inset 0 1px 0 rgb(255 255 255 / .22);
  }
  .glass::after {
    content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: linear-gradient(115deg, rgb(255 255 255 / .16), transparent 34%, transparent 68%, rgb(255 255 255 / .07));
    mix-blend-mode: screen; opacity: .75;
  }

  /* buttons */
  .btn {
    position: relative; display: inline-flex; align-items: center; gap: 9px; padding: 13px 22px;
    border-radius: 999px; border: 1px solid transparent; cursor: pointer; font: inherit; font-size: .92rem;
    font-weight: 500; color: ${t.veil}; overflow: hidden; isolation: isolate;
    background: linear-gradient(160deg, rgb(255 255 255 / .96), rgb(255 255 255 / .8));
    box-shadow: 0 18px 40px -22px rgb(255 255 255 / .55), inset 0 1px 0 rgb(255 255 255 / .9);
    transition: transform .5s var(--ease), box-shadow .5s var(--ease);
  }
  .btn:hover { transform: translateY(-2px); }
  .btn::after {
    content: ""; position: absolute; inset: 0; z-index: -1;
    background: linear-gradient(120deg, transparent 30%, rgb(255 255 255 / .85) 50%, transparent 66%);
    transform: translateX(-120%);
  }
  .btn:hover::after { animation: sheen 1.1s var(--ease); }
  @keyframes sheen { to { transform: translateX(120%); } }
  .btn-ghost {
    background: rgb(255 255 255 / .06); color: var(--ink); border-color: var(--edge);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / .16);
  }

  /* top bar */
  header.site { position: sticky; top: 0; z-index: 40; padding: 16px 0; }
  .bar {
    display: flex; align-items: center; gap: 20px; padding: 9px 10px 9px 18px;
    border-radius: 999px;
  }
  .bar .mark { display: flex; align-items: center; gap: 10px; font-family: var(--serif); font-size: 1.2rem; }
  .orb {
    width: 24px; height: 24px; border-radius: 50%; flex: none;
    background: conic-gradient(from 200deg, var(--glow), var(--glow-2), var(--accent), var(--glow));
    box-shadow: inset 0 1px 2px rgb(255 255 255 / .5), 0 0 22px -8px var(--glow);
    animation: spin 18s linear infinite;
  }
  @keyframes spin { to { transform: rotate(1turn); } }
  .bar nav { display: flex; gap: 22px; margin-left: auto; font-size: .86rem; color: var(--muted); }
  .bar nav a { position: relative; padding: 3px 0; }
  .bar nav a::after { content: ""; position: absolute; inset: auto 0 0; height: 1px; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform .45s var(--ease); }
  .bar nav a:hover { color: var(--ink); }
  .bar nav a:hover::after { transform: scaleX(1); }
  .bar .cta { padding: 8px 15px; font-size: .82rem; }

  /* motion + reveal */
  .reveal { opacity: 1; }
  .js .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s var(--ease), transform .9s var(--ease); transition-delay: var(--d, 0ms); }
  .js .reveal.in { opacity: 1; transform: none; }
  .scrawl { overflow: visible; display: block; }
  .scrawl path { stroke-dasharray: 420; stroke-dashoffset: 420; }
  .js .scrawl path { animation: draw 1.6s var(--ease) .4s forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }

  footer.site { border-top: 1px solid var(--hair); padding: 28px 0 46px; margin-top: clamp(48px, 8vw, 96px); }
  footer.site .row { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; font-size: .82rem; color: var(--muted); }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
    .js .reveal { opacity: 1; transform: none; }
    html { scroll-behavior: auto; }
  }`;
}

/* --------------------------------------------------------------- fragments */

export const SCRIBBLES = {
  underline: `<svg class="scrawl" viewBox="0 0 220 18" fill="none" aria-hidden="true"><path d="M3 12.5c34-6.2 68-8.4 103-7.4 34 .9 71 4.6 111 9.1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  circle: `<svg class="scrawl" viewBox="0 0 240 120" fill="none" aria-hidden="true"><path d="M118 8c46-2 108 16 114 48 6 33-46 56-104 56S8 92 10 62C12 33 68 10 122 9c18 0 34 2 48 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  arrow: `<svg class="scrawl" viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M8 12c26 4 52 18 70 40 6 8 11 17 14 27M78 66c6 6 12 11 19 15 3-9 5-17 5-26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  star: `<svg class="scrawl" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 3v34M5 12l30 16M35 12L5 28" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  rule: `<svg class="scrawl" viewBox="0 0 300 12" fill="none" aria-hidden="true"><path d="M2 8c60-5 120-6 180-4 40 1 78 3 116 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

export function head(opts: {
  title: string;
  description: string;
  theme: Theme;
  extraCss?: string;
  lang?: string;
}): string {
  return `<!doctype html>
<html lang="${opts.lang ?? 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="vitrine">
<title>${escapeHtml(opts.title)}</title>
<meta name="description" content="${escapeHtml(opts.description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<script>document.documentElement.className += " js";</script>
<style>${baseCss(opts.theme)}${opts.extraCss ? `\n${opts.extraCss}` : ''}</style>
</head>`;
}

export function topBar(opts: {
  brand: string;
  links: Array<{ href: string; label: string }>;
  cta?: { href: string; label: string };
}): string {
  return `<header class="site">
  <div class="shell">
    <div class="glass bar">
      <a class="mark" href="#top"><span class="orb" aria-hidden="true"></span>${escapeHtml(opts.brand)}</a>
      <nav aria-label="Sections">${opts.links
        .map((l) => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`)
        .join('')}</nav>
      ${opts.cta ? `<a class="btn cta" href="${escapeHtml(opts.cta.href)}">${escapeHtml(opts.cta.label)}</a>` : ''}
    </div>
  </div>
</header>`;
}

export function siteFooter(opts: { brand: string; note?: string; right?: string }): string {
  return `<footer class="site">
  <div class="shell row">
    <span>© ${new Date().getFullYear()} ${escapeHtml(opts.brand)}${opts.note ? ` — ${escapeHtml(opts.note)}` : ''}</span>
    <span>${escapeHtml(opts.right ?? 'made with vitrine')}</span>
  </div>
</footer>`;
}

/** Scroll reveals, pointer tilt and a light parallax — all optional-motion. */
export function motion(opts: { tilt: number; parallaxSelector?: string }): string {
  return `<script>
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
  for (const el of document.querySelectorAll('.reveal')) io.observe(el);
  if (reduce) return;
  for (const el of document.querySelectorAll('[data-tilt]')) {
    el.addEventListener('pointermove', (event) => {
      const r = el.getBoundingClientRect();
      const px = (event.clientX - r.left) / r.width - 0.5;
      const py = (event.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (px * ${opts.tilt}).toFixed(2) + 'deg) rotateX(' + (-py * ${opts.tilt}).toFixed(2) + 'deg) translateZ(12px)';
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  const parallax = document.querySelector('${opts.parallaxSelector ?? '[data-parallax]'}');
  if (parallax) {
    addEventListener('scroll', () => {
      parallax.style.translate = '0 ' + Math.min(scrollY, 800) * -0.05 + 'px';
    }, { passive: true });
  }
})();
</script>`;
}

/** Parses a `lines` field into fixed-width rows, e.g. "Name | 240 | note". */
export function rowsField(
  template: TemplateModule,
  input: TemplateInput,
  key: string,
  columns: number,
): string[][] {
  return linesField(template, input, key)
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .map((cells) => Array.from({ length: columns }, (_, i) => cells[i] ?? ''))
    .filter((cells) => cells.some(Boolean));
}

/** Tone by ladder position: 0 = lightest stop, 10 = darkest. */
export function tone(ramp: Theme['ramp'], index: number) {
  const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
  const stop = stops[Math.max(0, Math.min(stops.length - 1, Math.round(index)))]!;
  return ramp[stop];
}
