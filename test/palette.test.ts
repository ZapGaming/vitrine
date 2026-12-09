import { describe, expect, it } from 'vitest';
import { buildPalette, buildRamp, TONE_STOPS } from '../src/palette.js';
import { contrastRatio, inGamut, parseColor, rgbToOklch } from '../src/color.js';

describe('buildRamp', () => {
  it('produces all eleven stops', () => {
    const ramp = buildRamp('#2563eb');
    expect(Object.keys(ramp)).toHaveLength(11);
    for (const stop of TONE_STOPS) expect(ramp[stop]).toBeDefined();
  });

  it('darkens monotonically from 50 to 950', () => {
    const ramp = buildRamp('#2563eb');
    for (let i = 1; i < TONE_STOPS.length; i += 1) {
      const prev = rgbToOklch(parseColor(ramp[TONE_STOPS[i - 1] as number].hex)).l;
      const next = rgbToOklch(parseColor(ramp[TONE_STOPS[i] as number].hex)).l;
      expect(next).toBeLessThan(prev);
    }
  });

  it('keeps every tone inside sRGB', () => {
    for (const seed of ['#ff0000', '#00ff00', '#0000ff', '#ffd400', '#7c3aed']) {
      const ramp = buildRamp(seed);
      for (const stop of TONE_STOPS) {
        expect(inGamut(ramp[stop].lch, 0.01), `${seed} @ ${stop}`).toBe(true);
      }
    }
  });

  it('produces 255,255,255-adjacent extremes for low-chroma seeds', () => {
    const ramp = buildRamp('#808080');
    expect(rgbToOklch(parseColor(ramp[50].hex)).l).toBeGreaterThan(0.95);
    expect(rgbToOklch(parseColor(ramp[950].hex)).l).toBeLessThan(0.3);
  });

  it('reports contrast against white and black per tone', () => {
    const ramp = buildRamp('#2563eb');
    expect(ramp[50].onWhite).toBeLessThan(1.5);
    expect(ramp[950].onWhite).toBeGreaterThan(12);
    expect(ramp[600].onWhite).toBeGreaterThanOrEqual(3);
  });

  it('respects explicit chroma and hue shift', () => {
    const grey = buildRamp('#2563eb', { chroma: 0 });
    expect(rgbToOklch(parseColor(grey[500].hex)).c).toBeLessThan(0.01);

    const shifted = buildRamp('#2563eb', { chroma: 0.12, hueShift: 180 });
    expect(rgbToOklch(parseColor(shifted[500].hex)).c).toBeGreaterThan(0.02);
  });
});

describe('buildPalette', () => {
  it('creates one ramp per harmony hue plus neutrals', () => {
    const tri = buildPalette({ seed: '#2563eb', scheme: 'triadic' });
    expect(Object.keys(tri.ramps).sort()).toEqual(['accent', 'accent-2', 'brand', 'neutral']);

    const mono = buildPalette({ seed: '#2563eb', scheme: 'monochrome' });
    expect(Object.keys(mono.ramps).sort()).toEqual(['brand', 'neutral']);
  });

  it('resolves every documented semantic role', () => {
    const palette = buildPalette({ seed: '#2563eb' });
    const roles = palette.semantic.map((t) => t.role);
    for (const role of [
      'bg',
      'surface',
      'border',
      'text',
      'text-muted',
      'primary',
      'primary-hover',
      'on-primary',
    ]) {
      expect(roles, role).toContain(role);
    }
    for (const token of palette.semantic) {
      expect(token.name.startsWith('--color-')).toBe(true);
      expect(token.hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('enforces AA on primary text roles by default', () => {
    const palette = buildPalette({ seed: '#8b5cf6' });
    const bg = palette.semantic.find((t) => t.role === 'bg')!.hex;
    for (const role of ['text', 'text-muted']) {
      const token = palette.semantic.find((t) => t.role === role)!;
      const ratio = contrastRatio(parseColor(token.hex), parseColor(bg));
      expect(ratio, role).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps tertiary text at the 3:1 non-text/large minimum', () => {
    const palette = buildPalette({ seed: '#8b5cf6' });
    const bg = palette.semantic.find((t) => t.role === 'bg')!.hex;
    const subtle = palette.semantic.find((t) => t.role === 'text-subtle')!;
    expect(contrastRatio(parseColor(subtle.hex), parseColor(bg))).toBeGreaterThanOrEqual(3);
  });

  it('reports every audited pair as passing for reasonable seeds', () => {
    for (const seed of ['#2563eb', '#7c3aed', '#0f766e', '#b45309']) {
      const palette = buildPalette({ seed });
      const failing = palette.audit.filter((a) => !a.pass);
      expect(failing.map((f) => f.pair), seed).toEqual([]);
    }
  });

  it('enforces AAA when asked', () => {
    const palette = buildPalette({ seed: '#2563eb', enforce: 'AAA' });
    const bg = palette.semantic.find((t) => t.role === 'bg')!.hex;
    const text = palette.semantic.find((t) => t.role === 'text')!;
    expect(contrastRatio(parseColor(text.hex), parseColor(bg))).toBeGreaterThanOrEqual(7);
  });

  it('flips polarity for dark mode', () => {
    const light = buildPalette({ seed: '#2563eb', mode: 'light' });
    const dark = buildPalette({ seed: '#2563eb', mode: 'dark' });
    const bgL = rgbToOklch(parseColor(light.semantic.find((t) => t.role === 'bg')!.hex)).l;
    const bgD = rgbToOklch(parseColor(dark.semantic.find((t) => t.role === 'bg')!.hex)).l;
    expect(bgL).toBeGreaterThan(0.9);
    expect(bgD).toBeLessThan(0.35);

    const textD = rgbToOklch(parseColor(dark.semantic.find((t) => t.role === 'text')!.hex)).l;
    expect(textD).toBeGreaterThan(0.8);
  });

  it('always gives on-primary enough contrast to sit on the primary button', () => {
    for (const seed of ['#2563eb', '#f59e0b', '#10b981', '#ec4899', '#111827']) {
      const palette = buildPalette({ seed });
      const primary = palette.semantic.find((t) => t.role === 'primary')!.hex;
      const onPrimary = palette.semantic.find((t) => t.role === 'on-primary')!.hex;
      expect(contrastRatio(parseColor(onPrimary), parseColor(primary)), seed).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('goes greyscale when saturation is zero', () => {
    const palette = buildPalette({ seed: '#2563eb', saturation: 0 });
    for (const ramp of Object.values(palette.ramps)) {
      for (const stop of TONE_STOPS) {
        expect(rgbToOklch(parseColor(ramp[stop].hex)).c).toBeLessThan(0.02);
      }
    }
  });

  it('adds named extra ramps', () => {
    const palette = buildPalette({
      seed: '#2563eb',
      extraSeeds: { success: '#16a34a', danger: '#dc2626' },
    });
    expect(palette.ramps.success).toBeDefined();
    expect(palette.ramps.danger).toBeDefined();
    expect(palette.semantic.find((t) => t.role === 'success')?.name).toBe('--color-success');
  });

  it('audits its own output', () => {
    const palette = buildPalette({ seed: '#2563eb' });
    expect(palette.audit.length).toBeGreaterThanOrEqual(6);
    for (const row of palette.audit) {
      expect(row.ratio).toBeGreaterThan(1);
      expect(typeof row.apca).toBe('number');
    }
    const textPair = palette.audit.find((r) => r.pair === 'text on bg')!;
    expect(textPair.pass).toBe(true);
  });
});
