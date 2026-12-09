import { describe, expect, it, vi } from 'vitest';
import {
  PROVIDER_INFO,
  PROVIDERS,
  PolishError,
  buildMessages,
  extractJson,
  polish,
  sanitisePatch,
} from '../src/polish.js';
import { getTemplate } from '../src/templates/index.js';

const kiosk = getTemplate('kiosk');
const ledger = getTemplate('ledger');

const baseInput = {
  template: kiosk,
  brand: 'Clay and Ash',
  tagline: 'wood-fired ceramics',
  seed: '#0f766e',
  mood: 'studio' as const,
  values: {} as Record<string, string | boolean>,
};

const completion = (content: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });

describe('providers', () => {
  it('advertises three providers with honest notes', () => {
    expect(PROVIDERS).toEqual(['pollinations', 'zen', 'offline']);
    expect(PROVIDER_INFO.pollinations.needsKey).toBe(false);
    expect(PROVIDER_INFO.zen.needsKey).toBe(true);
    expect(PROVIDER_INFO.zen.note).toMatch(/FreeUsageLimit|Console key/i);
  });
});

describe('buildMessages', () => {
  it('lists every editable field and skips toggles', () => {
    const { system, user } = buildMessages({ ...baseInput, provider: 'pollinations' });
    for (const field of kiosk.fields.filter((f) => f.type !== 'toggle')) {
      expect(user).toContain(field.key);
    }
    expect(user).toContain('products');
    expect(system).toMatch(/JSON/);
    expect(user).toMatch(/Return ONLY a JSON object/);
  });

  it('carries the brief and the template identity', () => {
    const { user } = buildMessages({ ...baseInput, provider: 'pollinations' });
    expect(user).toContain('Clay and Ash');
    expect(user).toContain('wood-fired ceramics');
    expect(user).toContain('kiosk');
  });
});

describe('extractJson', () => {
  it('reads a bare object', () => {
    expect(extractJson('{"fields":{"a":"b"}}')).toEqual({ fields: { a: 'b' } });
  });

  it('reads through prose and code fences', () => {
    expect(extractJson('Sure!\n```json\n{"fields":{"tagline":"hi"}}\n```\nHope that helps')).toEqual({
      fields: { tagline: 'hi' },
    });
  });

  it('handles braces inside strings', () => {
    expect(extractJson('{"fields":{"intro":"a } b { c"}}')).toEqual({ fields: { intro: 'a } b { c' } });
  });

  it('returns null for rubbish', () => {
    expect(extractJson('no json here')).toBeNull();
    expect(extractJson('{"fields": {')).toBeNull();
    expect(extractJson('')).toBeNull();
  });
});

describe('sanitisePatch', () => {
  const input = { values: {} };

  it('accepts known fields and drops everything else', () => {
    const { values, changes } = sanitisePatch(kiosk, input, {
      fields: { tagline: 'Wood-fired stoneware', notAField: 'nope', currency: '£' },
    });
    expect(Object.keys(values).sort()).toEqual(['currency', 'tagline']);
    expect(changes).toHaveLength(2);
  });

  it('strips markup and markdown', () => {
    const { values } = sanitisePatch(kiosk, input, {
      fields: { tagline: '<img src=x onerror=alert(1)>**Ash glazed** ware' },
    });
    expect(values.tagline).toBe('Ash glazed ware');
  });

  it('clamps to the field limit', () => {
    const { values } = sanitisePatch(kiosk, input, { fields: { currency: '£££££££' } });
    expect(String(values.currency).length).toBe(3);
  });

  it('normalises line fields and caps their count', () => {
    const rows = Array.from({ length: 12 }, (_, i) => `Piece ${i}|${10 + i}|note`).join('\n');
    const { values } = sanitisePatch(kiosk, input, { fields: { products: rows } });
    const lines = String(values.products).split('\n');
    expect(lines.length).toBe(8);
    expect(lines[0]).toBe('Piece 0 | 10 | note');
  });

  it('ignores non-strings, empties and no-op edits', () => {
    const existing = { values: { tagline: 'same text' } };
    const { values, changes } = sanitisePatch(kiosk, existing, {
      fields: { tagline: 'same text', intro: 42, products: '', cta: null },
    });
    expect(values).toEqual({});
    expect(changes).toEqual([]);
  });

  it('survives a reply that is not an object at all', () => {
    expect(sanitisePatch(ledger, input, 'hello').values).toEqual({});
    expect(sanitisePatch(ledger, input, null).values).toEqual({});
  });
});

