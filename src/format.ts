/**
 * Markdown rendering shared by the MCP tools and the CLI, so both surfaces
 * describe the same numbers the same way.
 */

import {
  apcaContrast,
  apcaVerdict,
  contrastRatio,
  formatHex,
  formatOklch,
  nearestAccessible,
  parseColor,
  round,
  wcagVerdict,
  type OKLCH,
  type RGB,
} from './color.js';
import { TONE_STOPS, type PaletteResult } from './palette.js';
import type { SpacingScale, TypeScale } from './scale.js';
import type { GridResult } from './grid.js';

export interface ContrastInput {
  foreground: string;
  background: string;
  label?: string;
  fontSize?: number;
}

export interface ContrastRow {
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  wcag: ReturnType<typeof wcagVerdict>;
  lc: number;
  apca: ReturnType<typeof apcaVerdict>;
  pass: boolean;
  fix?: {
    hex: string;
    oklch: string;
    ratio: number;
    direction: 'darker' | 'lighter' | 'none';
    deltaE: number;
    color: RGB;
    lch: OKLCH;
  };
}

export function auditPairs(pairs: ContrastInput[], target = 4.5): ContrastRow[] {
  return pairs.map((pair) => {
    const fg = parseColor(pair.foreground);
    const bg = parseColor(pair.background);
    const ratio = round(contrastRatio(fg, bg), 2);
    const lc = apcaContrast(fg, bg);
    const fontSize = pair.fontSize ?? 16;
    const row: ContrastRow = {
      label: pair.label ?? `${formatHex(fg)} on ${formatHex(bg)}`,
      foreground: formatHex(fg),
      background: formatHex(bg),
      ratio,
      wcag: wcagVerdict(ratio),
      lc,
      apca: apcaVerdict(lc, fontSize),
      pass: ratio >= target,
    };
    if (!row.pass) {
      const fix = nearestAccessible(fg, bg, target);
      row.fix = {
        hex: formatHex(fix.color),
        oklch: formatOklch(fix.lch),
        ratio: fix.ratio,
        direction: fix.direction,
        deltaE: fix.deltaE,
        color: fix.color,
        lch: fix.lch,
      };
    }
    return row;
  });
}

export function formatContrastMd(rows: ContrastRow[], target = 4.5): string {
  const failing = rows.filter((r) => !r.pass).length;
  const lines = rows.map((r) => {
    const head = `### ${r.label}\n`;
    const body = [
      `- **WCAG**: ${r.ratio.toFixed(2)}:1 — normal AA ${r.wcag.normal.aa ? 'pass' : 'fail'}, AAA ${r.wcag.normal.aaa ? 'pass' : 'fail'}; large AA ${r.wcag.large.aa ? 'pass' : 'fail'}; non-text ${r.wcag.nonText ? 'pass' : 'fail'}`,
      `- **APCA**: Lc ${r.lc} (${r.apca.level} needs |Lc| ≥ ${r.apca.min}) → ${r.apca.ok ? 'pass' : 'fail'}`,
    ];
    if (r.fix) {
      body.push(
        `- **Fix**: \`${r.fix.hex}\` (${r.fix.oklch}) → ${r.fix.ratio.toFixed(2)}:1; ${r.fix.direction} by ΔE ${r.fix.deltaE}, the smallest lightness move that passes.`,
      );
    } else {
      body.push(`- Meets ${target}:1`);
    }
    return head + body.join('\n');
  });

  return (
    `# Contrast audit (${rows.length} pair${rows.length === 1 ? '' : 's'}, target ${target}:1)\n\n` +
    `${failing === 0 ? 'All pairs pass.' : `${failing} of ${rows.length} pair(s) fail.`}\n\n` +
    lines.join('\n\n') +
    '\n\n> WCAG is the compliance baseline; APCA models perceptual readability at the given size and is stricter for small text.\n'
  );
}

