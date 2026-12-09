#!/usr/bin/env node
/**
 * `designkit` — the same engine as the MCP server, for terminals and CI.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { serialise, TOKEN_FORMATS, type TokenFormat } from './tokens.js';
import { SCHEMES, buildPalette } from './palette.js';
import { buildSpacingScale, buildTypeScale } from './scale.js';
import { buildGrid } from './grid.js';
import { renderSpecimen } from './specimen.js';
import { SERVER_VERSION } from './server.js';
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
  process.stderr.write(`designkit: ${message}\n`);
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

const HELP = `designkit ${SERVER_VERSION} — web design tokens from the terminal

Usage
  designkit <command> [options]

Commands
  palette     Tonal ramps and a contrast-checked semantic theme
  contrast    Audit colour pairs against WCAG 2.2 and APCA
  type        Modular type scale with fluid clamp()
  space       Spacing scale
  grid        Responsive layout grid
  tokens      Export CSS / SCSS / DTCG / Tailwind / JS tokens
  specimen    Render a self-contained HTML style guide
  audit       Fail CI when colour pairs miss their target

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

Tokens / specimen
  --format css|scss|dtcg|tailwind|js|all   (default css)
  --out <path>             file, or directory when --format all
  --title <text>           specimen title

Examples
  designkit palette --seed "#7c3aed" --scheme triadic
  designkit contrast --pair "#999,#fff,body copy" --pair "#111827,#fff,headings"
  designkit tokens --seed "#0f766e" --format all --out tokens/
  designkit specimen --seed "#2563eb" --out docs/design-system.html
  designkit audit --input a11y.json --target 4.5
`;

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const args = parseArgs(argv);
  const command = args._[0];

  if (flag(args, 'version')) {
    out(SERVER_VERSION);
    return;
  }
  if (!command || flag(args, 'help')) {
    out(HELP);
    return;
  }

  switch (command) {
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
      if (pairs.length === 0) fail('give at least one pair: designkit contrast --pair "#999,#fff"');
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

    case 'specimen': {
      const palette = buildPalette({
        seed: flag(args, 'seed', '#2563eb')!,
        scheme: flag(args, 'scheme', 'analogous') as never,
        mode: flag(args, 'mode', 'light') as 'light' | 'dark',
        enforce: flag(args, 'enforce', 'AA') as 'none' | 'AA' | 'AAA',
        ...(extraSeeds(args) ? { extraSeeds: extraSeeds(args)! } : {}),
      });
      const type = buildTypeScale({ baseSize: num(args, 'base', 16) });
      const space = buildSpacingScale({ base: num(args, 'space-base', 4), snap: 4 });
      const layout = buildGrid();
      const html = renderSpecimen({
        palette,
        type,
        space,
        grid: layout,
        title: flag(args, 'title', 'Design System')!,
        tokensCss: serialise('css', { colors: palette.semantic, type, space, gridCss: layout.css }).css,
      });
      const target = flag(args, 'out');
      if (target) out(await writeOut(target, html));
      else process.stdout.write(html);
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
      fail(`unknown command "${command}". Run designkit --help.`);
  }
}

main().catch((err: unknown) => {
  process.stderr.write(`designkit: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
