/**
 * Modular typographic and spacing scales, with fluid (clamp) output.
 */

import { round } from './color.js';

export const TYPE_RATIOS = {
  'minor-second': 1.067,
  'major-second': 1.125,
  'minor-third': 1.2,
  'major-third': 1.25,
  'perfect-fourth': 1.333,
  'augmented-fourth': 1.414,
  'perfect-fifth': 1.5,
  'golden-ratio': 1.618,
} as const;

export type TypeRatioName = keyof typeof TYPE_RATIOS;

export const SPACING_RATIOS = {
  'linear': 1,
  'minor-third': 1.2,
  'major-third': 1.25,
  'perfect-fourth': 1.333,
  'perfect-fifth': 1.5,
  'golden-ratio': 1.618,
} as const;

export type SpacingRatioName = keyof typeof SPACING_RATIOS;

const px = (v: number) => round(v, 2);
const rem = (v: number) => round(v / 16, 4);

export interface TypeStep {
  /** Scale step relative to the base size (0 = base). */
  step: number;
  /** Semantic name derived from the step. */
  token: string;
  /** Role suggestion inferred from size. */
  role: string;
  px: number;
  rem: number;
  lineHeight: number;
  letterSpacing: string;
  /** Fluid sizing when enabled. */
  fluid?: string;
  css: string;
}

export interface TypeScaleOptions {
  baseSize?: number;
  ratio?: TypeRatioName | number;
  /** Number of steps below the base (0 = none). */
  below?: number;
  /** Number of steps above the base. */
  above?: number;
  fluid?: boolean;
  minViewport?: number;
  maxViewport?: number;
  /** How small a fluid step starts at the small viewport (0.7 = 70%). */
  fluidFloor?: number;
  /** Prefix for the emitted custom properties. */
  prefix?: string;
}

export interface TypeScale {
  baseSize: number;
  ratio: number;
  ratioName: TypeRatioName | 'custom';
  steps: TypeStep[];
  css: string;
  minViewport: number;
  maxViewport: number;
}

const NAMES_BELOW = ['xs', 'sm'] as const;
const NAMES_ABOVE = ['lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl'] as const;

function tokenName(step: number): string {
  if (step === 0) return 'base';
  if (step < 0) return NAMES_BELOW[NAMES_BELOW.length + step] ?? `xs${Math.abs(step)}`;
  return NAMES_ABOVE[step - 1] ?? `xl${step}`;
}

function roleFor(size: number): string {
  if (size >= 40) return 'display';
  if (size >= 28) return 'heading';
  if (size >= 20) return 'subheading';
  if (size >= 17) return 'body-large';
  if (size >= 14.5) return 'body';
  if (size >= 12.5) return 'caption';
  return 'legal';
}

function lineHeightFor(size: number): number {
  const table: Array<[number, number]> = [
    [12, 1.6],
    [14, 1.6],
    [16, 1.55],
    [18, 1.5],
    [20, 1.45],
    [24, 1.35],
    [30, 1.28],
    [36, 1.2],
    [48, 1.15],
    [64, 1.1],
    [999, 1.05],
  ];
  for (const [limit, lh] of table) if (size <= limit) return round(lh, 3);
  return 1.05;
}

function trackingFor(size: number): string {
  if (size >= 64) return '-0.024em';
  if (size >= 48) return '-0.02em';
  if (size >= 36) return '-0.016em';
  if (size >= 28) return '-0.012em';
  if (size >= 22) return '-0.008em';
  if (size >= 18) return '-0.004em';
  if (size >= 15) return '0';
  return '0.008em';
}

function fluidClamp(minPx: number, maxPx: number, minVw: number, maxVw: number): string {
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const intercept = minPx - slope * minVw;
  const slopeVw = round(slope * 100, 4);
  const interceptRem = round(intercept / 16, 4);
  const minRem = round(minPx / 16, 4);
  const maxRem = round(maxPx / 16, 4);
  return `clamp(${minRem}rem, ${interceptRem}rem + ${slopeVw}vw, ${maxRem}rem)`;
}

