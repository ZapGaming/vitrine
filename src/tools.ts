/**
 * Tool registration. Every handler is a thin adapter over the pure core in
 * color.ts / palette.ts / scale.ts / grid.ts / tokens.ts / specimen.ts.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { SCHEMES, buildPalette, TONE_STOPS } from './palette.js';
import { buildSpacingScale, buildTypeScale, SPACING_RATIOS, TYPE_RATIOS } from './scale.js';
import { buildGrid } from './grid.js';
import { serialise, TOKEN_FORMATS, type TokenFormat } from './tokens.js';
import { renderSpecimen } from './specimen.js';
import { auditPairs, formatContrastMd, formatGridMd, formatPaletteMd, formatSpaceMd } from './format.js';
import { formatTypeMd } from './format.js';

const text = (body: string) => ({ content: [{ type: 'text' as const, text: body }] });

const typeRatioKeys = Object.keys(TYPE_RATIOS) as [keyof typeof TYPE_RATIOS, ...Array<keyof typeof TYPE_RATIOS>];
const spacingRatioKeys = Object.keys(SPACING_RATIOS) as [
  keyof typeof SPACING_RATIOS,
  ...Array<keyof typeof SPACING_RATIOS>,
];

const ratioSchema = z
  .union([z.enum(typeRatioKeys), z.number().min(1).max(2.5)])
  .default('major-third')
  .describe(
    'Named modular ratio (minor-third, major-third, perfect-fourth, golden-ratio, ...) or a number between 1 and 2.5.',
  );

const spacingRatioSchema = z
  .union([z.enum(spacingRatioKeys), z.number().min(1).max(2.5)])
  .default('perfect-fourth')
  .describe('Named ratio for the spacing ladder, or a number between 1 and 2.5. Use 1 for a flat 4px/8px grid.');

const enforceSchema = z
  .enum(['none', 'AA', 'AAA'])
  .default('AA')
  .describe('Minimum contrast enforced on text roles. "none" keeps the raw ramp tones.');

const modeSchema = z
  .enum(['light', 'dark'])
  .default('light')
  .describe('Which polarity the semantic roles resolve for.');

async function maybeWrite(path: string | undefined, contents: string): Promise<string | undefined> {
  if (!path) return undefined;
  const abs = resolve(path);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, contents, 'utf8');
  return abs;
}

export function registerTools(server: McpServer): void {
  /* ---------------------------------------------------------- build_palette */

  server.registerTool(
    'build_palette',
    {
      title: 'Build a colour palette',
      description:
        'Generate an 11-step OKLCH tonal ramp per hue plus a contrast-checked semantic theme (bg, text, primary, borders, on-primary). ' +
        'Use any time you need brand colours, a dark-mode variant, or proof that a palette is actually accessible.',
      inputSchema: {
        seed: z.string().describe('Brand seed colour: hex (#2563eb), rgb(), hsl() or oklch().'),
        scheme: z
          .enum(SCHEMES)
          .default('analogous')
          .describe('Harmony rule used to derive additional hue ramps from the seed.'),
        mode: modeSchema,
        enforce: enforceSchema,
        neutralSeed: z
          .string()
          .optional()
          .describe('Optional seed for the neutral ramp. Defaults to a low-chroma tint of the brand hue.'),
        extraSeeds: z
          .record(z.string(), z.string())
          .optional()
          .describe('Extra named ramps, e.g. {"success": "#16a34a", "danger": "#dc2626"}.'),
        saturation: z
          .number()
          .min(0)
          .max(2)
          .default(1)
          .describe('Chroma multiplier for every ramp. 0 gives a greyscale system.'),
      },
    },
    async (args) => {
      try {
        const palette = buildPalette({
          seed: args.seed,
          scheme: args.scheme,
          mode: args.mode,
          enforce: args.enforce,
          saturation: args.saturation,
          ...(args.neutralSeed ? { neutralSeed: args.neutralSeed } : {}),
          ...(args.extraSeeds ? { extraSeeds: args.extraSeeds } : {}),
        });
        return text(
          formatPaletteMd(palette, {
            seed: args.seed,
            enforce: args.enforce,
            saturation: args.saturation,
          }),
        );
      } catch (err) {
        return { ...text(`build_palette failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* -------------------------------------------------------- audit_contrast */

  server.registerTool(
    'audit_contrast',
    {
      title: 'Audit text contrast',
      description:
        'Check foreground/background pairs against WCAG 2.2 (AA/AAA, normal and large text) and APCA, and get a ' +
        'minimal-change accessible replacement for every failing colour. Run before shipping any text-on-surface combination.',
      inputSchema: {
        pairs: z
          .array(
            z.object({
              foreground: z.string().describe('Text colour: hex, rgb(), hsl() or oklch().'),
              background: z.string().describe('Background colour.'),
              label: z.string().optional().describe('What this pair is, e.g. "nav link on surface".'),
              fontSize: z.number().min(8).max(200).default(16).describe('Text size in px, used for APCA guidance.'),
            }),
          )
          .min(1)
          .describe('Colour pairs to check.'),
        target: z
          .number()
          .min(1)
          .max(21)
          .default(4.5)
          .describe('Required WCAG ratio for the suggested fix: 4.5 AA body, 7 AAA body, 3 large text and UI.'),
      },
    },
    async (args) => {
      try {
        return text(formatContrastMd(auditPairs(args.pairs, args.target), args.target));
      } catch (err) {
        return { ...text(`audit_contrast failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* ------------------------------------------------------ build_type_scale */

  server.registerTool(
    'build_type_scale',
    {
      title: 'Build a type scale',
      description:
        'Build a modular typographic scale with paired line-height and letter-spacing, emitted as fluid clamp() CSS custom ' +
        'properties. Use for headings, body text, and any redesign that needs a coherent vertical rhythm.',
      inputSchema: {
        baseSize: z.number().min(8).max(40).default(16).describe('Base body size in px.'),
        ratio: ratioSchema,
        below: z.number().int().min(0).max(4).default(2).describe('Steps below the base size.'),
        above: z.number().int().min(1).max(8).default(5).describe('Steps above the base size.'),
        fluid: z
          .boolean()
          .default(true)
          .describe('Emit clamp() with viewport interpolation instead of a fixed rem value.'),
        minViewport: z.number().min(240).max(1200).default(360).describe('Small viewport in px for fluid scaling.'),
        maxViewport: z
          .number()
          .min(480)
          .max(2560)
          .default(1280)
          .describe('Large viewport in px for fluid scaling.'),
        fluidFloor: z
          .number()
          .min(0.5)
          .max(1)
          .default(0.8)
          .describe('Fraction of the size used at the small viewport (0.8 = 80%).'),
      },
    },
    async (args) => {
      try {
        const scale = buildTypeScale({
          baseSize: args.baseSize,
          ratio: args.ratio,
          below: args.below,
          above: args.above,
          fluid: args.fluid,
          minViewport: args.minViewport,
          maxViewport: args.maxViewport,
          fluidFloor: args.fluidFloor,
        });
        return text(formatTypeMd(scale, { fluid: args.fluid, fluidFloor: args.fluidFloor }));
      } catch (err) {
        return { ...text(`build_type_scale failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* --------------------------------------------------- build_spacing_scale */

  server.registerTool(
    'build_spacing_scale',
    {
      title: 'Build a spacing scale',
      description:
        'Generate a spacing ladder (padding, margin, gap) from a base unit and ratio, optionally snapped to a pixel grid. ' +
        'Returns CSS custom properties ready to paste into :root.',
      inputSchema: {
        base: z.number().min(1).max(16).default(4).describe('Base spacing unit in px.'),
        ratio: spacingRatioSchema,
        steps: z.number().int().min(3).max(16).default(10).describe('Number of steps above the base unit.'),
        snap: z
          .number()
          .min(0)
          .max(16)
          .default(4)
          .describe('Snap every step to a multiple of this many px. 0 disables snapping.'),
      },
    },
    async (args) => {
      try {
        const scale = buildSpacingScale({
          base: args.base,
          ratio: args.ratio,
          steps: args.steps,
          snap: args.snap,
        });
        return text(formatSpaceMd(scale));
      } catch (err) {
        return { ...text(`build_spacing_scale failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* ------------------------------------------------------- build_layout_grid */

  server.registerTool(
    'build_layout_grid',
    {
      title: 'Build a responsive grid',
      description:
        'Produce container and grid CSS: fluid gutters and margins, per-breakpoint column counts, and span utilities. ' +
        'Use when laying out pages, dashboards or marketing sections that must stay aligned across viewports.',
      inputSchema: {
        columns: z.number().int().min(1).max(24).default(12).describe('Columns at the largest breakpoint.'),
        maxWidth: z.number().int().min(320).max(2560).default(1280).describe('Container max width in px.'),
        gutter: z.number().int().min(0).max(96).default(24).describe('Gutter in px at the largest viewport.'),
        margin: z.number().int().min(0).max(96).default(24).describe('Page margin in px at the largest viewport.'),
        breakpoints: z
          .record(z.string(), z.number().int().min(320).max(3840))
          .optional()
          .describe('Breakpoint name -> min-width px. Defaults to { sm: 640, md: 768, lg: 1024, xl: 1280 }.'),
        responsive: z
          .record(z.string(), z.number().int().min(1).max(24))
          .optional()
          .describe('Breakpoint name -> column count. Defaults to { base: 4, sm: 8, md: 8, lg: 12, xl: 12 }.'),
      },
    },
    async (args) => {
      try {
        const grid = buildGrid({
          columns: args.columns,
          maxWidth: args.maxWidth,
          gutter: args.gutter,
          margin: args.margin,
          ...(args.breakpoints ? { breakpoints: args.breakpoints } : {}),
          ...(args.responsive ? { responsive: args.responsive } : {}),
        });
        return text(formatGridMd(grid));
      } catch (err) {
        return { ...text(`build_layout_grid failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* ---------------------------------------------------- export_design_tokens */

  server.registerTool(
    'export_design_tokens',
    {
      title: 'Export a full design-token set',
      description:
        'One call that returns a complete, consistent token set — colours, type, spacing and grid — serialised as CSS custom ' +
        'properties, SCSS, W3C DTCG JSON, Tailwind v4 @theme, or a JS module. Optionally writes the files to disk.',
      inputSchema: {
        seed: z.string().describe('Brand seed colour.'),
        scheme: z.enum(SCHEMES).default('analogous').describe('Harmony rule for accent ramps.'),
        mode: modeSchema,
        enforce: enforceSchema,
        typeRatio: ratioSchema,
        baseSize: z.number().min(8).max(40).default(16).describe('Base font size in px.'),
        spacingBase: z.number().min(1).max(16).default(4).describe('Base spacing unit in px.'),
        columns: z.number().int().min(1).max(24).default(12).describe('Grid columns at the largest breakpoint.'),
        format: z.enum(TOKEN_FORMATS).default('css').describe('Output format. "all" returns every format.'),
        path: z
          .string()
          .optional()
          .describe('Optional file path to write the primary output to, e.g. src/styles/tokens.css.'),
        extraSeeds: z.record(z.string(), z.string()).optional().describe('Extra named ramps, e.g. {"success": "#16a34a"}.'),
      },
    },
    async (args) => {
      try {
        const extra = args.extraSeeds ? { extraSeeds: args.extraSeeds } : {};
        const light = buildPalette({
          seed: args.seed,
          scheme: args.scheme,
          mode: 'light',
          enforce: args.enforce,
          ...extra,
        });
        const dark =
          args.mode === 'dark'
            ? null
            : buildPalette({
                seed: args.seed,
                scheme: args.scheme,
                mode: 'dark',
                enforce: args.enforce,
                ...extra,
              });

        const type = buildTypeScale({ baseSize: args.baseSize, ratio: args.typeRatio });
        const space = buildSpacingScale({ base: args.spacingBase, snap: 4 });
        const grid = buildGrid({ columns: args.columns });

        const files = serialise(args.format as TokenFormat, {
          colors: args.mode === 'dark' ? (dark ?? light).semantic : light.semantic,
          type,
          space,
          gridCss: grid.css,
          ...(args.mode === 'light' && dark ? { darkColors: dark.semantic } : {}),
        });

        const written: string[] = [];
        if (args.path) {
          const abs = await maybeWrite(args.path, Object.values(files)[0] ?? '');
          if (abs) written.push(abs);
        }

        const blocks = Object.entries(files)
          .map(([name, body]) => {
            const lang =
              name === 'js' || name === 'tailwind' ? 'js' : name === 'dtcg' ? 'json' : name === 'scss' ? 'scss' : 'css';
            return `## ${name}\n\n\`\`\`${lang}\n${body}\n\`\`\``;
          })
          .join('\n\n');

        return text(
          `# Design tokens\n\n` +
            `Seed \`${args.seed}\` · ${args.scheme} · ${args.mode} mode · enforce ${args.enforce} · type ${type.ratioName} ${type.ratio} · spacing ${space.base}px · ${args.columns}-col grid\n\n` +
            (written.length ? `Written to \`${written[0]}\`\n\n` : '') +
            blocks +
            '\n',
        );
      } catch (err) {
        return { ...text(`export_design_tokens failed: ${(err as Error).message}`), isError: true };
      }
    },
  );

  /* -------------------------------------------------------- render_specimen */

  server.registerTool(
    'render_specimen',
    {
      title: 'Render an HTML style guide',
      description:
        'Generate a complete, self-contained HTML style guide: colour ramps, semantic roles, contrast audit, type ramp, ' +
        'spacing ladder, grid demo and copy-paste tokens. Use to show a design system to a human or attach it to a review.',
      inputSchema: {
        seed: z.string().describe('Brand seed colour.'),
        scheme: z.enum(SCHEMES).default('analogous').describe('Harmony rule for accent ramps.'),
        mode: modeSchema,
        enforce: enforceSchema,
        title: z.string().max(120).default('Design System').describe('Title shown on the page.'),
        typeRatio: ratioSchema,
        baseSize: z.number().min(8).max(40).default(16).describe('Base font size in px.'),
        spacingBase: z.number().min(1).max(16).default(4).describe('Base spacing unit in px.'),
        includeType: z.boolean().default(true).describe('Include the type-scale section.'),
        includeSpacing: z.boolean().default(true).describe('Include the spacing section.'),
        includeGrid: z.boolean().default(true).describe('Include the grid section.'),
        includeTokens: z.boolean().default(true).describe('Include the CSS token block.'),
        extraSeeds: z.record(z.string(), z.string()).optional().describe('Extra named ramps, e.g. {"success": "#16a34a"}.'),
        path: z
          .string()
          .optional()
          .describe('Optional file path to write the HTML to, e.g. docs/design-system.html.'),
      },
    },
    async (args) => {
      try {
        const palette = buildPalette({
          seed: args.seed,
          scheme: args.scheme,
          mode: args.mode,
          enforce: args.enforce,
          ...(args.extraSeeds ? { extraSeeds: args.extraSeeds } : {}),
        });
        const type = args.includeType ? buildTypeScale({ baseSize: args.baseSize, ratio: args.typeRatio }) : undefined;
        const space = args.includeSpacing ? buildSpacingScale({ base: args.spacingBase, snap: 4 }) : undefined;
        const grid = args.includeGrid ? buildGrid() : undefined;
        const tokensCss = args.includeTokens
          ? serialise('css', {
              colors: palette.semantic,
              ...(type ? { type } : {}),
              ...(space ? { space } : {}),
              ...(grid ? { gridCss: grid.css } : {}),
            }).css
          : undefined;

        const html = renderSpecimen({
          palette,
          ...(type ? { type } : {}),
          ...(space ? { space } : {}),
          ...(grid ? { grid } : {}),
          ...(tokensCss ? { tokensCss } : {}),
          title: args.title,
        });

        const written = await maybeWrite(args.path, html);
        const failing = palette.audit.filter((a) => !a.pass);

        return text(
          `# Style guide rendered\n\n` +
            `- Seed \`${args.seed}\` · ${palette.scheme} · ${palette.mode} mode\n` +
            `- ${Object.keys(palette.ramps).length} ramps × ${TONE_STOPS.length} tones, ${palette.semantic.length} semantic roles\n` +
            `- Contrast: ${palette.audit.length - failing.length}/${palette.audit.length} audited pairs pass${failing.length ? ` (failing: ${failing.map((f) => f.pair).join(', ')})` : ''}\n` +
            `- Size: ${(html.length / 1024).toFixed(1)} KB, self-contained (no assets, no network)\n` +
            (written ? `- Written to \`${written}\`\n` : '') +
            `\nThe HTML follows. Write it to a .html file and open it, or attach it to a review.\n\n` +
            `\`\`\`html\n${html}\n\`\`\`\n`,
        );
      } catch (err) {
        return { ...text(`render_specimen failed: ${(err as Error).message}`), isError: true };
      }
    },
  );
}
