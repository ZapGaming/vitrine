/**
 * The model step: take a filled-in template, ask a model to rewrite the copy
 * for the specific business, and accept only what still validates.
 *
 * Providers are deliberately explicit about what they are:
 *  - `pollinations` is a genuinely free, keyless endpoint (browser-safe, CORS open)
 *  - `zen` is OpenCode Zen; its free models only work inside the official
 *    OpenCode client, so a Console key is required from anything else
 *  - `offline` makes no network call: it only fills blanks from the template
 */

import { escapeHtml, field, type FieldValue, type Mood, type TemplateInput, type TemplateModule } from './kit.js';

export const PROVIDERS = ['pollinations', 'zen', 'offline'] as const;
export type ProviderName = (typeof PROVIDERS)[number];

export interface ProviderInfo {
  id: ProviderName;
  name: string;
  needsKey: boolean;
  model: string;
  note: string;
}

export const PROVIDER_INFO: Record<ProviderName, ProviderInfo> = {
  pollinations: {
    id: 'pollinations',
    name: 'Pollinations · free, no key',
    needsKey: false,
    model: 'openai',
    note: 'Anonymous and keyless. Works from a browser.',
  },
  zen: {
    id: 'zen',
    name: 'OpenCode Zen',
    needsKey: true,
    model: 'deepseek-v4.1-flash-free',
    note: 'Free Zen models refuse traffic from other apps (429 FreeUsageLimitError); paste a Console key to use it.',
  },
  offline: {
    id: 'offline',
    name: 'No model (tidy only)',
    needsKey: false,
    model: 'none',
    note: 'No network: only fixes whitespace and stray punctuation.',
  },
};

