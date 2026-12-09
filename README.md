# designkit-mcp

**Live demo: https://zapgaming.github.io/designkit-mcp/**

A web design toolkit as an MCP server — plus a CLI that runs the same engine in your terminal and CI.

Colour is generated in **OKLCH**, contrast is measured with **WCAG 2.2 and APCA**, and every palette ships with the proof: a semantic theme whose text roles are *pushed until they pass*, not eyeballed. Type, spacing and grid come out as fluid CSS, and the whole system renders as one self-contained HTML style guide.

```
build_palette           11-step OKLCH ramps + contrast-checked semantic roles
audit_contrast          WCAG 2.2 + APCA per pair, with a minimal-change fix
build_type_scale        Modular scale → fluid clamp() with leading and tracking
build_spacing_scale     Spacing ladder snapped to a pixel grid
build_layout_grid       Container, fluid gutters, per-breakpoint columns
export_design_tokens    CSS · SCSS · W3C DTCG · Tailwind v4 · JS
render_specimen         Self-contained HTML style guide
```

## Install

```bash
npx -y designkit-mcp        # MCP server over stdio
npx -y designkit --help     # the CLI
```

Node 18+.

### Claude Desktop / Cursor / any MCP client

```json
{
  "mcpServers": {
    "designkit": {
      "command": "npx",
      "args": ["-y", "designkit-mcp"]
    }
  }
}
```

The server exposes seven tools, an end-to-end `design_system` prompt, and a `designkit://reference` resource.

## CLI

```bash
# palette + semantic theme + contrast audit
designkit palette --seed "#7c3aed" --scheme triadic

# check the pairs you actually ship
designkit contrast --pair "#999999,#ffffff,body copy" --pair "#111827,#ffffff,headings"

# tokens in every format
designkit tokens --seed "#0f766e" --format all --out tokens/

# a style guide you can send someone
designkit specimen --seed "#2563eb" --title "Ledger" --out docs/design-system.html

# fail CI when a colour pair drifts out of AA
designkit audit --input a11y.json --target 4.5
```

`--json` on any command returns the raw structure.

## Why the numbers are trustworthy

- **OKLCH ramps.** Tone 500 of every hue reads as the same darkness, because the ramp uses a fixed perceptual lightness curve instead of interpolating RGB. Chroma is reduced per step until the colour fits sRGB, so hue survives gamut mapping the way naive channel clipping never does.
- **Contrast enforcement is real.** Semantic roles resolve from the ramp, then walk to the nearest tone (or the nearest lightness, holding hue) that clears the target. `enforce: "AAA"` is a different palette, not a relabel.
- **APCA alongside WCAG.** WCAG is the compliance baseline; APCA is the readability signal. `|Lc| ≥ 60` for body copy is a much better predictor than 4.5:1 for 14px grey text.
- **Dark mode is re-resolved, not inverted.** Roles flip polarity and re-derive; `surface` is not `bg` with a filter on it.

## Reference values

The test suite pins the engine to published data rather than to itself:

| Check | Expected |
| --- | --- |
| `#000` on `#fff` | 21:1 WCAG, Lc 106.04 APCA |
| `#fff` on `#000` | Lc −107.88 |
| `#767676` on white | passes 4.5:1 |
| `#777777` on white | fails 4.5:1 |
| `#ff0000` | `oklch(62.8% 0.2577 29.2)` |

## Development

```bash
npm install
npm test          # 79 unit + integration tests
npm run build
npm run smoke     # speaks JSON-RPC to the built server over stdio
npm run site      # builds the demo site into site/
```

Layout: `src/color.ts` (colour science), `src/palette.ts` (ramps + roles), `src/scale.ts` (type/spacing), `src/grid.ts`, `src/tokens.ts` (serialisers), `src/specimen.ts` (HTML), `src/tools.ts` (MCP surface), `src/cli.ts`.

## Licence

MIT.
