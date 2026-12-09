/**
 * Tonal ramps and semantic themes built in OKLCH, with contrast enforcement.
 */

import {
  type OKLCH,
  type RGB,
  apcaContrast,
  clampToGamut,
  contrastRatio,
  formatHex,
  formatOklch,
  hex,
  nearestAccessible,
  parseColor,
  rgbToOklch,
  oklchToRgb,
  round,
  wcagVerdict,
} from './color.js';

export const TONE_STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type ToneStop = (typeof TONE_STOPS)[number];

const LIGHTNESS: Record<ToneStop, number> = {
  50: 0.9715,
  100: 0.9445,
  200: 0.8855,
  300: 0.8125,
  400: 0.7265,
  500: 0.6385,
  600: 0.5545,
  700: 0.4745,
  800: 0.3975,
  900: 0.3245,
  950: 0.2465,
};

const CHROMA_SHAPE: Record<ToneStop, number> = {
  50: 0.16,
  100: 0.27,
  200: 0.45,
  300: 0.67,
  400: 0.86,
  500: 1,
  600: 0.97,
  700: 0.88,
  800: 0.76,
  900: 0.63,
  950: 0.5,
};

export interface RampTone {
  stop: ToneStop;
  hex: string;
  oklch: string;
  lch: OKLCH;
  rgb: RGB;
  /** WCAG contrast against white */
  onWhite: number;
  /** WCAG contrast against black */
  onBlack: number;
}

export type Ramp = Record<ToneStop, RampTone>;

export interface RampOptions {
  /** Seed chroma override. Defaults to the seed's own chroma. */
  chroma?: number;
  /** Degrees added to the seed hue (harmony offsets). */
  hueShift?: number;
  /** Optional hue drift per 0.1 lightness step; negative warms shadows. */
  hueDrift?: number;
}

export function buildRamp(seedHex: string, options: RampOptions = {}): Ramp {
  const seed = rgbToOklch(parseColor(seedHex));
  const baseChroma = options.chroma ?? Math.max(seed.c, 0.012);
  const hue = seed.h + (options.hueShift ?? 0);
  const drift = options.hueDrift ?? 0;

  const ramp = {} as Ramp;
  for (const stop of TONE_STOPS) {
    const l = LIGHTNESS[stop];
    const lch: OKLCH = {
      l,
      c: Math.max(0, baseChroma * CHROMA_SHAPE[stop]),
      h: ((hue + drift * (0.62 - l) * 10) % 360 + 360) % 360,
    };
    const mapped = clampToGamut(lch).color;
    const rgb = oklchToRgb(mapped);
    ramp[stop] = {
      stop,
      hex: formatHex(rgb),
      oklch: formatOklch(mapped),
      lch: mapped,
      rgb,
      onWhite: round(contrastRatio(rgb, { r: 1, g: 1, b: 1 }), 2),
      onBlack: round(contrastRatio(rgb, { r: 0, g: 0, b: 0 }), 2),
    };
  }
  return ramp;
}

/* --------------------------------------------------------------- semantics */

export const SCHEMES = [
  'monochrome',
  'analogous',
  'complementary',
  'split-complementary',
  'triadic',
  'tetradic',
] as const;
export type Scheme = (typeof SCHEMES)[number];

