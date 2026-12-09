/**
 * Server assembly: tool registration, the design-system prompt, and the
 * reference resource. Transport lives in index.ts so the server can also be
 * mounted in-process (tests, HTTP bridges).
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { registerTools } from './tools.js';

export const SERVER_NAME = 'designkit-mcp';
export const SERVER_VERSION = '0.1.0';

const INSTRUCTIONS = `designkit-mcp is a web-design toolkit.

Workflow that produces a coherent result:
1. \`build_palette\` with the brand seed to get tonal ramps and semantic roles. Read the contrast audit it returns; if pairs fail, re-run with enforce "AAA" or a different seed.
2. \`build_type_scale\` and \`build_spacing_scale\` for rhythm. Keep one ratio family (major-third type + perfect-fourth spacing reads well).
3. \`build_layout_grid\` when the work involves page structure.
4. \`export_design_tokens\` to emit CSS/SCSS/DTCG/Tailwind for the project, and \`render_specimen\` when a human needs to see it.
5. \`audit_contrast\` on any colour pair you did not take from the palette — especially text over images, coloured buttons and alert states.

Rules of thumb:
- Prefer OKLCH values from the tools over inventing hex codes; they are already gamut-mapped.
- WCAG 2.2 is the compliance baseline (4.5:1 body, 3:1 large text and UI). APCA is the readability signal: prefer |Lc| ≥ 60 for body copy and ≥ 45 for 18px+.
- Never place text on a tonal tone below 300 or above 700 without running \`audit_contrast\` first.
- Dark mode is not an inversion: pass mode "dark" so semantic roles re-resolve.`;

const REFERENCE = `# designkit-mcp reference

## Tools
| Tool | Purpose |
| --- | --- |
| build_palette | 11-step OKLCH ramps per hue + contrast-checked semantic roles |
| audit_contrast | WCAG 2.2 + APCA per pair, with a minimal-change accessible replacement |
| build_type_scale | Modular scale with line-height, tracking and fluid clamp() |
| build_spacing_scale | Spacing ladder snapped to a pixel grid |
| build_layout_grid | Container, fluid gutters, per-breakpoint columns, span utilities |
| export_design_tokens | CSS / SCSS / W3C DTCG / Tailwind v4 / JS token output |
| render_specimen | Self-contained HTML style guide |

## Colour model
- Ramps are generated in OKLCH with a fixed perceptual lightness curve, so tone 500 of every hue reads as the same darkness.
- Chroma is reduced per step until the colour fits sRGB, preserving hue instead of clipping channels.
- Semantic roles are resolved from ramps and then nudged in lightness until they meet the requested contrast target.

## Contrast
- WCAG ratio: (L1 + 0.05) / (L2 + 0.05) on relative luminance.
- APCA 0.1.9: sign follows polarity (positive = dark text on light background); |Lc| thresholds depend on font size.
- \`nearestAccessible\` binary-searches lightness away from the background, so the suggested fix is the smallest visible change.
`;

export function createServer(): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { instructions: INSTRUCTIONS },
  );

  registerTools(server);

  server.registerPrompt(
    'design_system',
    {
      title: 'Design a system around a brand colour',
      description: 'Walks the toolkit end to end and returns a token set plus a style guide.',
      argsSchema: {
        seed: z.string().describe('Brand seed colour, e.g. #2563eb'),
        product: z.string().optional().describe('What is being designed, e.g. "developer docs site"'),
        mode: z.enum(['light', 'dark']).optional().describe('Default polarity'),
      },
    },
    (args) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: [
              `Design a complete design system for ${args.product ?? 'a web product'} seeded from ${args.seed}.`,
              '',
              `1. Call build_palette with seed "${args.seed}"${args.mode ? `, mode "${args.mode}"` : ''} and enforce "AA". Report any failing pairs.`,
              '2. Call build_type_scale (major-third) and build_spacing_scale (perfect-fourth, 4px base, snapped to 4).',
              '3. Call build_layout_grid with 12 columns and a 1280px container.',
              '4. Call export_design_tokens with format "css" and summarise the tokens.',
              `5. Call render_specimen and write the HTML to docs/design-system.html.`,
              '',
              'Then summarise: the palette in one sentence, the type ramp, and the three highest-risk contrast pairs.',
            ].join('\n'),
          },
        },
      ],
    }),
  );

  server.registerResource(
    'reference',
    'designkit://reference',
    {
      title: 'designkit-mcp reference',
      description: 'Colour model, contrast definitions and tool table.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: 'text/markdown', text: REFERENCE }],
    }),
  );

  return server;
}
