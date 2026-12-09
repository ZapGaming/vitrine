import { describe, expect, it } from 'vitest';
import {
  apcaContrast,
  clampToGamut,
  contrastRatio,
  deltaE,
  formatHex,
  formatOklch,
  inGamut,
  mixInOklab,
  nearestAccessible,
  oklchToRgb,
  parseColor,
  relativeLuminance,
  rgbToOklch,
  wcagVerdict,
} from '../src/color.js';

const WHITE = { r: 1, g: 1, b: 1 };
const BLACK = { r: 0, g: 0, b: 0 };

describe('parseColor', () => {
  it('parses every supported notation to the same red', () => {
    const expected = { r: 1, g: 0, b: 0 };
    for (const input of ['#f00', '#ff0000', 'ff0000', 'rgb(255, 0, 0)', 'rgb(255 0 0)', 'hsl(0 100% 50%)', 'red']) {
      const rgb = parseColor(input);
      expect(rgb.r, input).toBeCloseTo(expected.r * 1, 2);
      expect(rgb.g, input).toBeCloseTo(0, 6);
      expect(rgb.b, input).toBeCloseTo(0, 6);
    }
  });

  it('parses oklch() input', () => {
    const rgb = parseColor('oklch(62.8% 0.2577 29.23)');
    expect(formatHex(rgb)).toBe('#ff0000');
  });

  it('carries alpha through hex and functional forms', () => {
    expect(formatHex(parseColor('#ff000080'))).toBe('#ff000080');
    expect(parseColor('rgba(0, 0, 0, 0.5)').a).toBeCloseTo(0.5);
  });

  it('rejects nonsense instead of guessing', () => {
    expect(() => parseColor('#12345')).toThrow(/Invalid hex/);
    expect(() => parseColor('not-a-colour')).toThrow(/Cannot parse/);
  });
});

describe('OKLab / OKLCH conversion', () => {
  const samples = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#1d4ed8', '#f59e0b', '#0f766e'];

  it('round-trips sRGB through OKLCH within 8-bit rounding', () => {
    for (const sample of samples) {
      const rgb = parseColor(sample);
      const back = oklchToRgb(rgbToOklch(rgb));
      expect(formatHex(back), sample).toBe(sample);
      expect(deltaE(rgb, back)).toBeLessThan(0.2);
    }
  });

  it('matches known OKLCH anchors', () => {
    const red = rgbToOklch({ r: 1, g: 0, b: 0 });
    expect(red.l).toBeCloseTo(0.628, 3);
    expect(red.c).toBeCloseTo(0.2577, 3);
    expect(red.h).toBeCloseTo(29.23, 1);

    const grey = rgbToOklch({ r: 0.5, g: 0.5, b: 0.5 });
    expect(grey.c).toBeLessThan(1e-6);
  });

  it('maps white and black to the ends of lightness', () => {
    expect(rgbToOklch(WHITE).l).toBeCloseTo(1, 3);
    expect(rgbToOklch(BLACK).l).toBeCloseTo(0, 3);
  });

  it('formatOklch emits valid CSS', () => {
    expect(formatOklch({ l: 0.5, c: 0.12345, h: 250 })).toBe('oklch(50% 0.1235 250)');
  });
});

describe('gamut mapping', () => {
  it('leaves in-gamut colours untouched', () => {
    const { color, clipped } = clampToGamut({ l: 0.6, c: 0.1, h: 250 });
    expect(clipped).toBe(false);
    expect(color.c).toBeCloseTo(0.1, 6);
  });

  it('reduces chroma while preserving lightness and hue', () => {
    const { color, clipped } = clampToGamut({ l: 0.7, c: 0.4, h: 30 });
    expect(clipped).toBe(true);
    expect(color.l).toBeCloseTo(0.7, 6);
    expect(color.h).toBeCloseTo(30, 6);
    expect(color.c).toBeLessThan(0.4);
    expect(inGamut(color)).toBe(true);
  });

  it('produces a printable colour for extreme chroma', () => {
    const { color } = clampToGamut({ l: 0.95, c: 0.6, h: 140 });
    const rgb = oklchToRgb(color);
    for (const channel of [rgb.r, rgb.g, rgb.b]) {
      expect(channel).toBeGreaterThanOrEqual(0);
      expect(channel).toBeLessThanOrEqual(1);
    }
  });
});

