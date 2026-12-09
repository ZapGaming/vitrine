/**
 * Ledger — an editorial template: masthead, a lead story, a numbered index and
 * a subscribe panel. Built for journals, newsletters and long-form studios.
 */

import {
  SCRIBBLES,
  escapeHtml,
  field,
  head,
  motion,
  resolveBrand,
  rowsField,
  siteFooter,
  theme,
  topBar,
  type TemplateInput,
  type TemplateModule,
} from '../kit.js';

const CSS = `
  .masthead { padding: clamp(28px, 5vw, 64px) 0 clamp(20px, 3vw, 36px); }
  .masthead .name {
    font-size: clamp(3rem, 11vw, 8rem); line-height: .84; margin: 0;
    background: linear-gradient(96deg, #fff 8%, color-mix(in oklab, var(--glow) 70%, #fff) 62%, var(--accent) 96%);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  .masthead .meta {
    display: flex; flex-wrap: wrap; gap: 10px 26px; align-items: baseline;
    justify-content: space-between; margin-top: 18px; font-size: .78rem;
    letter-spacing: .12em; text-transform: uppercase; color: var(--faint);
  }
  .masthead .rule { color: var(--accent); opacity: .7; margin-top: 6px; }
  .masthead .rule svg { width: 100%; height: 12px; }

  .lead { display: grid; grid-template-columns: 1.35fr .65fr; gap: clamp(20px, 4vw, 44px); padding: clamp(20px, 4vw, 48px) 0; }
  .lead h1 { font-size: clamp(2rem, 4.6vw, 3.5rem); margin: 0 0 18px; }
  .lead .standfirst { color: var(--muted); font-size: 1.06rem; max-width: 46ch; margin: 0 0 22px; }
  .lead .byline { font-size: .78rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); display: flex; gap: 14px; align-items: center; }
  .lead .byline span { width: 34px; height: 1px; background: var(--hair); }
  .notes { padding: 22px; border-radius: var(--r-lg); align-self: start; }
  .notes h2 { font-family: var(--sans); font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); margin: 0 0 14px; font-weight: 600; }
  .notes ol { list-style: none; counter-reset: n; margin: 0; padding: 0; display: grid; gap: 12px; }
  .notes li { counter-increment: n; display: grid; grid-template-columns: 24px 1fr; gap: 10px; font-size: .9rem; color: var(--muted); }
  .notes li::before { content: counter(n, decimal-leading-zero); font-family: var(--serif); color: var(--faint); font-size: .95rem; }

  .index { padding: clamp(20px, 4vw, 44px) 0; }
  .index h2 { font-family: var(--sans); font-size: .68rem; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); margin: 0 0 8px; font-weight: 600; }
  .index ul { list-style: none; margin: 0; padding: 0; }
  .index li { border-top: 1px solid var(--hair); }
  .index a { display: grid; grid-template-columns: 56px 1fr auto; gap: 16px; align-items: baseline; padding: 16px 4px; transition: color .3s var(--ease), padding-left .4s var(--ease); }
  .index a:hover { color: var(--accent); padding-left: 10px; }
  .index .n { font-family: var(--serif); color: var(--faint); font-size: 1.05rem; }
  .index .t { font-family: var(--serif); font-size: clamp(1.1rem, 2.1vw, 1.5rem); }
  .index .k { font-size: .72rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }

  .subscribe { margin: clamp(24px, 5vw, 56px) 0 clamp(48px, 8vw, 96px); padding: clamp(24px, 4vw, 44px); border-radius: var(--r-xl); display: grid; gap: 14px; position: relative; overflow: hidden; }
  .subscribe h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0; }
  .subscribe p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 42ch; }
  .subscribe form { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px; }
  .subscribe input {
    font: inherit; font-size: .9rem; color: var(--ink); padding: 12px 16px; border-radius: 999px;
    background: rgb(255 255 255 / .06); border: 1px solid var(--edge); min-width: min(280px, 100%); outline: none;
  }
  .subscribe input:focus { border-color: color-mix(in oklab, var(--accent) 60%, transparent); }
  .subscribe .glow { position: absolute; inset: -50% -10%; z-index: -1; background: radial-gradient(circle at 30% 40%, color-mix(in oklab, var(--glow) 55%, transparent), transparent 62%); filter: blur(30px); animation: breathe 12s ease-in-out infinite; }
  @keyframes breathe { 50% { transform: scale(1.12); opacity: .85; } }

  @media (max-width: 820px) { .lead { grid-template-columns: 1fr; } .index a { grid-template-columns: 40px 1fr; } .index .k { display: none; } }
`;