export interface PolishInput {
  template: TemplateModule;
  brand: string;
  tagline: string;
  seed: string;
  mood: Mood;
  values: Record<string, FieldValue>;
  provider: ProviderName;
  apiKey?: string;
  model?: string;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

export interface Change {
  key: string;
  label: string;
  from: string;
  to: string;
}

export interface PolishResult {
  values: Record<string, FieldValue>;
  changes: Change[];
  provider: ProviderName;
  model: string;
  note: string;
  ms: number;
}

export class PolishError extends Error {
  constructor(
    message: string,
    readonly provider: ProviderName,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PolishError';
  }
}

/* ------------------------------------------------------------------ prompts */

export interface Messages {
  system: string;
  user: string;
}

/** Fields a model is allowed to touch: prose only, never structure or colour. */
export function editableFields(template: TemplateModule) {
  return template.fields.filter((f) => f.type === 'text' || f.type === 'longtext' || f.type === 'lines');
}

export function buildMessages(input: PolishInput): Messages {
  const { template } = input;
  const current = editableFields(template).map((f) => ({
    key: f.key,
    label: f.label,
    type: f.type,
    hint: f.polishHint ?? '',
    current: field(template, input, f.key),
    maxLength: f.maxLength ?? 400,
  }));

  const system =
    'You are a senior copywriter working inside a website builder. ' +
    'You rewrite a template\'s copy for one specific business. You never invent prices, dates, ' +
    'addresses or claims that the brief does not support. You answer with JSON and nothing else.';

  const user = [
    `Business: ${input.brand || '(unnamed)'}`,
    `One-line description: ${input.tagline || '(none yet)'}`,
    `Template: ${template.id} — ${template.blurb}`,
    '',
    'Rewrite the fields below so they read like they were written for this business, not for a demo.',
    'Rules:',
    '- Return ONLY a JSON object of the shape {"fields": {"<key>": "<text>"}}.',
    '- Use only these keys: ' + current.map((c) => c.key).join(', ') + '.',
    '- Plain prose: no markdown, no HTML, no emoji, no surrounding quotes inside values.',
    '- For `lines` fields keep one entry per line inside the string, same `|` separators as now.',
    '- Respect each maxLength. Keep the same tone family as the template; British spelling.',
    '- Do not invent facts. If a field needs a fact you do not have, leave it out of the JSON.',
    '',
    'Fields:',
    JSON.stringify(current, null, 2),
  ].join('\n');

  return { system, user };
}

/* ------------------------------------------------------------------ parsing */

/** Pulls the first balanced JSON object out of a model reply. */
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = (fenced?.[1] ?? text).trim();
  const start = body.indexOf('{');
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < body.length; i += 1) {
    const ch = body[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(body.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

const stripMarkup = (value: string) =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(/[*_`#>]+/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/**
 * Accepts a model reply and returns only the field values that still make
 * sense for this template: known keys, right type, inside limits.
 */
export function sanitisePatch(
  template: TemplateModule,
  input: TemplateInput,
  reply: unknown,
): { values: Record<string, FieldValue>; changes: Change[] } {
  const values: Record<string, FieldValue> = {};
  const changes: Change[] = [];

  if (!reply || typeof reply !== 'object') return { values, changes };
  const container = (reply as { fields?: unknown }).fields ?? reply;
  if (!container || typeof container !== 'object') return { values, changes };

  for (const spec of editableFields(template)) {
    const raw = (container as Record<string, unknown>)[spec.key];
    if (typeof raw !== 'string') continue;

    let next = stripMarkup(raw);
    if (!next) continue;

    if (spec.type === 'lines') {
      next = next
        .split(/\r?\n/)
        .map((line) => line.replace(/\s*\|\s*/g, ' | ').trim())
        .filter(Boolean)
        .slice(0, 8)
        .map((line) => line.slice(0, 140))
        .join('\n');
    } else {
      next = next.replace(/\s*\n+\s*/g, ' ');
      next = next.slice(0, spec.maxLength ?? 400);
    }

    if (spec.type === 'text' && next.length > (spec.maxLength ?? 120) * 1.5) continue;

    const before = field(template, input, spec.key);
    if (next === before) continue;

    values[spec.key] = next;
    changes.push({ key: spec.key, label: spec.label, from: before, to: next });
  }

  return { values, changes };
}

/* ---------------------------------------------------------------- providers */

const POLLINATIONS_URL = 'https://text.pollinations.ai/openai';
const ZEN_URL = 'https://opencode.ai/zen/v1/chat/completions';

async function callPollinations(
  messages: Messages,
  model: string,
  fetchImpl: typeof fetch,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetchImpl(POLLINATIONS_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: messages.system },
        { role: 'user', content: messages.user },
      ],
      temperature: 0.8,
    }),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok) {
    throw new PolishError(`Pollinations returned ${res.status} ${res.statusText}`.trim(), 'pollinations', res.status);
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? '';
}

async function callZen(
  messages: Messages,
  model: string,
  apiKey: string | undefined,
  fetchImpl: typeof fetch,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetchImpl(ZEN_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey && apiKey.trim() ? apiKey.trim() : 'public'}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: messages.system },
        { role: 'user', content: messages.user },
      ],
      max_tokens: 900,
    }),
    ...(signal ? { signal } : {}),
  });

  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 200);
    try {
      const parsed = JSON.parse(text) as { error?: { message?: string }; message?: string };
      detail = parsed.error?.message ?? parsed.message ?? detail;
    } catch {
      /* keep the raw body */
    }
    const hint =
      res.status === 429 || /FreeUsageLimit|FreeTier/i.test(detail)
        ? ' — Zen free models only run inside the OpenCode client, so this needs a Console key.'
        : '';
    throw new PolishError(`OpenCode Zen returned ${res.status}: ${detail}${hint}`, 'zen', res.status);
  }

  try {
    const data = JSON.parse(text) as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content ?? '';
  } catch {
    return '';
  }
}

/**
 * No network. Tidies what is already there — whitespace, separators, stray
 * punctuation — without inventing a single word.
 */
function offlineTidy(
  template: TemplateModule,
  input: TemplateInput,
): { values: Record<string, FieldValue>; changes: Change[] } {
  const values: Record<string, FieldValue> = {};
  const changes: Change[] = [];

  for (const spec of editableFields(template)) {
    const raw = input.values[spec.key];
    const current = typeof raw === 'string' ? raw : '';
    if (!current.trim()) continue;

    let next = current.replace(/[ \t]+/g, ' ').trim();

    if (spec.type === 'lines') {
      const seen = new Set<string>();
      next = next
        .split(/\r?\n/)
        .map((line) => line.replace(/\s*\|\s*/g, ' | ').trim())
        .filter((line) => {
          if (!line || seen.has(line)) return false;
          seen.add(line);
          return true;
        })
        .join('\n');
    } else {
      next = next
        .replace(/\s*\n\s*/g, ' ')
        .replace(/\s*([,;:])\s*/g, '$1 ')
        .replace(/\s+([.!?])/g, '$1')
        .replace(/\.{2,}/g, '.');
      if (spec.type === 'text') next = next.replace(/[.;]+$/, '');
      next = next.slice(0, spec.maxLength ?? 400).trim();
    }

    if (next === current) continue;
    values[spec.key] = next;
    changes.push({ key: spec.key, label: spec.label, from: current, to: next });
  }

  return { values, changes };
}

/* ------------------------------------------------------------------- polish */

export async function polish(input: PolishInput): Promise<PolishResult> {
  const started = Date.now();
  const provider = input.provider;
  const model = input.model || PROVIDER_INFO[provider].model;

  if (provider === 'offline') {
    const tidied = offlineTidy(input.template, input);
    return {
      values: { ...input.values, ...tidied.values },
      changes: tidied.changes,
      provider,
      model: 'none',
      note: tidied.changes.length
        ? `Tidied ${tidied.changes.length} field${tidied.changes.length === 1 ? '' : 's'} — no model used`
        : 'Already tidy — nothing to change without a model',
      ms: Date.now() - started,
    };
  }

  const fetchImpl = input.fetchImpl ?? fetch;
  const messages = buildMessages(input);

  const raw =
    provider === 'zen'
      ? await callZen(messages, model, input.apiKey, fetchImpl, input.signal)
      : await callPollinations(messages, model, fetchImpl, input.signal);

  const reply = extractJson(raw);
  if (!reply) {
    throw new PolishError(
      `The model replied without usable JSON (${raw.slice(0, 120).replace(/\s+/g, ' ')}…)`,
      provider,
    );
  }

  const templateInput: TemplateInput = { values: input.values, brand: input.brand, tagline: input.tagline, seed: input.seed, mood: input.mood };
  const { values, changes } = sanitisePatch(input.template, templateInput, reply);

  return {
    values: { ...input.values, ...values },
    changes,
    provider,
    model,
    note: changes.length
      ? `${changes.length} field${changes.length === 1 ? '' : 's'} rewritten`
      : 'The model had nothing better to offer',
    ms: Date.now() - started,
  };
}

/** Small helper for previews: brand/tagline also get a light tidy. */
export function tidyCopy(text: string): string {
  return escapeHtml(text.trim().replace(/\s+/g, ' '));
}
