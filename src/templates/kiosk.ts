/**
 * Kiosk — a shop template: hero with the first product, a priced product grid,
 * a shipping strip and a closing panel.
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
  tone,
  topBar,
  type TemplateInput,
  type TemplateModule,
} from '../kit.js';

const CSS = `
  .hero { display: grid; grid-template-columns: 1.05fr .95fr; gap: clamp(22px, 4vw, 52px); align-items: center; padding: clamp(28px, 5vw, 72px) 0 clamp(28px, 4vw, 56px); }
  .hero h1 { font-size: clamp(2.6rem, 6.4vw, 4.6rem); margin: 0 0 18px; }
  .hero h1 em { font-style: italic; color: color-mix(in oklab, var(--glow) 74%, #fff); }
  .hero .lede { color: var(--muted); max-width: 44ch; margin: 0 0 26px; }
  .price-row { display: flex; gap: 16px; align-items: baseline; margin: 0 0 22px; }
  .price { font-family: var(--serif); font-size: 1.9rem; }
  .price small { font-family: var(--sans); font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); margin-left: 6px; }

  .shot { position: relative; aspect-ratio: 1/.94; border-radius: var(--r-xl); overflow: hidden; }
  .shot-art { position: absolute; inset: 0; background: radial-gradient(120% 110% at 24% 18%, var(--accent), var(--glow-2) 52%, var(--glow) 100%); }
  .shot-art::before { content: ""; position: absolute; inset: 16% 18% 20% 14%; border-radius: 58% 42% 46% 54% / 50% 48% 52% 50%; background: linear-gradient(150deg, rgb(255 255 255 / .5), transparent 62%); filter: blur(2px); animation: morph 18s ease-in-out infinite; }
  .shot-art::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(72deg, rgb(255 255 255 / .12) 0 1px, transparent 1px 16px); opacity: .5; }
  @keyframes morph { 50% { border-radius: 44% 56% 60% 40% / 56% 44% 56% 44%; transform: rotate(6deg); } }
  .shot-tag { position: absolute; left: 16px; bottom: 14px; font-size: .64rem; letter-spacing: .16em; text-transform: uppercase; padding: 5px 11px; border-radius: 99px; background: rgb(0 0 0 / .34); border: 1px solid rgb(255 255 255 / .18); backdrop-filter: blur(8px); }

  .filters { display: flex; gap: 8px; flex-wrap: wrap; margin: 0 0 20px; }
  .filter { font-size: .78rem; padding: 7px 13px; border-radius: 99px; border: 1px solid var(--edge); color: var(--muted); background: rgb(255 255 255 / .04); cursor: pointer; }
  .filter[aria-pressed="true"] { color: var(--ink); border-color: color-mix(in oklab, var(--accent) 60%, transparent); background: rgb(255 255 255 / .09); }

  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(12px, 2vw, 22px); padding-bottom: clamp(28px, 5vw, 64px); }
  .card { border-radius: var(--r-lg); overflow: hidden; transition: transform .6s var(--ease), box-shadow .6s var(--ease); }
  .card:hover { transform: translateY(-6px); box-shadow: 0 46px 90px -60px var(--glow); }
  .card-art { position: relative; aspect-ratio: 1/1; }
  .card-art span { position: absolute; inset: 12%; border-radius: 52% 48% 56% 44% / 52% 44% 56% 48%; background: linear-gradient(150deg, var(--b), var(--a)); filter: blur(1px); }
  .card-art .sheen { position: absolute; inset: 0; border-radius: 0; background: linear-gradient(118deg, rgb(255 255 255 / .3), transparent 40%, transparent 66%, rgb(255 255 255 / .12)); filter: none; }
  .card-body { display: grid; gap: 4px; padding: 14px 16px 16px; border-top: 1px solid var(--hair); }
  .card-body .row { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; }
  .card-body b { font-weight: 500; font-size: .95rem; }
  .card-body .p { font-family: var(--serif); font-size: 1.02rem; }
  .card-body small { color: var(--faint); font-size: .76rem; }

  .strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-bottom: clamp(28px, 5vw, 68px); }
  .strip div { padding: 16px 18px; border-radius: var(--r-md); border: 1px solid var(--hair); background: rgb(255 255 255 / .03); font-size: .86rem; color: var(--muted); }
  .strip b { display: block; color: var(--ink); font-weight: 500; margin-bottom: 3px; font-size: .9rem; }

  .closing { padding: clamp(28px, 5vw, 56px); border-radius: var(--r-xl); text-align: center; position: relative; overflow: hidden; margin-bottom: clamp(40px, 7vw, 88px); }
  .closing h2 { font-size: clamp(1.7rem, 3.6vw, 2.8rem); margin: 0 0 10px; }
  .closing p { color: var(--muted); margin: 0 auto 22px; max-width: 40ch; }
  .closing .scribble { position: absolute; right: 6%; top: 10%; width: 34px; color: var(--accent); opacity: .8; }

  @media (max-width: 900px) { .hero { grid-template-columns: 1fr; } .shot { order: -1; } .grid, .strip { grid-template-columns: 1fr; } .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
`;

export const kiosk: TemplateModule = {
  id: 'kiosk',
  name: 'Kiosk',
  blurb: 'A shop page: hero product, priced grid, shipping strip, closing panel.',
  accent: '#0f766e',
  seed: '#0f766e',
  mood: 'studio',
  fields: [
    { key: 'tagline', label: 'Tagline', type: 'text', default: 'objects for the table, made in small runs' },
    {
      key: 'intro',
      label: 'Intro',
      type: 'longtext',
      default: 'Six pieces a season, thrown and glazed by hand. Everything ships from the workshop within a week.',
      maxLength: 240,
      polishHint: 'two short sentences about what is sold and how it is made',
    },
    {
      key: 'products',
      label: 'Products (one per line: Name | Price | Note)',
      type: 'lines',
      default:
        'Ridge carafe | 96 | stoneware, ash glaze\nCoupe plate | 42 | set of two\nTall tumbler | 34 | smoke glass\nLow bowl | 58 | unglazed foot\nPitcher | 78 | speckled clay\nVessel 07 | 120 | one of nine',
      polishHint: 'five or six products with prices and a three-word material note',
    },
    { key: 'currency', label: 'Currency symbol', type: 'text', default: '$', maxLength: 3 },
    { key: 'shipping', label: 'Shipping note', type: 'text', default: 'Ships in 5 working days · free over 150', maxLength: 60 },
    { key: 'returns', label: 'Returns note', type: 'text', default: '30 days, no questions', maxLength: 40 },
    { key: 'cta', label: 'Button label', type: 'text', default: 'Shop the season', maxLength: 24 },
  ],
  build(input: TemplateInput): string {
    const t = theme(input, kiosk);
    const brand = resolveBrand(input, 'Kiosk');
    const currency = field(kiosk, input, 'currency') || '$';
    const products = rowsField(kiosk, input, 'products', 3);
    const list = products.length ? products : [['Ridge carafe', '96', 'stoneware']];
    const [first] = list;

    const card = (cells: string[], i: number) => {
      const [name, price, note] = cells;
      const a = tone(t.ramp, 4 + (i % 3));
      const b = tone(t.ramp, 8);
      return `<article class="glass card reveal" style="--d:${i * 70}ms;--a:${a.hex};--b:${b.hex}">
        <div class="card-art"><span></span><span class="sheen"></span></div>
        <div class="card-body">
          <div class="row"><b>${escapeHtml(name ?? 'Piece')}</b><span class="p">${escapeHtml(currency)}${escapeHtml(price ?? '—')}</span></div>
          <small>${escapeHtml(note ?? '')}</small>
        </div>
      </article>`;
    };

    const body = `<main id="top">
  <section class="shell hero">
    <div>
      <p class="eyebrow"><i aria-hidden="true"></i>this season</p>
      <h1>${escapeHtml(field(kiosk, input, 'tagline'))}</h1>
      <p class="lede">${escapeHtml(field(kiosk, input, 'intro'))}</p>
      <div class="price-row">
        <span class="price">${escapeHtml(currency)}${escapeHtml(first?.[1] ?? '—')}</span>
        <small>${escapeHtml(first?.[0] ?? '')} — ${escapeHtml(first?.[2] ?? '')}</small>
      </div>
      <a class="btn" href="#shop">${escapeHtml(field(kiosk, input, 'cta'))}</a>
    </div>
    <div class="glass shot reveal" style="--d:120ms" data-tilt>
      <div class="shot-art"></div>
      <span class="shot-tag">${escapeHtml(first?.[0] ?? 'first edition')}</span>
    </div>
  </section>

  <section class="shell" id="shop">
    <div class="filters" aria-hidden="true">
      <span class="filter" aria-pressed="true">All</span>
      <span class="filter" aria-pressed="false">Table</span>
      <span class="filter" aria-pressed="false">Glass</span>
      <span class="filter" aria-pressed="false">One of nine</span>
    </div>
    <div class="grid">${list.slice(0, 6).map(card).join('')}</div>
    <div class="strip">
      <div><b>Shipping</b>${escapeHtml(field(kiosk, input, 'shipping'))}</div>
      <div><b>Returns</b>${escapeHtml(field(kiosk, input, 'returns'))}</div>
      <div><b>Making</b>Small runs, fired in the workshop kiln</div>
    </div>
  </section>

  <section class="shell">
    <div class="glass closing reveal">
      <span class="scribble">${SCRIBBLES.star}</span>
      <h2>The next firing is in two weeks</h2>
      <p>Join the list and you'll see the pieces before they go public.</p>
      <a class="btn" href="#top">${escapeHtml(field(kiosk, input, 'cta'))}</a>
    </div>
  </section>
</main>`;

    return `${head({
      title: `${brand} — ${field(kiosk, input, 'tagline')}`,
      description: field(kiosk, input, 'intro'),
      theme: t,
      extraCss: CSS,
    })}
<body data-mood="${escapeHtml(input.mood ?? kiosk.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${topBar({
  brand,
  links: [
    { href: '#shop', label: 'Shop' },
    { href: '#top', label: 'Making' },
    { href: '#top', label: 'Stockists' },
  ],
  cta: { href: '#shop', label: 'Basket' },
})}
${body}
${siteFooter({ brand, right: field(kiosk, input, 'shipping') })}
${motion({ tilt: t.spec.tilt })}
</body>
</html>`;
  },
};
