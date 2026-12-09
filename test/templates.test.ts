import { describe, expect, it } from 'vitest';
import { TEMPLATES, TEMPLATE_IDS, getTemplate } from '../src/templates/index.js';

const build = (id: string, values: Record<string, string | boolean> = {}, overrides: Record<string, unknown> = {}) =>
  getTemplate(id).build({
    brand: 'Testhaus',
    tagline: 'a test tagline',
    seed: '#c2703f',
    mood: 'dusk',
    values,
    ...overrides,
  });

describe('template registry', () => {
  it('ships exactly five templates with unique ids', () => {
    expect(TEMPLATES).toHaveLength(5);
    expect(new Set(TEMPLATE_IDS).size).toBe(5);
    expect(TEMPLATE_IDS).toEqual(['atelier', 'ledger', 'kiosk', 'folio', 'salon']);
  });

  it('falls back to the first template for unknown ids', () => {
    expect(getTemplate('nope').id).toBe('atelier');
    expect(getTemplate(undefined).id).toBe('atelier');
  });

  it('gives every template a name, blurb, accent and fields', () => {
    for (const template of TEMPLATES) {
      expect(template.name.length).toBeGreaterThan(2);
      expect(template.blurb.length).toBeGreaterThan(20);
      expect(template.accent).toMatch(/^#[0-9a-f]{6}$/);
      expect(template.fields.length).toBeGreaterThanOrEqual(5);
      const keys = template.fields.map((f) => f.key);
      expect(new Set(keys).size, template.id).toBe(keys.length);
      for (const field of template.fields) {
        expect(field.default, `${template.id}.${field.key}`).toBeDefined();
        expect(['text', 'longtext', 'lines', 'select', 'toggle']).toContain(field.type);
      }
      expect(keys, template.id).toContain('tagline');
    }
  });

  it('produces five genuinely different documents', () => {
    const outputs = TEMPLATES.map((t) => build(t.id));
    expect(new Set(outputs).size).toBe(5);
  });
});

describe.each(TEMPLATES.map((t) => [t.id, t] as const))('%s template', (id) => {
  const html = build(id);

  it('emits one complete document', () => {
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html.trimEnd().endsWith('</html>')).toBe(true);
    expect((html.match(/<html[\s>]/g) ?? []).length).toBe(1);
    expect((html.match(/<\/html>/g) ?? []).length).toBe(1);
    expect(html).toContain('<meta name="viewport"');
  });

  it('carries the brand, the glass and the atmosphere', () => {
    expect(html).toContain('Testhaus');
    expect(html).toContain('backdrop-filter');
    expect(html).toContain('class="atmosphere"');
    expect(html).toContain('data-mood="dusk"');
    expect(html).toContain('prefers-reduced-motion');
  });

  it('references no external scripts', () => {
    expect(html).not.toMatch(/<script[^>]+src=/);
    const remote = [...html.matchAll(/https?:\/\/[^\s"')]+/g)]
      .map((m) => m[0])
      .filter((url) => !url.startsWith('http://www.w3.org'));
    for (const url of remote) {
      expect(
        url.startsWith('https://fonts.googleapis.com') || url.startsWith('https://fonts.gstatic.com'),
        url,
      ).toBe(true);
    }
  });

  it('escapes hostile brand copy', () => {
    const evil = build(id, {}, { brand: '<script>alert(1)</script>', tagline: '"x" & <y>' });
    expect(evil).not.toContain('<script>alert(1)</script>');
    expect(evil).toContain('&lt;script&gt;');
  });

  it('re-themes from the seed and the mood', () => {
    const other = build(id, {}, { seed: '#2563eb', mood: 'noir' });
    expect(other).not.toBe(html);
    expect(other).toContain('data-mood="noir"');
  });

  it('keeps its markup balanced', () => {
    for (const tag of ['div', 'section', 'header', 'main', 'footer', 'svg', 'span', 'article']) {
      const open = (html.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length;
      const close = (html.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
      expect(close, `${id}:${tag}`).toBe(open);
    }
  });
});

describe('template options actually land on the page', () => {
  it('kiosk renders products, prices and notes', () => {
    const html = build('kiosk', {
      products: 'Ash carafe | 88 | stoneware\nLow bowl | 42 | unglazed',
      currency: '£',
      shipping: 'Ships Tuesday',
      cta: 'Browse the shelf',
    });
    expect(html).toContain('Ash carafe');
    expect(html).toContain('£88');
    expect(html).toContain('unglazed');
    expect(html).toContain('Ships Tuesday');
    expect(html).toContain('Browse the shelf');
  });

  it('ledger lists the index rows in order', () => {
    const html = build('ledger', { articles: 'First thing | Craft\nSecond thing | Colour', leadTitle: 'A headline' });
    expect(html).toContain('A headline');
    expect(html.indexOf('First thing')).toBeLessThan(html.indexOf('Second thing'));
    expect(html).toContain('02');
  });

  it('folio shows projects with years', () => {
    const html = build('folio', { projects: 'Kiln House | 2025 | A residency\nPaper Moon | 2024 | A journal' });
    expect(html).toContain('Kiln House');
    expect(html).toContain('2025');
    expect(html).toContain('Paper Moon');
  });

  it('salon renders the season and the booking select', () => {
    const html = build('salon', { events: '03 May | Opening night | 19:30', venue: 'The Long Room' });
    expect(html).toContain('Opening night');
    expect(html).toContain('19:30');
    expect(html).toContain('The Long Room');
    expect(html).toContain('<select>');
  });

  it('atelier honours its toggles', () => {
    const full = build('atelier');
    const minimal = build('atelier', { work: false, story: false, quote: false });
    expect(full).toContain('id="work"');
    expect(minimal).not.toContain('id="work"');
    expect(minimal.length).toBeLessThan(full.length);
  });

  it('falls back to defaults when a field is missing', () => {
    const html = build('kiosk', {});
    expect(html).toContain('Ridge carafe');
  });
});
