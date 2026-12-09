/**
 * Colour science core: sRGB <-> OKLab/OKLCH, WCAG 2.x luminance, APCA (0.1.9),
 * gamut mapping and accessible-colour search. No dependencies, no I/O.
 */

export interface RGB {
  /** 0..1 */
  r: number;
  g: number;
  b: number;
  /** 0..1, defaults to 1 */
  a?: number;
}

export interface OKLCH {
  /** 0..1 */
  l: number;
  /** 0..~0.4 */
  c: number;
  /** degrees, 0..360 */
  h: number;
  a?: number;
}

export interface Oklab {
  l: number;
  a: number;
  b: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const round = (v: number, dp = 4) => {
  const f = 10 ** dp;
  return Math.round((v + Number.EPSILON) * f) / f;
};

export const srgbToLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

export const linearToSrgb = (c: number) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

/* ------------------------------------------------------------------ parsing */

const NAMED: Record<string, string> = {
  transparent: '#00000000',
  black: '#000000',
  white: '#ffffff',
  silver: '#c0c0c0',
  gray: '#808080',
  grey: '#808080',
  red: '#ff0000',
  maroon: '#800000',
  orange: '#ffa500',
  gold: '#ffd700',
  yellow: '#ffff00',
  olive: '#808000',
  lime: '#00ff00',
  green: '#008000',
  teal: '#008080',
  aqua: '#00ffff',
  cyan: '#00ffff',
  blue: '#0000ff',
  navy: '#000080',
  purple: '#800080',
  magenta: '#ff00ff',
  fuchsia: '#ff00ff',
  pink: '#ffc0cb',
  brown: '#a52a2a',
  rebeccapurple: '#663399',
  slateblue: '#6a5acd',
  tomato: '#ff6347',
  indigo: '#4b0082',
  violet: '#ee82ee',
  crimson: '#dc143c',
  coral: '#ff7f50',
  salmon: '#fa8072',
  khaki: '#f0e68c',
  beige: '#f5f5dc',
  ivory: '#fffff0',
  lavender: '#e6e6fa',
  turquoise: '#40e0d0',
  skyblue: '#87ceeb',
  steelblue: '#4682b4',
  charcoal: '#36454f',
};

const hexToRgb = (hex: string): RGB => {
  let h = hex.replace(/^#/, '');
  if (h.length === 3 || h.length === 4) {
    h = h
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) {
    throw new Error(`Invalid hex colour: "${hex}"`);
  }
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255;
  const out: RGB = { r: n(0), g: n(2), b: n(4) };
  if (h.length === 8) out.a = n(6);
  return out;
};

const num = (raw: string, scale = 1): number => {
  const t = raw.trim();
  if (t.endsWith('%')) return (parseFloat(t) / 100) * scale;
  if (t.endsWith('deg')) return parseFloat(t);
  return parseFloat(t) * (scale === 1 ? 1 : 1);
};

/**
 * Parses "#rgb", "#rrggbb", "#rrggbbaa", "rgb()/rgba()", "hsl()/hsla()",
 * "oklch()", or a CSS colour name into normalised sRGB.
 */
export function parseColor(input: string): RGB {
  const raw = input.trim().toLowerCase();
  if (!raw) throw new Error('Empty colour');

  if (raw.startsWith('#')) return hexToRgb(raw);
  if (NAMED[raw]) return hexToRgb(NAMED[raw]);

  const fn = raw.match(/^([a-z]+)\(([^)]+)\)$/);
  if (!fn) {
    if (/^[0-9a-f]{3,8}$/i.test(raw)) return hexToRgb(raw);
    throw new Error(`Cannot parse colour: "${input}"`);
  }
  const name = fn[1] as string;
  const body = fn[2] as string;
  const parts = body
    .replace(/\//g, ' ')
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  if (name === 'rgb' || name === 'rgba') {
    const [r, g, b, a] = parts;
    if (r === undefined || g === undefined || b === undefined) {
      throw new Error(`Invalid rgb() colour: "${input}"`);
    }
    const ch = (v: string) => (v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v) / 255);
    const out: RGB = { r: ch(r), g: ch(g), b: ch(b) };
    if (a !== undefined) out.a = num(a);
    return out;
  }

  if (name === 'hsl' || name === 'hsla') {
    const [h, s, l, a] = parts;
    if (h === undefined || s === undefined || l === undefined) {
      throw new Error(`Invalid hsl() colour: "${input}"`);
    }
    const rgb = hslToRgb(parseFloat(h), parseFloat(s) / 100, parseFloat(l) / 100);
    if (a !== undefined) rgb.a = num(a);
    return rgb;
  }

  if (name === 'oklch') {
    const [l, c, h, a] = parts;
    if (l === undefined || c === undefined || h === undefined) {
      throw new Error(`Invalid oklch() colour: "${input}"`);
    }
    const lch: OKLCH = { l: num(l), c: parseFloat(c), h: parseFloat(h) };
    const rgb = oklchToRgb(lch);
    if (a !== undefined) rgb.a = num(a);
    return rgb;
  }

  if (name === 'oklab') {
    const [l, aa, bb, al] = parts;
    if (l === undefined || aa === undefined || bb === undefined) {
      throw new Error(`Invalid oklab() colour: "${input}"`);
    }
    const rgb = oklabToRgb({ l: num(l), a: parseFloat(aa), b: parseFloat(bb) });
    if (al !== undefined) rgb.a = num(al);
    return rgb;
  }

  throw new Error(`Unsupported colour function: "${name}"`);
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const hh = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return { r: l, g: l, b: l };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return { r: hue(hh + 1 / 3), g: hue(hh), b: hue(hh - 1 / 3) };
}

/* --------------------------------------------------------------- conversions */

export function rgbToOklab(rgb: RGB): Oklab {
  const r = srgbToLinear(clamp(rgb.r, 0, 1));
  const g = srgbToLinear(clamp(rgb.g, 0, 1));
  const b = srgbToLinear(clamp(rgb.b, 0, 1));

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

export function oklabToRgb(lab: Oklab): RGB {
  const l = (lab.l + 0.3963377774 * lab.a + 0.2158037573 * lab.b) ** 3;
  const m = (lab.l - 0.1055613458 * lab.a - 0.0638541728 * lab.b) ** 3;
  const s = (lab.l - 0.0894841775 * lab.a - 1.291485548 * lab.b) ** 3;

  const lin = {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };

  return {
    r: linearToSrgb(lin.r),
    g: linearToSrgb(lin.g),
    b: linearToSrgb(lin.b),
  };
}

export function rgbToOklch(rgb: RGB): OKLCH {
  const lab = rgbToOklab(rgb);
  const c = Math.sqrt(lab.a ** 2 + lab.b ** 2);
  let h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
  if (h < 0) h += 360;
  const out: OKLCH = { l: lab.l, c, h };
  if (rgb.a !== undefined) out.a = rgb.a;
  return out;
}

export function oklchToOklab(lch: OKLCH): Oklab {
  const rad = (lch.h * Math.PI) / 180;
  return { l: lch.l, a: lch.c * Math.cos(rad), b: lch.c * Math.sin(rad) };
}

export function oklchToRgb(lch: OKLCH): RGB {
  const rgb = oklabToRgb(oklchToOklab(lch));
  const out: RGB = {
    r: clamp(rgb.r, 0, 1),
    g: clamp(rgb.g, 0, 1),
    b: clamp(rgb.b, 0, 1),
  };
  if (lch.a !== undefined) out.a = lch.a;
  return out;
}

/** True when the OKLCH colour lands inside the sRGB cube (within tolerance). */
export function inGamut(lch: OKLCH, tolerance = 0.0005): boolean {
  const rgb = oklabToRgb(oklchToOklab(lch));
  const eps = tolerance;
  return [rgb.r, rgb.g, rgb.b].every((v) => v >= -eps && v <= 1 + eps);
}

/**
 * Reduces chroma (holding lightness and hue) until the colour fits in sRGB.
 * This is the perceptual-intent mapping: hue is preserved, so palettes stay
 * recognisable instead of shifting as naive channel clipping does.
 */
export function clampToGamut(lch: OKLCH): { color: OKLCH; clipped: boolean } {
  const target: OKLCH = { l: clamp(lch.l, 0, 1), c: Math.max(0, lch.c), h: ((lch.h % 360) + 360) % 360 };
  if (lch.a !== undefined) target.a = lch.a;
  if (inGamut(target)) return { color: target, clipped: false };

  let lo = 0;
  let hi = target.c;
  for (let i = 0; i < 28; i += 1) {
    const mid = (lo + hi) / 2;
    if (inGamut({ ...target, c: mid })) lo = mid;
    else hi = mid;
  }
  return { color: { ...target, c: lo }, clipped: true };
}

/* --------------------------------------------------------------- formatting */

const hex2 = (v: number) =>
  Math.round(clamp(v, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0');

export function formatHex(rgb: RGB): string {
  const base = `#${hex2(rgb.r)}${hex2(rgb.g)}${hex2(rgb.b)}`;
  if (rgb.a !== undefined && rgb.a < 1) return `${base}${hex2(rgb.a)}`;
  return base;
}

export function formatOklch(lch: OKLCH): string {
  const l = round(lch.l * 100, 1);
  const c = round(lch.c, 4);
  const h = round(lch.h, 1);
  return `oklch(${l}% ${c} ${h})`;
}

export function formatRgbTriplet(rgb: RGB): string {
  const ch = (v: number) => Math.round(clamp(v, 0, 1) * 255);
  return `${ch(rgb.r)} ${ch(rgb.g)} ${ch(rgb.b)}`;
}

export const hex = (lch: OKLCH): string => formatHex(oklchToRgb(lch));

/* ----------------------------------------------------------------- contrast */

/** WCAG 2.x relative luminance. */
export function relativeLuminance(rgb: RGB): number {
  const r = srgbToLinear(clamp(rgb.r, 0, 1));
  const g = srgbToLinear(clamp(rgb.g, 0, 1));
  const b = srgbToLinear(clamp(rgb.b, 0, 1));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1..21. */
export function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** APCA screen luminance (simple 2.4 exponent, per APCA-W3 0.1.9). */
export function apcaY(rgb: RGB): number {
  const y =
    0.2126729 * clamp(rgb.r, 0, 1) ** 2.4 +
    0.7151522 * clamp(rgb.g, 0, 1) ** 2.4 +
    0.072175 * clamp(rgb.b, 0, 1) ** 2.4;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
}

/**
 * APCA light/dark contrast (Lc). Positive when the background is lighter than
 * the text, negative in the reverse polarity. Faint differences collapse to 0.
 */
export function apcaContrast(text: RGB, background: RGB): number {
  const txtY = apcaY(text);
  const bgY = apcaY(background);

  if (Math.abs(bgY - txtY) < 0.0005) return 0;

  let out: number;
  if (bgY > txtY) {
    const sapc = (bgY ** 0.56 - txtY ** 0.57) * 1.14;
    out = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    const sapc = (bgY ** 0.65 - txtY ** 0.62) * 1.14;
    out = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return round(out * 100, 1);
}

export interface WcagVerdict {
  ratio: number;
  normal: { aa: boolean; aaa: boolean };
  large: { aa: boolean; aaa: boolean };
  nonText: boolean;
  best: 'AAA' | 'AA' | 'AA-large' | 'fail';
}

export function wcagVerdict(ratio: number): WcagVerdict {
  const r = round(ratio, 2);
  const v = {
    normal: { aa: r >= 4.5, aaa: r >= 7 },
    large: { aa: r >= 3, aaa: r >= 4.5 },
    nonText: r >= 3,
  };
  let best: WcagVerdict['best'] = 'fail';
  if (v.normal.aaa) best = 'AAA';
  else if (v.normal.aa) best = 'AA';
  else if (v.large.aa) best = 'AA-large';
  return { ratio: r, ...v, best };
}

/**
 * APCA guidance (Lc thresholds for the standard body-text weight band).
 * Source: APCA-W3 "Simple Lookup Table".
 */
export function apcaVerdict(
  lc: number,
  fontSizePx = 16,
  bold = false,
): { level: string; ok: boolean; min: number } {
  const abs = Math.abs(lc);
  const table: Array<{ size: number; min: number; level: string }> = [
    { size: 12, min: 90, level: 'body 12px' },
    { size: 14, min: 75, level: 'body 14px' },
    { size: 16, min: 60, level: 'body 16px' },
    { size: 18, min: 45, level: 'body 18px' },
    { size: 24, min: 30, level: 'large 24px' },
    { size: 48, min: 15, level: 'display 48px' },
  ];
  let row = table[2]!;
  for (const candidate of table) {
    if (fontSizePx >= candidate.size) row = candidate;
  }
  return {
    level: `Lc${row.min} ${row.level}${bold ? ' bold' : ''}`,
    ok: abs >= row.min,
    min: row.min,
  };
}

/* ---------------------------------------------------------------- utilities */

export function mixInOklab(a: RGB, b: RGB, t: number): RGB {
  const la = rgbToOklab(a);
  const lb = rgbToOklab(b);
  const k = clamp(t, 0, 1);
  return oklabToRgb({
    l: la.l + (lb.l - la.l) * k,
    a: la.a + (lb.a - la.a) * k,
    b: la.b + (lb.b - la.b) * k,
  });
}

/** OKLab Euclidean distance scaled to a familiar 0..~100 range. */
export function deltaE(a: RGB, b: RGB): number {
  const x = rgbToOklab(a);
  const y = rgbToOklab(b);
  return round(
    Math.sqrt((x.l - y.l) ** 2 + (x.a - y.a) ** 2 + (x.b - y.b) ** 2) * 100,
    2,
  );
}

export const polarities = ['auto', 'light-on-dark', 'dark-on-light'] as const;
export type Polarity = (typeof polarities)[number];

/**
 * Nudges `foreground` lightness (holding hue, then chroma) until it reaches
 * `target` WCAG ratio against `background`. Searches away from the background
 * so the direction is always "increase separation".
 */
export function nearestAccessible(
  foreground: RGB,
  background: RGB,
  target = 4.5,
): { color: RGB; lch: OKLCH; ratio: number; deltaE: number; direction: 'darker' | 'lighter' | 'none' } {
  const fg = rgbToOklch(foreground);
  const startRatio = contrastRatio(foreground, background);
  if (startRatio >= target) {
    return { color: foreground, lch: fg, ratio: round(startRatio, 2), deltaE: 0, direction: 'none' };
  }

  const at = (l: number): OKLCH => clampToGamut({ l, c: fg.c, h: fg.h }).color;
  const STEP = 0.002;

  // Walk outward from the current lightness in both directions and take the
  // first colour that clears the target: the smallest visible change wins.
  for (let k = 1; k <= 500; k += 1) {
    for (const direction of ['darker', 'lighter'] as const) {
      const l = direction === 'darker' ? fg.l - k * STEP : fg.l + k * STEP;
      if (l < 0 || l > 1) continue;
      const candidate = at(l);
      const rgb = oklchToRgb(candidate);
      const ratio = contrastRatio(rgb, background);
      if (ratio >= target) {
        return {
          color: rgb,
          lch: candidate,
          ratio: round(ratio, 2),
          deltaE: deltaE(foreground, rgb),
          direction,
        };
      }
    }
  }

  // Nothing on this hue reaches the target; hand back whichever extreme gets closest.
  const extremes = [at(0), at(1)].map((lch) => {
    const rgb = oklchToRgb(lch);
    return { lch, rgb, ratio: contrastRatio(rgb, background) };
  });
  const winner = extremes[0]!.ratio >= extremes[1]!.ratio ? extremes[0]! : extremes[1]!;
  return {
    color: winner.rgb,
    lch: winner.lch,
    ratio: round(winner.ratio, 2),
    deltaE: deltaE(foreground, winner.rgb),
    direction: winner.lch.l < fg.l ? 'darker' : 'lighter',
  };
}