describe('WCAG 2.2', () => {
  it('black on white is the maximum 21:1', () => {
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 6);
  });

  it('matches the classic grey boundary near 4.5:1', () => {
    expect(contrastRatio(parseColor('#767676'), WHITE)).toBeGreaterThan(4.5);
    expect(contrastRatio(parseColor('#777777'), WHITE)).toBeLessThan(4.5);
  });

  it('is symmetric', () => {
    const a = parseColor('#2563eb');
    const b = parseColor('#f8fafc');
    expect(contrastRatio(a, b)).toBeCloseTo(contrastRatio(b, a), 10);
  });

  it('computes relative luminance at the known anchors', () => {
    expect(relativeLuminance(WHITE)).toBeCloseTo(1, 6);
    expect(relativeLuminance(BLACK)).toBeCloseTo(0, 6);
    expect(relativeLuminance(parseColor('#808080'))).toBeCloseTo(0.2159, 3);
  });

  it('grades thresholds for normal and large text', () => {
    expect(wcagVerdict(21).best).toBe('AAA');
    expect(wcagVerdict(4.6).best).toBe('AA');
    expect(wcagVerdict(3.2).best).toBe('AA-large');
    expect(wcagVerdict(1.2).best).toBe('fail');
    expect(wcagVerdict(3.2).normal.aa).toBe(false);
    expect(wcagVerdict(3.2).large.aa).toBe(true);
  });
});

describe('APCA 0.1.9', () => {
  it('matches the published reference values', () => {
    expect(apcaContrast(BLACK, WHITE)).toBeCloseTo(106.04, 0);
    expect(apcaContrast(WHITE, BLACK)).toBeCloseTo(-107.88, 0);
  });

  it('reports polarity in the sign', () => {
    expect(apcaContrast(BLACK, WHITE)).toBeGreaterThan(0);
    expect(apcaContrast(WHITE, BLACK)).toBeLessThan(0);
    expect(apcaContrast(parseColor('#333333'), WHITE)).toBeGreaterThan(0);
    expect(apcaContrast(parseColor('#dddddd'), parseColor('#111111'))).toBeLessThan(0);
  });

  it('collapses imperceptible pairs to zero', () => {
    expect(apcaContrast(parseColor('#767676'), parseColor('#777777'))).toBe(0);
  });

  it('orders a weak grey below a strong one', () => {
    const weak = Math.abs(apcaContrast(parseColor('#9ca3af'), WHITE));
    const strong = Math.abs(apcaContrast(parseColor('#374151'), WHITE));
    expect(strong).toBeGreaterThan(weak);
  });
});

describe('nearestAccessible', () => {
  it('does nothing when the pair already passes', () => {
    const fg = parseColor('#111827');
    const result = nearestAccessible(fg, WHITE, 4.5);
    expect(result.direction).toBe('none');
    expect(formatHex(result.color)).toBe('#111827');
  });

  it('darkens light text on a light background just enough', () => {
    const result = nearestAccessible(parseColor('#999999'), WHITE, 4.5);
    expect(result.direction).toBe('darker');
    expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    expect(rgbToOklch(result.color).l).toBeLessThan(rgbToOklch(parseColor('#999999')).l);
    expect(result.deltaE).toBeLessThan(20);
  });

  it('lightens dark text on a dark background', () => {
    const bg = parseColor('#3a3a3a');
    const result = nearestAccessible(parseColor('#4b4b4b'), bg, 4.5);
    expect(result.direction).toBe('lighter');
    expect(result.ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('honours the target ratio', () => {
    for (const target of [3, 4.5, 7]) {
      const result = nearestAccessible(parseColor('#8b5cf6'), WHITE, target);
      expect(result.ratio).toBeGreaterThanOrEqual(target);
    }
  });
});

describe('utilities', () => {
  it('mixes in OKLab, not sRGB', () => {
    const mid = mixInOklab(BLACK, WHITE, 0.5);
    expect(rgbToOklch(mid).l).toBeCloseTo(0.5, 2);
  });

  it('reports zero distance for identical colours', () => {
    expect(deltaE(parseColor('#2563eb'), parseColor('#2563eb'))).toBe(0);
  });
});
