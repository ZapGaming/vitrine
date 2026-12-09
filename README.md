# Vitrine

**A website builder for glass, light and slow motion.**

Live studio: **https://zapgaming.github.io/vitrine/studio.html** · Examples and docs: **https://zapgaming.github.io/vitrine/**

Pick one of five templates, fill in the brief, and let a model rewrite the copy for your business.
Everything else — the OKLCH colour ramp, the WCAG-checked contrast, the fluid type scale, the glass,
the curves and the hand-drawn marks — comes from one engine and one seed colour.

The output is **one self-contained HTML file**. No framework, no build step, no external requests
except an optional font.

---

## The studio

Open the studio and the page rebuilds as you type.

1. **Template** — atelier, ledger, kiosk, folio or salon. Each is a separate module with its own
   fields, layout and copy; switching one replaces the whole form.
2. **Brief** — brand, tagline, seed colour, mood (`dusk`, `dawn`, `studio`, `mineral`, `noir`).
3. **Options** — the fields the template declares: short text, long text, `lines` lists
   (`Name | Price | Note`) and toggles. Nothing is hard-coded in the UI; it is rendered from each
   module's schema.
4. **Polish** — send the brief to a model and get the copy rewritten for your business. You see
   exactly which fields changed, and only prose comes back — never structure, colour or layout.
5. **Export** — download the HTML, or copy the equivalent CLI command.

## The five templates

| Id | Shape | Fields |
| --- | --- | --- |
| `atelier` | Studio site: stacked glass panes, work grid, story, contact | tagline, intro, email, cta, 3 section toggles |
| `ledger` | Editorial page: masthead, lead story, numbered index, subscribe | tagline, issue, lead title, standfirst, index rows, subscribe |
| `kiosk` | Shop page: hero product, priced grid, shipping strip | tagline, intro, products, currency, shipping, returns, cta |
| `folio` | Portfolio: oversized name, alternating cases, contact strip | tagline, intro, disciplines, projects, email |
| `salon` | Events programme: season rows, booking panel, details | tagline, intro, venue, address, events, cta, note |

## The CLI

The studio and the CLI share one engine, so the preview *is* the output.

```bash
git clone https://github.com/ZapGaming/vitrine && cd vitrine
npm install && npm run build && npm link   # puts `vitrine` on your PATH

vitrine templates                      # ids, fields and defaults
vitrine build --template ledger --brand "Ledger Review" --seed "#4f6df5" --out index.html

# set any field the template declares
vitrine build --template kiosk --brand "Clay and Ash" \
  --set 'products=Ridge carafe | 96 | ash glaze|Coupe plate | 42 | set of two' \
  --set currency=£ --out index.html

# let a model rewrite the copy, then build from the saved spec
vitrine polish --template kiosk --brand "Clay and Ash" \
  --provider pollinations --out site.json --html index.html
vitrine build --spec site.json --out index.html
```

| Command | What it does |
| --- | --- |
| `build` | Generate a site (`--template --brand --tagline --seed --mood --set --spec --out`) |
| `templates` | List templates and their fields (`--json`) |
| `polish` | Ask a model to rewrite the copy (`--provider --key --model --out --html`) |
| `palette` | Tonal ramps, semantic roles and a contrast audit for a seed |
| `contrast` | Check pairs against WCAG 2.2 and APCA, with the smallest fix |
| `type` / `space` / `grid` | The scales the templates are built on, as CSS |
| `tokens` | Export CSS, SCSS, W3C DTCG, Tailwind v4 or a JS module |
| `audit` | Fail CI when a colour pair drifts out of AA |
| `moods` | List the atmospheres |

> Not on npm yet: clone and `npm link` as above, or run `node dist/cli.js build …`.

## Providers, and what "free" actually means

The model step is a small provider abstraction. It is not all equally free, so here is the truth of
what I measured on 2026-12-09:

| Provider | Key | Status |
| --- | --- | --- |
| `pollinations` | none | **Works anonymously.** `POST https://text.pollinations.ai/openai`, CORS open to `*`, so it runs from the browser. This is the default. |
| `zen` | required | OpenCode Zen. Its `-free` models answer `429 FreeUsageLimitError` ("Free models work in OpenCode…") to anything that is not the official OpenCode client; only `GET /zen/v1/models` is open anonymously. Wired in with a Console key, and the error is surfaced verbatim rather than hidden. |
| `offline` | none | No network. Tidies whitespace, separators and stray punctuation; invents nothing. |

Whatever the provider returns is parsed and then **sanitised**: markup stripped, unknown keys
dropped, `lines` fields normalised, every value clamped to its field limit, and anything that would
change structure rejected. A hostile reply is a no-op, not an XSS.

## How the design engine works

| Layer | How it is made |
| --- | --- |
| Colour | OKLCH ramp on a fixed perceptual lightness curve; chroma reduced per step until it fits sRGB, so hue survives instead of clipping |
| Contrast | Semantic roles walk to the nearest tone that clears the target; a button that can satisfy neither white nor black moves itself |
| Type | Modular scale with paired line-height and tracking, emitted as fluid `clamp()` |
| Glass | Layered translucency, `backdrop-filter`, hairline highlight, inner top edge, gradient sheen in `screen` blend |
| Curves | Radii from 16px to 44px, organic `border-radius` blobs, conic-lit orbs |
| Light | Three drifting radial gradients, 5% grain in `overlay`, a vignette that keeps edges quiet |
| Motion | Scroll reveals via `IntersectionObserver`, pointer tilt, marquee, sheen sweeps — all disabled under `prefers-reduced-motion`, and content renders without JS |

## Example sites

Five builds, one per template, all in [`site/`](site/) and all generated by this repository:

| Page | Template | Mood | Seed |
| --- | --- | --- | --- |
| Ninefold | atelier | dusk | `#c2703f` |
| Ledger Review | ledger | dawn | `#4f6df5` |
| Clay and Ash | kiosk | studio | `#0f766e` |
| Halcyon Studio | folio | noir | `#b0176b` |
| The Glass Room | salon | mineral | `#8b5cf6` |

## Development

```bash
npm install
npm test         # 135 tests: colour science, palettes, scales, templates, polish, tokens
npm run build
npm run smoke    # builds all five templates, exercises polish, proves the contrast gate fails
npm run serve    # static server for site/ on :8130
npm run studio-check -- http://127.0.0.1:8130/studio.html   # drives the studio in headless Chrome
npm run pages    # rebuild the bundle and every example site
```

`studio-check` is the honest check on behaviour, not vibes: it clicks through all five templates,
asserts fields and previews change, runs the offline polish, and feeds the sanitiser a hostile reply
(`<img onerror=…>`, an unknown key, a 400-character overflow) to confirm none of it lands.
`scripts/inspect.mjs` does the same for layout — console errors, overflow, iframe sizing and the
lowest measured text contrast on any page.

Layout: `src/color.ts` (colour science), `src/palette.ts` (ramps and roles), `src/scale.ts`
(type and spacing), `src/grid.ts`, `src/kit.ts` (the shared template kit), `src/templates/*`
(one module per template), `src/polish.ts` (providers, prompts, sanitising), `src/tokens.ts`
(serialisers), `src/site.ts` (the atelier generator), `src/cli.ts`.

## Licence

MIT.