describe('polish', () => {
  it('does not touch the network for the offline provider', async () => {
    const fetchImpl = vi.fn(() => {
      throw new Error('network used');
    });
    const result = await polish({
      ...baseInput,
      provider: 'offline',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      values: { tagline: 'wood   fired  ceramics.', products: 'A | 1 | x\nA | 1 | x' },
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.values.tagline).toBe('wood fired ceramics');
    expect(String(result.values.products)).toBe('A | 1 | x');
    expect(result.note).toMatch(/Tidied/);
  });

  it('applies a valid model reply', async () => {
    const fetchImpl = vi.fn(async () =>
      completion(
        '{"fields":{"intro":"Handmade in a Yorkshire shed, fired with wood.","cta":"See the shelf"}}',
      ),
    );
    const result = await polish({
      ...baseInput,
      provider: 'pollinations',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    expect(result.values.intro).toBe('Handmade in a Yorkshire shed, fired with wood.');
    expect(result.values.cta).toBe('See the shelf');
    expect(result.changes.map((c) => c.key).sort()).toEqual(['cta', 'intro']);
    expect(result.provider).toBe('pollinations');
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it('reports a model reply with no JSON', async () => {
    const fetchImpl = vi.fn(async () => completion('I would rather not.'));
    await expect(
      polish({ ...baseInput, provider: 'pollinations', fetchImpl: fetchImpl as unknown as typeof fetch }),
    ).rejects.toBeInstanceOf(PolishError);
  });

  it('surfaces an HTTP failure with its status', async () => {
    const fetchImpl = vi.fn(async () => new Response('upstream down', { status: 502 }));
    const error = await polish({
      ...baseInput,
      provider: 'pollinations',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    }).catch((e) => e);
    expect(error).toBeInstanceOf(PolishError);
    expect((error as PolishError).status).toBe(502);
  });

  it('explains the Zen free-tier gate instead of hiding it', async () => {
    const body = JSON.stringify({
      type: 'error',
      error: { type: 'FreeUsageLimitError', message: 'Free usage limit reached. Free models work in OpenCode' },
    });
    const fetchImpl = vi.fn(async () => new Response(body, { status: 429 }));
    const error = await polish({
      ...baseInput,
      provider: 'zen',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    }).catch((e) => e);
    expect(error).toBeInstanceOf(PolishError);
    expect((error as PolishError).message).toMatch(/Console key/);
    expect((error as PolishError).status).toBe(429);
  });

  it('sends a user key to Zen when one is given', async () => {
    const fetchImpl = vi.fn(async () => completion('{"fields":{"intro":"Fine copy."}}'));
    await polish({
      ...baseInput,
      provider: 'zen',
      apiKey: '  sk-test-123  ',
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const init = (fetchImpl.mock.calls[0] as unknown[])[1] as RequestInit;
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer sk-test-123');
  });

  it('falls back to the anonymous bearer when no key is set', async () => {
    const fetchImpl = vi.fn(async () => completion('{"fields":{}}'));
    await polish({ ...baseInput, provider: 'zen', fetchImpl: fetchImpl as unknown as typeof fetch });
    const init = (fetchImpl.mock.calls[0] as unknown[])[1] as RequestInit;
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer public');
  });
});