export function formatPaletteMd(
  palette: PaletteResult,
  meta: { seed: string; enforce: string; saturation?: number },
): string {
  const rampTables = Object.entries(palette.ramps)
    .map(([name, ramp]) => {
      const rows = TONE_STOPS.map(
        (s) => `| ${s} | \`${ramp[s].hex}\` | ${ramp[s].oklch} | ${ramp[s].onWhite} | ${ramp[s].onBlack} |`,
      ).join('\n');
      return `### ${name}\n\n| Stop | Hex | OKLCH | vs white | vs black |\n| --- | --- | --- | --- | --- |\n${rows}`;
    })
    .join('\n\n');

  const roles = palette.semantic
    .map((t) => `| \`${t.name}\` | \`${t.hex}\` | ${t.oklch} | ${t.source ?? ''} |`)
    .join('\n');

  const audit = palette.audit
    .map(
      (a) =>
        `| ${a.pair} | ${a.foreground} on ${a.background} | ${a.ratio.toFixed(2)}:1 | Lc ${a.apca} | ${a.pass ? `pass (${a.best})` : 'fail'} |`,
    )
    .join('\n');

  const failures = palette.audit.filter((a) => !a.pass);

  return (
    `# Palette from \`${meta.seed}\`\n\n` +
    `${palette.scheme} harmony · ${palette.mode} mode · enforcement: ${meta.enforce}` +
    `${meta.saturation !== undefined ? ` · saturation ×${meta.saturation}` : ''}\n\n` +
    `## Ramps\n\n${rampTables}\n\n` +
    `## Semantic roles\n\n| Token | Value | OKLCH | Source |\n| --- | --- | --- | --- |\n${roles}\n\n` +
    `## Contrast audit\n\n| Pair | Sample | WCAG | APCA | Verdict |\n| --- | --- | --- | --- | --- |\n${audit}\n\n` +
    (failures.length
      ? `${failures.length} pair(s) below target: ${failures.map((f) => f.pair).join(', ')}.\n`
      : 'Every audited pair meets its target.\n') +
    (palette.warnings.length ? `\nNotes:\n${palette.warnings.map((w) => `- ${w}`).join('\n')}\n` : '') +
    `\nHex map for reuse:\n\n\`\`\`json\n${JSON.stringify(
      {
        ramps: Object.fromEntries(
          Object.entries(palette.ramps).map(([n, r]) => [
            n,
            Object.fromEntries(TONE_STOPS.map((s) => [s, r[s].hex])),
          ]),
        ),
        semantic: Object.fromEntries(palette.semantic.map((t) => [t.role, t.hex])),
      },
      null,
      2,
    )}\n\`\`\`\n`
  );
}

export function formatTypeMd(
  scale: TypeScale,
  opts: { fluid: boolean; fluidFloor: number },
): string {
  const table = scale.steps
    .map(
      (s) =>
        `| \`--font-size-${s.token}\` | ${s.px}px / ${s.rem}rem | ${s.lineHeight} | ${s.letterSpacing} | ${s.role} | ${s.fluid ?? '—'} |`,
    )
    .join('\n');

  return (
    `# Type scale — ${scale.ratioName} (${scale.ratio})\n\n` +
    `Base ${scale.baseSize}px · ${opts.fluid ? `fluid ${scale.minViewport}–${scale.maxViewport}px, floor ${Math.round(opts.fluidFloor * 100)}%` : 'fixed rem'} · ${scale.steps.length} steps\n\n` +
    `| Token | Size | Line height | Tracking | Role | Fluid |\n| --- | --- | --- | --- | --- | --- |\n${table}\n\n` +
    `\`\`\`css\n${scale.css}\n\`\`\`\n`
  );
}

export function formatSpaceMd(scale: SpacingScale): string {
  const table = scale.steps.map((s) => `| \`--space-${s.token}\` | ${s.px}px | ${s.rem}rem |`).join('\n');
  return (
    `# Spacing scale — ${scale.ratioName} (${scale.ratio})\n\n` +
    `Base ${scale.base}px${scale.snap ? ` · snapped to ${scale.snap}px` : ''} · ${scale.steps.length} steps\n\n` +
    `| Token | px | rem |\n| --- | --- | --- |\n${table}\n\n` +
    `\`\`\`css\n${scale.css}\n\`\`\`\n`
  );
}

export function formatGridMd(grid: GridResult): string {
  const table = grid.breakpoints
    .map((b) => `| ${b.name} | ${b.minWidth === 0 ? '0' : `≥ ${b.minWidth}px`} | ${b.columns} | ${b.columnWidth}px |`)
    .join('\n');
  return (
    `# Layout grid\n\n` +
    `| Breakpoint | From | Columns | Column width |\n| --- | --- | --- | --- |\n${table}\n\n` +
    `\`\`\`css\n${grid.css}\n\`\`\`\n`
  );
}