export const HARMONY: Record<Scheme, number[]> = {
  monochrome: [0],
  analogous: [-30, 0, 30],
  complementary: [0, 180],
  'split-complementary': [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
};

export interface PaletteInput {
  /** Brand seed colour. */
  seed: string;
  /** Neutral seed colour; defaults to a low-chroma version of the brand hue. */
  neutralSeed?: string;
  scheme?: Scheme;
  /** Extra named seeds, e.g. { success: "#16a34a" }. */
  extraSeeds?: Record<string, string>;
  mode?: 'light' | 'dark';
  /** Minimum contrast for text-on-background roles. */
  enforce?: 'none' | 'AA' | 'AAA';
  /** Chroma multiplier applied to every ramp (0 = greyscale). */
  saturation?: number;
}

export interface SemanticToken {
  role: string;
  /** CSS custom property name, e.g. --color-fg-default */
  name: string;
  hex: string;
  oklch: string;
  /** The ramp + tone this role resolved to, when it came from a ramp. */
  source?: string;
}

export interface PaletteResult {
  ramps: Record<string, Ramp>;
  scheme: Scheme;
  mode: 'light' | 'dark';
  semantic: SemanticToken[];
  audit: AuditRow[];
  warnings: string[];
}

export interface AuditRow {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  apca: number;
  best: 'AAA' | 'AA' | 'AA-large' | 'fail';
  target: string;
  pass: boolean;
  note?: string;
}

const AA = 4.5;
const AAA = 7;

function pickTone(
  ramp: Ramp,
  from: ToneStop,
  background: RGB,
  target: number,
  direction: 'darker' | 'lighter',
): ToneStop {
  if (contrastRatio(ramp[from].rgb, background) >= target) return from;
  const order = TONE_STOPS.slice();
  const startIndex = order.indexOf(from);
  const walk =
    direction === 'darker'
      ? order.slice(startIndex + 1)
      : order.slice(0, startIndex).reverse();
  for (const stop of walk) {
    if (contrastRatio(ramp[stop].rgb, background) >= target) return stop;
  }
  return direction === 'darker' ? 950 : 50;
}

export function buildPalette(input: PaletteInput): PaletteResult {
  const scheme = input.scheme ?? 'analogous';
  const mode = input.mode ?? 'light';
  const enforce = input.enforce ?? 'AA';
  const target = enforce === 'AAA' ? AAA : enforce === 'AA' ? AA : 0;
  const saturation = input.saturation ?? 1;
  const warnings: string[] = [];

  const seedLch = rgbToOklch(parseColor(input.seed));
  const brandChroma = Math.max(seedLch.c * saturation, 0.004);

  const offsets = HARMONY[scheme];
  const ramps: Record<string, Ramp> = {};

  // `brand` is always the seed hue, whatever order the harmony rule lists its
  // offsets in; the remaining offsets become accents.
  ramps.brand = buildRamp(input.seed, { chroma: brandChroma, hueDrift: 0.6 });
  const accentNames = ['accent', 'accent-2', 'accent-3'];
  offsets
    .filter((offset) => offset !== 0)
    .forEach((offset, i) => {
      const name = accentNames[i] ?? `hue-${i}`;
      ramps[name] = buildRamp(input.seed, { chroma: brandChroma, hueShift: offset, hueDrift: 0.6 });
    });

  // Neatrals carry the brand hue at very low chroma, so greys sit next to the
  // brand instead of drifting warm the way a desaturated grey would.
  const neutralChroma = Math.max(0.004, Math.min(brandChroma * 0.12, 0.02) * saturation);
  const neutralSeed =
    input.neutralSeed ??
    formatHex(oklchToRgb({ l: seedLch.l, c: Math.max(neutralChroma, 0.008), h: seedLch.h }));
  ramps.neutral = buildRamp(neutralSeed, { chroma: neutralChroma });

  for (const [name, value] of Object.entries(input.extraSeeds ?? {})) {
    const lch = rgbToOklch(parseColor(value));
    ramps[name] = buildRamp(value, { chroma: Math.max(lch.c * saturation, 0.004), hueDrift: 0.3 });
  }

  const brand = ramps.brand!;
  const neutral = ramps.neutral!;

  const bgTone: ToneStop = mode === 'light' ? 50 : 950;
  const bg = neutral[bgTone].rgb;
  const surfaceTone: ToneStop = mode === 'light' ? 100 : 900;

  const toneFor = (
    ramp: Ramp,
    preferred: ToneStop,
    dir: 'darker' | 'lighter',
    minRatio = target,
  ): ToneStop => {
    if (enforce === 'none' || minRatio === 0) return preferred;
    const hit = pickTone(ramp, preferred, bg, minRatio, dir);
    if (contrastRatio(ramp[hit].rgb, bg) < minRatio) {
      warnings.push(
        `${ramp[preferred].hex} cannot reach ${minRatio}:1 against ${formatHex(bg)} without leaving the ramp`,
      );
    }
    return hit;
  };

  const dir: 'darker' | 'lighter' = mode === 'light' ? 'darker' : 'lighter';
  const textTone = toneFor(neutral, mode === 'light' ? 900 : 50, dir);
  const mutedTone = toneFor(neutral, mode === 'light' ? 600 : 400, dir);
  const subtleTone = toneFor(neutral, mode === 'light' ? 500 : 500, dir, 3);
  const borderStrongTone = toneFor(
    neutral,
    mode === 'light' ? 400 : 600,
    dir,
    3,
  );

  const semanticRoles: SemanticToken[] = [];

  const pushRaw = (role: string, name: string, value: string) => {
    const rgb = parseColor(value);
    semanticRoles.push({ role, name, hex: formatHex(rgb), oklch: formatOklch(rgbToOklch(rgb)), source: 'literal' });
  };

  const push = (
    role: string,
    name: string,
    rampName: string,
    stop: ToneStop,
    source = `${rampName}-${stop}`,
  ) => {
    const tone = ramps[rampName]![stop];
    semanticRoles.push({
      role,
      name,
      hex: tone.hex,
      oklch: tone.oklch,
      source,
    });
  };

  push('bg', '--color-bg', 'neutral', bgTone);
  push('bg-subtle', '--color-bg-subtle', 'neutral', mode === 'light' ? 100 : 900);
  if (mode === 'light') pushRaw('surface', '--color-surface', '#ffffff');
  else push('surface', '--color-surface', 'neutral', 900);
  push('border', '--color-border', 'neutral', mode === 'light' ? 200 : 700);
  push('border-strong', '--color-border-strong', 'neutral', borderStrongTone);
  push('text', '--color-text', 'neutral', textTone);
  push('text-muted', '--color-text-muted', 'neutral', mutedTone);
  push('text-subtle', '--color-text-subtle', 'neutral', subtleTone);
  const onPrimaryTarget = enforce === 'AAA' ? AAA : enforce === 'AA' ? AA : 4.5;
  const whiteRGB = { r: 1, g: 1, b: 1 };
  const deepNeutral = neutral[mode === 'light' ? 950 : 50].rgb;
  const usableOn = (rgb: RGB) => Math.max(contrastRatio(whiteRGB, rgb), contrastRatio(deepNeutral, rgb));

  // A mid-lightness primary can land in the "contrast valley" where neither
  // white nor black reaches 4.5:1. Step the button colour until one polarity
  // works, rather than shipping an unreachable pair.
  let primaryTone: ToneStop = mode === 'light' ? 600 : 400;
  const walkTones: ToneStop[] = mode === 'light' ? [700, 800, 900, 950] : [300, 200, 100, 50];
  if (enforce !== 'none' && usableOn(ramps.brand![primaryTone].rgb) < onPrimaryTarget) {
    for (const tone of walkTones) {
      if (usableOn(ramps.brand![tone].rgb) >= onPrimaryTarget) {
        primaryTone = tone;
        break;
      }
    }
  }
  const hoverTone: ToneStop =
    mode === 'light'
      ? (TONE_STOPS[TONE_STOPS.indexOf(primaryTone) + 1] ?? 950)
      : (TONE_STOPS[TONE_STOPS.indexOf(primaryTone) - 1] ?? 50);

  push('primary', '--color-primary', 'brand', primaryTone);
  push('primary-hover', '--color-primary-hover', 'brand', hoverTone);

  for (const [name, ramp] of Object.entries(ramps)) {
    if (name === 'brand' || name === 'neutral') continue;
    push(name, `--color-${name}`, name, mode === 'light' ? 600 : 400);
  }

  const primaryRGB = ramps.brand![primaryTone].rgb;
  // Start from whichever of white / the darkest neutral already wins, then walk
  // only as far as the target needs.
  const startOn =
    contrastRatio(whiteRGB, primaryRGB) >= contrastRatio(deepNeutral, primaryRGB) ? whiteRGB : deepNeutral;
  const onPrimary = nearestAccessible(startOn, primaryRGB, onPrimaryTarget);
  semanticRoles.push({
    role: 'on-primary',
    name: '--color-on-primary',
    hex: formatHex(onPrimary.color),
    oklch: formatOklch(onPrimary.lch),
    source: onPrimary.direction === 'none' ? `brand-${mode === 'light' ? 600 : 400}` : 'contrast-adjusted',
  });

  const semanticMap = Object.fromEntries(semanticRoles.map((t) => [t.role, t]));

  const audit: AuditRow[] = [];
  const auditPair = (label: string, fgRole: string, bgRole: string, minRatio: number) => {
    const fg = semanticMap[fgRole];
    const bgr = semanticMap[bgRole];
    if (!fg || !bgr) return;
    const fgRGB = parseColor(fg.hex);
    const bgRGB = parseColor(bgr.hex);
    const ratio = round(contrastRatio(fgRGB, bgRGB), 2);
    const verdict = wcagVerdict(ratio);
    audit.push({
      pair: label,
      foreground: fg.hex,
      background: bgr.hex,
      ratio,
      apca: apcaContrast(fgRGB, bgRGB),
      best: verdict.best,
      target: `${minRatio}:1`,
      pass: ratio >= minRatio,
    });
  };

  const minText = enforce === 'AAA' ? AAA : AA;
  auditPair('text on bg', 'text', 'bg', minText);
  auditPair('muted text on bg', 'text-muted', 'bg', minText);
  auditPair('subtle text on bg (tertiary)', 'text-subtle', 'bg', 3);
  auditPair('text on surface', 'text', 'surface', minText);
  auditPair('primary on bg', 'primary', 'bg', 3);
  auditPair('on-primary on primary', 'on-primary', 'primary', 4.5);
  auditPair('border on bg', 'border-strong', 'bg', 3);

  for (const row of audit) {
    if (!row.pass) {
      row.note =
        row.pair.startsWith('border') || row.pair === 'primary on bg'
          ? 'Non-text contrast needs 3:1; consider a darker border tone.'
          : 'Text contrast below target; darken/lighten the role or raise `enforce`.';
    }
  }

  return { ramps, scheme, mode, semantic: semanticRoles, audit, warnings };
}

export function rampVars(ramp: Ramp, prefix: string): Array<{ name: string; value: string }> {
  return TONE_STOPS.map((stop) => ({ name: `--${prefix}-${stop}`, value: ramp[stop].hex }));
}

export function rampSummary(ramp: Ramp): string {
  return TONE_STOPS.map((s) => `${s}:${ramp[s].hex}`).join(' ');
}

export function describeSeed(seed: string): { hex: string; oklch: string; lch: OKLCH } {
  const rgb = parseColor(seed);
  const lch = rgbToOklch(rgb);
  return { hex: formatHex(rgb), oklch: formatOklch(lch), lch };
}

export { hex };
