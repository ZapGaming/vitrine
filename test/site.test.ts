import { describe, expect, it } from 'vitest';
import { buildSite, MOODS } from '../src/site.js';
import { buildPalette } from '../src/palette.js';
import { parseColor, contrastRatio } from '../src/color.js';

const base = {
  brand: 'Ninefold',
  tagline: 'glass, light and slow motion',
  seed: '#c2703f',
};

const html = buildSite(base);

describe('buildSite', () => {
  it('emits one complete, self-contained document', () => {
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html.trimEnd().endsWith('</html>')).toBe(true);
    expect(html).toContain('<title>Ninefold — glass, light and slow motion</title>');
    expect((html.match(/<html/g) ?? []).length).toBe(1);
    expect((html.match(/<\/html>/g) ?? []).length).toBe(1);
  });

  it('ships no external scripts or stylesheets beyond fonts', () => {
    expect(html).not.toMatch(/<script[^>]+src=/);
    expect(html).not.toMatch(/<link[^>]+stylesheet[^>]+href="(?!https:\/\/fonts\.googleapis)/);
    const remote = [...html.matchAll(/https?:\/\/[^\s"')]+/g)]
      .map((m) => m[0])
      .filter((url) => !url.startsWith('http://www.w3.org')); // SVG namespace inside a data URI
    for (const url of remote) {
      expect(
        url.startsWith('https://fonts.googleapis.com') || url.startsWith('https://fonts.gstatic.com'),
        url,
      ).toBe(true);
    }
  });

  it('carries the glass recipes that make the look', () => {
    expect(html).toContain('backdrop-filter: blur(');
    expect(html).toContain('inset 0 1px 0 rgb(255 255 255 / 0.24)');
    expect(html).toContain('--r-lg: 36px');
    expect(html).toContain('conic-gradient');
    expect(html).toContain('feTurbulence'); // the grain layer
  });

  it('draws hand-made marks when scribbles are on', () => {
    const withScrawl = buildSite({ ...base, scribbles: true });
    const without = buildSite({ ...base, scribbles: false });
    expect(withScrawl).toContain('class="scrawl');
    expect(without).not.toContain('class="scrawl');
  });

  it('animates, and always yields to reduced motion', () => {
    expect(html).toContain('@keyframes');
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');
    expect(html).toContain('IntersectionObserver');
    expect(html).toContain("if (reduce) return;");
  });

  it('derives its whole palette from the seed', () => {
    const palette = buildPalette({ seed: base.seed, scheme: 'analogous', mode: 'dark', enforce: 'AA' });
    const text = palette.semantic.find((t) => t.role === 'text')!.hex;
    const bg = palette.semantic.find((t) => t.role === 'bg')!.hex;
    expect(html).toContain(text);
    expect(html).toContain(palette.ramps.brand![500].hex);
    expect(contrastRatio(parseColor(text), parseColor(bg))).toBeGreaterThanOrEqual(4.5);

    const other = buildSite({ ...base, seed: '#2563eb' });
    expect(other).not.toBe(html);
  });

  it('escapes user copy', () => {
    const evil = buildSite({
      brand: '<script>alert(1)</script>',
      tagline: '"quoted" & <broken>',
      seed: '#c2703f',
    });
    expect(evil).not.toContain('<script>alert(1)</script>');
    expect(evil).toContain('&lt;script&gt;');
    expect(evil).toContain('&amp;');
  });

  it('honours section toggles', () => {
    const minimal = buildSite({
      ...base,
      sections: { work: false, story: false, quote: false, cta: false },
    });
    expect(minimal).not.toContain('id="work"');
    expect(minimal).not.toContain('id="story"');
    expect(minimal).not.toContain('<blockquote');
    expect(minimal).not.toContain('id="contact"');
    expect(minimal.length).toBeLessThan(html.length);
  });

  it('supports every mood, each changing the atmosphere', () => {
    const outputs = MOODS.map((mood) => buildSite({ ...base, mood }));
    for (const out of outputs) {
      expect(out).toContain('class="atmosphere"');
      expect(out).toContain(`data-mood`);
    }
    expect(new Set(outputs).size).toBe(MOODS.length);
  });

  it('puts the contact address and CTA label where people look', () => {
    const custom = buildSite({ ...base, email: 'studio@ninefold.co', ctaLabel: 'Book a call' });
    expect(custom).toContain('studio@ninefold.co');
    expect(custom).toContain('Book a call');
  });

  it('keeps markup balanced', () => {
    for (const tag of ['div', 'section', 'header', 'main', 'footer', 'svg', 'span']) {
      const open = (html.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length;
      const close = (html.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
      expect(close, tag).toBe(open);
    }
  });
});
