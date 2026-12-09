#!/usr/bin/env node
/**
 * `vitrine` — build and inspect glass sites from the terminal.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { serialise, TOKEN_FORMATS, type TokenFormat } from './tokens.js';
import { SCHEMES, buildPalette } from './palette.js';
import { buildSpacingScale, buildTypeScale } from './scale.js';
import { buildGrid } from './grid.js';
import { VERSION } from './version.js';
import { MOODS, type Mood, type TemplateModule } from './kit.js';
import { TEMPLATES, getTemplate } from './templates/index.js';
import { PROVIDERS, PolishError, polish, type ProviderName } from './polish.js';
import { auditPairs, formatContrastMd, formatGridMd, formatPaletteMd, formatSpaceMd, formatTypeMd } from './format.js';
import { buildGrid as grid } from './grid.js';

interface Args {
  _: string[];
  flags: Map<string, string[]>;
}

const BOOLEAN_FLAGS = new Set(['json', 'help', 'version', 'stdin', 'list']);

function parseArgs(argv: string[]): Args {
  const out: Args = { _: [], flags: new Map() };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]!;
    if (token === '--') {
      out._.push(...argv.slice(i + 1));
      break;
    }
    if (token.startsWith('--')) {
      const body = token.slice(2);
      const eq = body.indexOf('=');
      const key = eq >= 0 ? body.slice(0, eq) : body;
      let value: string;
      if (eq >= 0) {
        value = body.slice(eq + 1);
      } else if (BOOLEAN_FLAGS.has(key)) {
        value = 'true';
      } else if (i + 1 < argv.length && !argv[i + 1]!.startsWith('--')) {
        i += 1;
        value = argv[i]!;
      } else {
        value = 'true';
      }
      const existing = out.flags.get(key) ?? [];
      existing.push(value);
      out.flags.set(key, existing);
      continue;
    }
    out._.push(token);
  }
  return out;
}

const flag = (args: Args, name: string, fallback?: string): string | undefined =>
  args.flags.get(name)?.[0] ?? fallback;

const all = (args: Args, name: string): string[] => args.flags.get(name) ?? [];

const num = (args: Args, name: string, fallback: number): number => {
  const raw = flag(args, name);
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value)) fail(`--${name} expects a number, got "${raw}"`);
  return value;
};

const bool = (args: Args, name: string, fallback: boolean): boolean => {
  const raw = flag(args, name);
  if (raw === undefined) return fallback;
  return raw !== 'false';
};

function fail(message: string): never {
  process.stderr.write(`vitrine: ${message}\n`);
  process.exit(1);
}

function out(text: string): void {
  process.stdout.write(text.endsWith('\n') ? text : `${text}\n`);
}

function printJson(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function extraSeeds(args: Args): Record<string, string> | undefined {
  const entries = all(args, 'extra').flatMap((v) => v.split(',').filter(Boolean));
  if (entries.length === 0) return undefined;
  const map: Record<string, string> = {};
  for (const entry of entries) {
    const [name, value] = entry.split('=');
    if (!name || !value) fail(`--extra expects name=#hex, got "${entry}"`);
    map[name] = value;
  }
  return map;
}

async function writeOut(target: string, contents: string): Promise<string> {
  const abs = resolve(target);
  await mkdir(join(abs, '..'), { recursive: true });
  await writeFile(abs, contents, 'utf8');
  return abs;
}

const HELP = `vitrine ${VERSION} — artisanal glass websites, generated from one seed colour

Usage
  vitrine <command> [options]

Commands
  build       Generate a complete frosted-glass site (the main event)
  palette     Tonal ramps and a contrast-checked semantic theme
  contrast    Audit colour pairs against WCAG 2.2 and APCA
  type        Modular type scale with fluid clamp()
  space       Spacing scale
  grid        Responsive layout grid
  tokens      Export CSS / SCSS / DTCG / Tailwind / JS tokens
  audit       Fail CI when colour pairs miss their target

Site
  --brand <name>           studio or product name (default Ninefold)
  --tagline <text>         one line that sits under the name
  --seed <colour>          seed colour driving the whole page
  --mood <name>            ${MOODS.join(' | ')} (default dusk)
  --email <address>        contact address in the footer panel
  --cta <label>            call-to-action text
  --no-scribbles           drop the hand-drawn marks
  --no-work --no-story --no-quote --no-cta   drop whole sections
  --out <path>             write the HTML file (default: stdout)

Palette
  --seed <colour>          brand seed (default #2563eb)
  --scheme <name>          ${SCHEMES.join(' | ')} (default analogous)
  --mode light|dark        polarity (default light)
  --enforce none|AA|AAA    contrast target for text roles (default AA)
  --saturation <n>         chroma multiplier, 0 = greyscale (default 1)
  --neutral <colour>       explicit neutral seed
  --extra name=#hex        extra ramp, repeatable

Contrast / audit
  --pair "fg,bg[,label]"   pair to check, repeatable
  --target <n>             required ratio (default 4.5)
  --font-size <px>         size used for APCA guidance (default 16)
  --input <file>           JSON array of pairs (audit only, - for stdin)
  --json                   machine-readable output

Type / space / grid
  --ratio <name|number>    modular ratio (type default major-third, space perfect-fourth)
  --base <n>               base px (type default 16, space default 4)
  --below <n> --above <n>  type steps below/above the base
  --steps <n>              spacing steps
  --snap <n>               px grid for spacing (0 disables)
  --no-fluid               disable clamp() output for type
  --columns <n>            grid columns (default 12)
  --max-width <n>          container max width (default 1280)
  --gutter <n> --margin <n>

Tokens
  --format css|scss|dtcg|tailwind|js|all   (default css)
  --out <path>             file, or directory when --format all

Examples
  vitrine build --brand "Ninefold" --tagline "glass, light and slow motion"     --seed "#c2703f" --mood dusk --out index.html
  vitrine palette --seed "#7c3aed" --scheme triadic
  vitrine contrast --pair "#999,#fff,body copy" --pair "#111827,#fff,headings"
  vitrine tokens --seed "#0f766e" --format all --out tokens/
  vitrine audit --input a11y.json --target 4.5
`;

function defaultTagline(template: TemplateModule): string {
  return String(template.fields.find((f) => f.key === 'tagline')?.default ?? '');
}

/** `--field value` plus `--set key=value`, mapped onto the template's fields. */
function collectValues(template: TemplateModule, args: Args): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {};
  for (const spec of template.fields) {
    const raw = flag(args, spec.key);
    if (raw === undefined) continue;
    values[spec.key] = spec.type === 'toggle' ? raw !== 'false' : raw;
  }
  for (const entry of all(args, 'set')) {
    const at = entry.indexOf('=');
    if (at < 0) fail(`--set expects key=value, got "${entry}"`);
    values[entry.slice(0, at).trim()] = entry.slice(at + 1);
  }
  if (args.flags.has('no-scribbles')) values.scribbles = false;
  for (const key of ['work', 'story', 'quote', 'cta']) {
    if (args.flags.has(`no-${key}`)) values[key] = false;
  }
  return values;
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const args = parseArgs(argv);
  const command = args._[0];

  if (flag(args, 'version')) {
    out(VERSION);
    return;
  }
  if (!command || flag(args, 'help')) {
    out(HELP);
    return;
  }

  switch (command) {
    case 'build':
    case 'site': {
      const template = getTemplate(flag(args, 'template'));
      const mood = flag(args, 'mood', template.mood)! as Mood;
      if (!MOODS.includes(mood)) fail(`unknown mood "${mood}". Try: ${MOODS.join(', ')}`);

      const spec = flag(args, 'spec');
      const stored = spec ? JSON.parse(await readFile(resolve(spec), 'utf8')) : {};
      const values = { ...(stored.values ?? {}), ...collectValues(template, args) };

      const html = template.build({
        brand: flag(args, 'brand', stored.brand ?? 'Ninefold')!,
        tagline: flag(args, 'tagline', stored.tagline ?? defaultTagline(template))!,
        seed: flag(args, 'seed', stored.seed ?? template.seed)!,
        mood,
        values,
      });

      const target = flag(args, 'out');
      if (target) out(await writeOut(target, html));
      else process.stdout.write(html);
      return;
    }

    case 'templates': {
      if (flag(args, 'json')) {
        printJson(
          TEMPLATES.map((t) => ({
            id: t.id,
            name: t.name,
            blurb: t.blurb,
            seed: t.seed,
            mood: t.mood,
            fields: t.fields.map((f) => ({ key: f.key, label: f.label, type: f.type, default: f.default })),
          })),
        );
        return;
      }
      for (const t of TEMPLATES) {
        out(`${t.id.padEnd(9)} ${t.name.padEnd(9)} ${t.mood.padEnd(8)} ${t.blurb}`);
      }
      out('');
      for (const t of TEMPLATES) {
        out(`${t.id}: ${t.fields.map((f) => `--${f.key}`).join(' ')}`);
      }
      return;
    }

    case 'polish': {
      const template = getTemplate(flag(args, 'template'));
      const provider = flag(args, 'provider', 'pollinations')! as ProviderName;
      if (!PROVIDERS.includes(provider)) fail(`unknown provider "${provider}". Try: ${PROVIDERS.join(', ')}`);

      const spec = flag(args, 'spec');
      const stored = spec ? JSON.parse(await readFile(resolve(spec), 'utf8')) : {};
      const values = { ...(stored.values ?? {}), ...collectValues(template, args) };

      const brief = {
        template,
        brand: flag(args, 'brand', stored.brand ?? 'Ninefold')!,
        tagline: flag(args, 'tagline', stored.tagline ?? defaultTagline(template))!,
        seed: flag(args, 'seed', stored.seed ?? template.seed)!,
        mood: (flag(args, 'mood', stored.mood ?? template.mood)! as Mood),
        values,
        provider,
        ...(flag(args, 'key') ? { apiKey: flag(args, 'key')! } : {}),
        ...(flag(args, 'model') ? { model: flag(args, 'model')! } : {}),
      };

      let result;
      try {
        result = await polish(brief);
      } catch (err) {
        if (err instanceof PolishError) fail(`${err.provider}: ${err.message}`);
        throw err;
      }

      out(`${result.provider} (${result.model}) — ${result.note} in ${result.ms}ms`);
      for (const change of result.changes) {
        out(`\n• ${change.label}`);
        out(`  before: ${change.from.replace(/\n/g, ' / ').slice(0, 160)}`);
        out(`  after:  ${change.to.replace(/\n/g, ' / ').slice(0, 160)}`);
      }

      const payload = {
        template: template.id,
        brand: brief.brand,
        tagline: brief.tagline,
        seed: brief.seed,
        mood: brief.mood,
        values: result.values,
      };

      const specOut = flag(args, 'out');
      if (specOut) out(`\nwrote ${await writeOut(specOut, `${JSON.stringify(payload, null, 2)}\n`)}`);

      if (flag(args, 'html')) {
        const html = template.build({ ...payload, mood: payload.mood as Mood });
        out(`wrote ${await writeOut(flag(args, 'html')!, html)}`);
      }
      return;
    }

    case 'moods': {
      for (const mood of MOODS) out(mood);
      return;
    }

    case 'palette': {
      const seed = flag(args, 'seed', '#2563eb')!;
      const scheme = flag(args, 'scheme', 'analogous') as (typeof SCHEMES)[number];
      if (!SCHEMES.includes(scheme)) fail(`unknown scheme "${scheme}"`);
      const enforce = flag(args, 'enforce', 'AA') as 'none' | 'AA' | 'AAA';
      const extra = extraSeeds(args);
      const palette = buildPalette({
        seed,
        scheme,
        mode: flag(args, 'mode', 'light') as 'light' | 'dark',
        enforce,
        saturation: num(args, 'saturation', 1),
        ...(flag(args, 'neutral') ? { neutralSeed: flag(args, 'neutral') } : {}),
        ...(extra ? { extraSeeds: extra } : {}),
      });
      if (flag(args, 'json')) {
        printJson({
          scheme: palette.scheme,
          mode: palette.mode,
          ramps: palette.ramps,
          semantic: palette.semantic,
          audit: palette.audit,
        });
      } else {
        out(formatPaletteMd(palette, { seed, enforce, saturation: num(args, 'saturation', 1) }));
      }
      return;
    }

    case 'contrast': {
      const pairs = all(args, 'pair').map((entry) => {
        const [foreground, background, label] = entry.split(',');
        if (!foreground || !background) fail(`--pair expects "fg,bg[,label]", got "${entry}"`);
        return { foreground, background, label, fontSize: num(args, 'font-size', 16) };
      });
      if (args._.length >= 3) {
        pairs.push({ foreground: args._[1]!, background: args._[2]!, label: undefined, fontSize: num(args, 'font-size', 16) });
      }
      if (pairs.length === 0) fail('give at least one pair: vitrine contrast --pair "#999,#fff"');
      const target = num(args, 'target', 4.5);
      const rows = auditPairs(pairs, target);
      if (flag(args, 'json')) printJson(rows);
      else out(formatContrastMd(rows, target));
      if (rows.some((r) => !r.pass) && flag(args, 'fail-on-fail')) process.exitCode = 1;
      return;
    }

    case 'type': {
      const scale = buildTypeScale({
        baseSize: num(args, 'base', 16),
        ratio: (flag(args, 'ratio') ?? 'major-third') as never,
        below: num(args, 'below', 2),
        above: num(args, 'above', 5),
        fluid: !args.flags.has('no-fluid'),
        minViewport: num(args, 'min-viewport', 360),
        maxViewport: num(args, 'max-viewport', 1280),
        fluidFloor: num(args, 'fluid-floor', 0.8),
      });
      if (flag(args, 'json')) printJson(scale);
      else out(formatTypeMd(scale, { fluid: !args.flags.has('no-fluid'), fluidFloor: num(args, 'fluid-floor', 0.8) }));
      return;
    }

    case 'space': {
      const scale = buildSpacingScale({
        base: num(args, 'base', 4),
        ratio: (flag(args, 'ratio') ?? 'perfect-fourth') as never,
        steps: num(args, 'steps', 10),
        snap: num(args, 'snap', 4),
      });
      if (flag(args, 'json')) printJson(scale);
      else out(formatSpaceMd(scale));
      return;
    }

    case 'grid': {
      const result = grid({
        columns: num(args, 'columns', 12),
        maxWidth: num(args, 'max-width', 1280),
        gutter: num(args, 'gutter', 24),
        margin: num(args, 'margin', 24),
      });
      if (flag(args, 'json')) printJson(result);
      else out(formatGridMd(result));
      return;
    }

    case 'tokens': {
      const seed = flag(args, 'seed', '#2563eb')!;
      const format = flag(args, 'format', 'css') as TokenFormat;
      if (!TOKEN_FORMATS.includes(format)) fail(`unknown format "${format}"`);
      const enforce = flag(args, 'enforce', 'AA') as 'none' | 'AA' | 'AAA';
      const mode = flag(args, 'mode', 'light') as 'light' | 'dark';
      const extra = extraSeeds(args);
      const light = buildPalette({ seed, scheme: flag(args, 'scheme', 'analogous') as never, mode: 'light', enforce, ...(extra ? { extraSeeds: extra } : {}) });
      const dark = mode === 'dark' ? null : buildPalette({ seed, scheme: flag(args, 'scheme', 'analogous') as never, mode: 'dark', enforce, ...(extra ? { extraSeeds: extra } : {}) });
      const type = buildTypeScale({ baseSize: num(args, 'base', 16), ratio: (flag(args, 'ratio') ?? 'major-third') as never });
      const space = buildSpacingScale({ base: num(args, 'space-base', 4), snap: 4 });
      const result = buildGrid({ columns: num(args, 'columns', 12) });

      const files = serialise(format, {
        colors: mode === 'dark' ? (dark ?? light).semantic : light.semantic,
        type,
        space,
        gridCss: result.css,
        ...(mode === 'light' && dark ? { darkColors: dark.semantic } : {}),
      });

      const target = flag(args, 'out');
      if (target) {
        const asDirectory = format === 'all' || !extname(target);
        const written: string[] = [];
        for (const [name, body] of Object.entries(files)) {
          const ext = name === 'dtcg' ? 'json' : name === 'tailwind' ? 'tailwind.css' : name === 'js' ? 'js' : name;
          written.push(await writeOut(asDirectory ? join(target, `tokens.${ext}`) : target, body));
        }
        out(written.join('\n'));
      } else {
        out(Object.values(files).join('\n'));
      }
      return;
    }

    case 'audit': {
      const input = flag(args, 'input');
      if (!input) fail('audit needs --input <file.json> (or --input - for stdin)');
      const raw =
        input === '-'
          ? await new Promise<string>((resolvePromise) => {
              let data = '';
              process.stdin.setEncoding('utf8');
              process.stdin.on('data', (chunk) => {
                data += chunk;
              });
              process.stdin.on('end', () => resolvePromise(data));
            })
          : await readFile(resolve(input), 'utf8');

      let pairs: Array<{ foreground: string; background: string; label?: string; fontSize?: number }>;
      try {
        const parsed = JSON.parse(raw);
        pairs = Array.isArray(parsed) ? parsed : parsed.pairs;
      } catch {
        fail(`${input} is not valid JSON`);
      }
      if (!Array.isArray(pairs) || pairs.length === 0) fail('expected a non-empty array of { foreground, background }');

      const target = num(args, 'target', 4.5);
      const rows = auditPairs(pairs, target);
      if (flag(args, 'json')) printJson(rows);
      else out(formatContrastMd(rows, target));

      const failures = rows.filter((r) => !r.pass);
      if (failures.length > 0) {
        process.stderr.write(`\n✗ ${failures.length} of ${rows.length} pair(s) below ${target}:1\n`);
        process.exitCode = 1;
      } else {
        process.stderr.write(`\n✓ all ${rows.length} pair(s) meet ${target}:1\n`);
      }
      return;
    }

    default:
      fail(`unknown command "${command}". Run vitrine --help.`);
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`vitrine: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
