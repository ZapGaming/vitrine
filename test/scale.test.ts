import { describe, expect, it } from 'vitest';
import { buildSpacingScale, buildTypeScale, TYPE_RATIOS } from '../src/scale.js';

describe('buildTypeScale', () => {
  it('applies the modular ratio from the base size', () => {
    const scale = buildTypeScale({ baseSize: 16, ratio: 'major-third', below: 0, above: 3, fluid: false });
    const sizes = scale.steps.map((s) => s.px);
    expect(sizes[0]).toBeCloseTo(16, 2);
    expect(sizes[1]).toBeCloseTo(20, 2);
    expect(sizes[2]).toBeCloseTo(25, 2);
    expect(sizes[3]).toBeCloseTo(31.25, 2);
  });

  it('accepts a numeric ratio', () => {
    const scale = buildTypeScale({ baseSize: 10, ratio: 2, below: 0, above: 2, fluid: false });
    expect(scale.steps.map((s) => s.px)).toEqual([10, 20, 40]);
    expect(scale.ratioName).toBe('custom');
  });

  it('names steps around the base', () => {
    const scale = buildTypeScale({ baseSize: 16, below: 2, above: 4, fluid: false });
    expect(scale.steps.map((s) => s.token)).toEqual(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl']);
  });

  it('tightens line-height and tracking as size grows', () => {
    const scale = buildTypeScale({ baseSize: 16, ratio: 'perfect-fourth', below: 1, above: 4, fluid: false });
    const first = scale.steps[0]!;
    const last = scale.steps[scale.steps.length - 1]!;
    expect(last.lineHeight).toBeLessThan(first.lineHeight);
    expect(parseFloat(last.letterSpacing)).toBeLessThanOrEqual(0);
    expect(parseFloat(first.letterSpacing)).toBeGreaterThan(0);
  });

  it('emits a valid fluid clamp() when enabled', () => {
    const scale = buildTypeScale({ baseSize: 16, fluid: true, minViewport: 360, maxViewport: 1280 });
    for (const step of scale.steps) {
      expect(step.fluid).toMatch(/^clamp\([\d.]+rem, -?[\d.]+rem \+ [\d.]+vw, [\d.]+rem\)$/);
    }
    const base = scale.steps.find((s) => s.step === 0)!;
    const bounds = base.fluid!.match(/clamp\(([\d.]+)rem,[^,]+,\s*([\d.]+)rem\)/)!;
    expect(parseFloat(bounds[1]!)).toBeCloseTo(0.8, 1);
    expect(parseFloat(bounds[2]!)).toBeCloseTo(1, 1);
  });

  it('never emits a clamp whose floor exceeds its ceiling', () => {
    for (const ratio of Object.keys(TYPE_RATIOS) as Array<keyof typeof TYPE_RATIOS>) {
      for (const step of buildTypeScale({ ratio, fluid: true }).steps) {
        const [, lo, hi] = step.fluid!.match(/clamp\(([\d.]+)rem,.*?([\d.]+)rem\)$/)!;
        expect(parseFloat(lo!)).toBeLessThanOrEqual(parseFloat(hi!));
      }
    }
  });

  it('writes CSS custom properties for size, leading and tracking', () => {
    const scale = buildTypeScale({ baseSize: 16, fluid: false, below: 0, above: 1 });
    expect(scale.css).toContain('--font-size-base: 1rem;');
    expect(scale.css).toContain('--line-height-base:');
    expect(scale.css).toContain('--tracking-base:');
    expect(scale.css.startsWith(':root {')).toBe(true);
  });
});

describe('buildSpacingScale', () => {
  it('grows geometrically before snapping', () => {
    const scale = buildSpacingScale({ base: 4, ratio: 1.5, steps: 4, snap: 0 });
    expect(scale.steps.map((s) => s.px)).toEqual([0, 4, 6, 9, 13.5]);
  });

  it('snaps every value to the pixel grid', () => {
    const scale = buildSpacingScale({ base: 4, ratio: 1.25, steps: 8, snap: 4 });
    for (const step of scale.steps.slice(1)) {
      expect(step.px % 4, String(step.px)).toBe(0);
    }
  });

  it('keeps the ladder strictly increasing', () => {
    const scale = buildSpacingScale({ base: 2, ratio: 1.067, steps: 12, snap: 4 });
    for (let i = 1; i < scale.steps.length; i += 1) {
      expect(scale.steps[i]!.px).toBeGreaterThan(scale.steps[i - 1]!.px);
    }
  });

  it('emits rem-based custom properties', () => {
    const scale = buildSpacingScale({ base: 4, steps: 3 });
    expect(scale.steps[0]!.css).toBe('--space-0: 0rem;');
    expect(scale.steps[1]!.css).toBe('--space-1: 0.25rem;');
    expect(scale.css).toContain('--space-3:');
  });
});
