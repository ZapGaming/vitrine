import { describe, expect, it } from 'vitest';
import { buildPalette } from '../src/palette.js';
import { buildSpacingScale, buildTypeScale } from '../src/scale.js';
import { buildGrid } from '../src/grid.js';
import { serialise, toCss, toDtcg, toScss, toTailwind } from '../src/tokens.js';

const palette = buildPalette({ seed: '#2563eb' });
const type = buildTypeScale({ baseSize: 16, below: 0, above: 2 });
const space = buildSpacingScale({ base: 4, steps: 3 });
const grid = buildGrid();

describe('buildGrid', () => {
  it('reports every breakpoint with a computed column width', () => {
    expect(grid.breakpoints[0]!.name).toBe('base');
    expect(grid.breakpoints.map((b) => b.name)).toEqual(['base', 'sm', 'md', 'lg', 'xl']);
    for (const bp of grid.breakpoints) expect(bp.columnWidth).toBeGreaterThan(0);
  });

  it('increases column count across breakpoints', () => {
    const counts = grid.breakpoints.map((b) => b.columns);
    expect(counts[0]).toBe(4);
    expect(counts[counts.length - 1]).toBe(12);
  });

  it('emits fluid gutters and media queries', () => {
    expect(grid.css).toContain('--grid-gutter: clamp(');
    expect(grid.css).toContain('grid-template-columns: repeat(var(--grid-columns)');
    expect(grid.css).toContain('@media (min-width: 640px)');
    expect(grid.css).toContain('.span-full');
  });

  it('honours custom column counts per breakpoint', () => {
    const custom = buildGrid({ columns: 16, responsive: { base: 4, md: 8, lg: 16 } });
    expect(custom.breakpoints.at(-1)!.columns).toBe(16);
  });
});

describe('token serialisation', () => {
  it('writes CSS custom properties with OKLCH annotations', () => {
    const css = toCss({ colors: palette.semantic, type, space, gridCss: grid.css });
    expect(css).toContain('--color-bg:');
    expect(css).toContain('oklch(');
    expect(css).toContain('--font-size-base');
    expect(css).toContain('--space-1');
    expect(css).toContain('.grid {');
  });

  it('adds a dark-mode block when dark roles are supplied', () => {
    const dark = buildPalette({ seed: '#2563eb', mode: 'dark' });
    const css = toCss({ colors: palette.semantic, darkColors: dark.semantic });
    expect(css).toContain('@media (prefers-color-scheme: dark)');
  });

  it('writes SCSS variables', () => {
    const scss = toScss({ colors: palette.semantic, type, space });
    expect(scss).toContain('$color-bg:');
    expect(scss).toContain('$font-size-base:');
    expect(scss).toContain('$space-1: 0.25rem;');
  });

  it('writes valid W3C DTCG JSON', () => {
    const json = toDtcg({ colors: palette.semantic, type, space });
    const parsed = JSON.parse(json);
    expect(parsed.bg.$type).toBe('color');
    expect(parsed.bg.$value.colorSpace).toBe('srgb');
    expect(parsed.bg.$value.components).toHaveLength(3);
    expect(parsed.font.size.base.$value.value).toBe(1);
    expect(parsed.font.size.base.$value.unit).toBe('rem');
    expect(parsed.font.size.base.$type).toBe('dimension');
    expect(parsed.space['1'].$value.unit).toBe('rem');
  });

  it('writes a Tailwind v4 theme', () => {
    const tw = toTailwind({ colors: palette.semantic, type, space });
    expect(tw).toContain('@theme {');
    expect(tw).toContain('--color-bg:');
    expect(tw).toContain('--text-base:');
    expect(tw).toContain('--spacing-1:');
  });

  it('serialise() returns every requested format', () => {
    const all = serialise('all', { colors: palette.semantic, type, space });
    expect(Object.keys(all).sort()).toEqual(['css', 'dtcg', 'js', 'scss', 'tailwind']);

    const one = serialise('css', { colors: palette.semantic });
    expect(Object.keys(one)).toEqual(['css']);
  });
});