export function buildTypeScale(options: TypeScaleOptions = {}): TypeScale {
  const baseSize = options.baseSize ?? 16;
  const ratioName = options.ratio ?? 'major-third';
  const ratio = typeof ratioName === 'number' ? ratioName : TYPE_RATIOS[ratioName];
  const below = Math.max(0, options.below ?? 2);
  const above = Math.max(0, options.above ?? 5);
  const fluid = options.fluid ?? true;
  const minViewport = options.minViewport ?? 360;
  const maxViewport = options.maxViewport ?? 1280;
  const floor = options.fluidFloor ?? 0.8;
  const prefix = options.prefix ?? 'font-size';

  const steps: TypeStep[] = [];
  for (let step = -below; step <= above; step += 1) {
    const sizePx = px(baseSize * ratio ** step);
    const token = tokenName(step);
    const fluidValue = fluid ? fluidClamp(sizePx * floor, sizePx, minViewport, maxViewport) : undefined;
    const step_: TypeStep = {
      step,
      token,
      role: roleFor(sizePx),
      px: sizePx,
      rem: rem(sizePx),
      lineHeight: lineHeightFor(sizePx),
      letterSpacing: trackingFor(sizePx),
      css: `--${prefix}-${token}`,
    };
    if (fluidValue) {
      step_.fluid = fluidValue;
      step_.css = `--${prefix}-${token}: ${fluidValue};`;
    } else {
      step_.css = `--${prefix}-${token}: ${rem(sizePx)}rem;`;
    }
    steps.push(step_);
  }

  const css = [
    ':root {',
    ...steps.map((s) => `  ${s.css}`),
    ...steps.map((s) => `  --line-height-${s.token}: ${s.lineHeight};`),
    ...steps.map((s) => `  --tracking-${s.token}: ${s.letterSpacing};`),
    '}',
  ].join('\n');

  return {
    baseSize,
    ratio: round(ratio, 4),
    ratioName: typeof ratioName === 'string' ? ratioName : 'custom',
    steps,
    css,
    minViewport,
    maxViewport,
  };
}

/* ------------------------------------------------------------------ spacing */

export interface SpaceStep {
  step: number;
  token: string;
  px: number;
  rem: number;
  css: string;
}

export interface SpacingScaleOptions {
  /** Base spacing unit in px. */
  base?: number;
  ratio?: SpacingRatioName | number;
  steps?: number;
  /** Snap every value to a multiple of this many px (0 disables). */
  snap?: number;
  prefix?: string;
}

export interface SpacingScale {
  base: number;
  ratio: number;
  ratioName: SpacingRatioName | 'custom';
  snap: number;
  steps: SpaceStep[];
  css: string;
}

export function buildSpacingScale(options: SpacingScaleOptions = {}): SpacingScale {
  const base = options.base ?? 4;
  const ratioName = options.ratio ?? 'perfect-fourth';
  const ratio = typeof ratioName === 'number' ? ratioName : SPACING_RATIOS[ratioName];
  const count = Math.max(1, options.steps ?? 10);
  const snap = options.snap ?? 0;
  const prefix = options.prefix ?? 'space';

  const raw: number[] = [0];
  for (let i = 0; i < count; i += 1) raw.push(base * ratio ** i);

  let values = raw;
  if (snap > 0) {
    values = raw.map((v, i) => (i === 0 ? 0 : Math.max(snap, Math.round(v / snap) * snap)));
  }
  // Guard against snapping collapsing two steps into one.
  for (let i = 1; i < values.length; i += 1) {
    const prev = values[i - 1] as number;
    if ((values[i] as number) <= prev && i > 1) values[i] = round(prev + (snap > 0 ? snap : 1), 2);
  }

  const steps: SpaceStep[] = values.map((v, i) => ({
    step: i,
    token: String(i),
    px: px(v),
    rem: rem(v),
    css: `--${prefix}-${i}: ${rem(v)}rem;`,
  }));

  const css = [':root {', ...steps.map((s) => `  ${s.css}`), '}'].join('\n');

  return {
    base,
    ratio: round(ratio, 4),
    ratioName: typeof ratioName === 'string' ? ratioName : 'custom',
    snap,
    steps,
    css,
  };
}