export const ledger: TemplateModule = {
  id: 'ledger',
  name: 'Ledger',
  blurb: 'An editorial page: masthead, lead story, numbered index, subscribe panel.',
  accent: '#4f6df5',
  seed: '#4f6df5',
  mood: 'dawn',
  fields: [
    { key: 'tagline', label: 'Tagline', type: 'text', default: 'notes on craft and material' },
    { key: 'issue', label: 'Issue line', type: 'text', default: 'Issue 04 · Winter', maxLength: 40 },
    {
      key: 'leadTitle',
      label: 'Lead headline',
      type: 'text',
      default: 'What a surface owes the light',
      maxLength: 90,
      polishHint: 'a headline with a concrete noun and a claim, 4–8 words',
    },
    {
      key: 'leadExcerpt',
      label: 'Lead standfirst',
      type: 'longtext',
      default:
        'On glass as a material rather than an effect: how a hundred years of shopfronts taught us to read transparency, and what that still asks of an interface.',
      maxLength: 300,
      polishHint: 'a standfirst of 25–45 words that promises the argument without giving it away',
    },
    {
      key: 'articles',
      label: 'Index (one per line: Title | Section)',
      type: 'lines',
      default:
        'The weight of a border | Craft\nColour that survives the print proof | Colour\nNotes on drawing by hand, badly | Process\nA short defence of the fold | Interface',
      polishHint: 'four to six titles with short section labels, same format',
    },
    { key: 'subscribeTitle', label: 'Subscribe headline', type: 'text', default: 'Four issues a year, no filler', maxLength: 60 },
    { key: 'email', label: 'Contact email', type: 'text', default: '' },
  ],
  build(input: TemplateInput): string {
    const t = theme(input, ledger);
    const brand = resolveBrand(input, 'Ledger');
    const rows = rowsField(ledger, input, 'articles', 2);
    const articles = rows.length
      ? rows
      : [
          ['The weight of a border', 'Craft'],
          ['Colour that survives the print proof', 'Colour'],
        ];

    const body = `<main id="top">
  <section class="shell masthead">
    <p class="eyebrow"><i aria-hidden="true"></i>${escapeHtml(field(ledger, input, 'issue'))}</p>
    <h1 class="name">${escapeHtml(brand)}</h1>
    <div class="rule">${SCRIBBLES.rule}</div>
    <div class="meta">
      <span>${escapeHtml(field(ledger, input, 'tagline'))}</span>
      <span>${articles.length} pieces · quarterly</span>
    </div>
  </section>

  <section class="shell lead">
    <article class="reveal">
      <h1>${escapeHtml(field(ledger, input, 'leadTitle'))}</h1>
      <p class="standfirst">${escapeHtml(field(ledger, input, 'leadExcerpt'))}</p>
      <p class="byline"><span aria-hidden="true"></span>Words by the editors</p>
    </article>
    <aside class="glass notes reveal" style="--d:120ms">
      <h2>In this issue</h2>
      <ol>${articles
        .slice(1)
        .map(([, section, title]) => `<li>${escapeHtml(section || title || 'Notes')}</li>`)
        .join('')}</ol>
    </aside>
  </section>

  <section class="shell index">
    <h2>Index</h2>
    <ul>
      ${articles
        .map(
          ([title, section], i) =>
            `<li class="reveal" style="--d:${i * 60}ms"><a href="#top"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${escapeHtml(title ?? 'Untitled')}</span><span class="k">${escapeHtml(section ?? '')}</span></a></li>`,
        )
        .join('')}
    </ul>
  </section>

  <section class="shell">
    <div class="glass subscribe reveal">
      <div class="glow" aria-hidden="true"></div>
      <h2>${escapeHtml(field(ledger, input, 'subscribeTitle'))}</h2>
      <p>One email when an issue lands. No tracking pixels, no forwarding.</p>
      <form onsubmit="event.preventDefault();this.querySelector('button').textContent='Subscribed';">
        <input type="email" placeholder="you@studio.com" aria-label="Email" required>
        <button class="btn" type="submit">Subscribe</button>
      </form>
    </div>
  </section>
</main>`;

    return `${head({
      title: `${brand} — ${field(ledger, input, 'tagline')}`,
      description: field(ledger, input, 'leadExcerpt'),
      theme: t,
      extraCss: CSS,
    })}
<body data-mood="${escapeHtml(input.mood ?? ledger.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${topBar({
  brand,
  links: [
    { href: '#top', label: 'Issue' },
    { href: '#top', label: 'Archive' },
    { href: '#top', label: 'About' },
  ],
  cta: { href: '#top', label: 'Subscribe' },
})}
${body}
${siteFooter({ brand, note: `${t.palette.mode} · ${input.mood ?? ledger.mood}` })}
${motion({ tilt: t.spec.tilt })}
</body>
</html>`;
  },
};
