/**
 * Salon — an events template: a season of dated rows, a booking panel and the
 * practical details, set like a printed programme.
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
  .bill { display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(20px, 4vw, 52px); align-items: center; padding: clamp(30px, 5vw, 76px) 0 clamp(26px, 4vw, 48px); }
  .bill h1 { font-size: clamp(2.6rem, 6.6vw, 4.8rem); margin: 0 0 16px; }
  .bill h1 em { font-style: italic; color: color-mix(in oklab, var(--glow) 72%, #fff); }
  .bill p { color: var(--muted); max-width: 40ch; margin: 0 0 24px; }
  .venue { padding: 22px; border-radius: var(--r-lg); display: grid; gap: 10px; }
  .venue .k { font-size: .66rem; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); }
  .venue .v { font-family: var(--serif); font-size: 1.06rem; }
  .venue .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); display: inline-block; margin-right: 8px; box-shadow: 0 0 0 4px color-mix(in oklab, var(--accent) 18%, transparent); }

  .season { padding-bottom: clamp(28px, 5vw, 64px); }
  .season-head { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin-bottom: 10px; }
  .season-head h2 { font-size: clamp(1.3rem, 2.6vw, 1.9rem); margin: 0; }
  .season-head span { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); }
  .rows { list-style: none; margin: 0; padding: 0; }
  .rows li { border-top: 1px solid var(--hair); }
  .rows li:last-child { border-bottom: 1px solid var(--hair); }
  .rows a { display: grid; grid-template-columns: 110px 1fr 90px 32px; gap: 14px; align-items: center; padding: 18px 6px; transition: padding-left .45s var(--ease), color .3s var(--ease); }
  .rows a:hover { padding-left: 14px; color: var(--accent); }
  .rows .when { font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); }
  .rows .what { font-family: var(--serif); font-size: clamp(1.05rem, 2vw, 1.35rem); }
  .rows .time { font-size: .8rem; color: var(--muted); text-align: right; }
  .rows .go { justify-self: end; color: var(--faint); }
  .rows a:hover .go { color: var(--accent); transform: translateX(3px); }
  .rows .go { transition: transform .4s var(--ease), color .3s var(--ease); }

  .book { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px, 3vw, 36px); padding: clamp(24px, 4vw, 46px); border-radius: var(--r-xl); margin-bottom: clamp(40px, 7vw, 90px); position: relative; overflow: hidden; }
  .book h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0 0 8px; }
  .book p { color: var(--muted); margin: 0 0 18px; font-size: .92rem; }
  .book form { display: grid; gap: 10px; align-content: start; }
  .book label { display: grid; gap: 5px; font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); }
  .book input, .book select {
    font: inherit; font-size: .9rem; color: var(--ink); padding: 11px 14px; border-radius: 12px;
    background: rgb(255 255 255 / .06); border: 1px solid var(--edge); outline: none; width: 100%;
  }
  .book input:focus, .book select:focus { border-color: color-mix(in oklab, var(--accent) 60%, transparent); }
  .book select option { background: #141215; }
  .book .fine { font-size: .74rem; color: var(--faint); margin: 4px 0 0; }
  .book .scribble { position: absolute; right: 4%; top: 8%; width: 90px; color: var(--accent); opacity: .55; }

  .details { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding-bottom: clamp(30px, 5vw, 70px); }
  .details div { padding: 16px 18px; border-radius: var(--r-md); border: 1px solid var(--hair); background: rgb(255 255 255 / .03); font-size: .86rem; color: var(--muted); }
  .details b { display: block; color: var(--ink); font-weight: 500; margin-bottom: 4px; font-size: .88rem; }

  @media (max-width: 900px) { .bill, .book { grid-template-columns: 1fr; } .rows a { grid-template-columns: 90px 1fr; } .rows .time, .rows .go { display: none; } .details { grid-template-columns: 1fr; } }
`;

export const salon: TemplateModule = {
  id: 'salon',
  name: 'Salon',
  blurb: 'An events programme: a season of dated rows, booking panel, practical details.',
  accent: '#8b5cf6',
  seed: '#8b5cf6',
  mood: 'mineral',
  fields: [
    { key: 'tagline', label: 'Tagline', type: 'text', default: 'a season of small evenings' },
    {
      key: 'intro',
      label: 'Intro',
      type: 'longtext',
      default: 'Four evenings a season: a maker, a table, and one long conversation. Twenty seats, no stage.',
      maxLength: 240,
      polishHint: 'one or two sentences describing the format and the mood',
    },
    { key: 'venue', label: 'Venue name', type: 'text', default: 'The Glass Room', maxLength: 40 },
    { key: 'address', label: 'Address', type: 'text', default: '14 Rivington Street, London', maxLength: 70 },
    {
      key: 'events',
      label: 'Events (one per line: Date | Title | Time)',
      type: 'lines',
      default:
        '14 Feb | Glass, and why it breaks | 19:00\n28 Feb | The long table | 18:30\n13 Mar | Colour under a lamp | 19:00\n27 Mar | Closing the season | 17:00',
      polishHint: 'three or four dated events with a title and a start time',
    },
    { key: 'cta', label: 'Button label', type: 'text', default: 'Reserve a seat', maxLength: 24 },
    { key: 'note', label: 'Fine print', type: 'text', default: 'Twenty seats · tickets release two weeks before', maxLength: 80 },
  ],
  build(input: TemplateInput): string {
    const t = theme(input, salon);
    const brand = resolveBrand(input, 'Salon');
    const events = rowsField(salon, input, 'events', 3);
    const list = events.length ? events : [['Date', 'An evening', '19:00']];
    const cta = field(salon, input, 'cta');

    const body = `<main id="top">
  <section class="shell bill">
    <div>
      <p class="eyebrow"><i aria-hidden="true"></i>the season</p>
      <h1>${escapeHtml(field(salon, input, 'tagline'))} <em>at ${escapeHtml(field(salon, input, 'venue'))}</em></h1>
      <p>${escapeHtml(field(salon, input, 'intro'))}</p>
      <a class="btn" href="#book">${escapeHtml(cta)}</a>
    </div>
    <div class="glass venue reveal" style="--d:120ms" data-tilt>
      <div><span class="k">Venue</span><div class="v"><span class="dot" aria-hidden="true"></span>${escapeHtml(field(salon, input, 'venue'))}</div></div>
      <div><span class="k">Address</span><div class="v">${escapeHtml(field(salon, input, 'address'))}</div></div>
      <div><span class="k">Diary</span><div class="v">${list.length} evenings · doors 30 minutes early</div></div>
    </div>
  </section>

  <section class="shell season">
    <div class="season-head">
      <h2>What's on</h2>
      <span>${escapeHtml(field(salon, input, 'note'))}</span>
    </div>
    <ul class="rows">
      ${list
        .slice(0, 8)
        .map(
          ([when, what, time], i) =>
            `<li class="reveal" style="--d:${i * 60}ms"><a href="#book"><span class="when">${escapeHtml(when ?? '')}</span><span class="what">${escapeHtml(what ?? 'Untitled evening')}</span><span class="time">${escapeHtml(time ?? '')}</span><span class="go" aria-hidden="true">${SCRIBBLES.arrow}</span></a></li>`,
        )
        .join('')}
    </ul>
  </section>

  <section class="shell" id="book">
    <div class="glass book reveal">
      <div>
        <h2>Reserve a seat</h2>
        <p>Tell us which evening and we'll hold a place for 48 hours.</p>
        <p class="fine">${escapeHtml(field(salon, input, 'note'))}</p>
      </div>
      <form onsubmit="event.preventDefault();this.querySelector('button').textContent='Seat held';">
        <label>Name<input type="text" placeholder="Your name" required></label>
        <label>Email<input type="email" placeholder="you@studio.com" required></label>
        <label>Evening
          <select>${list.map(([when, what]) => `<option>${escapeHtml(when ?? '')} — ${escapeHtml(what ?? '')}</option>`).join('')}</select>
        </label>
        <button class="btn" type="submit" style="margin-top:6px">${escapeHtml(cta)}</button>
      </form>
      <span class="scribble">${SCRIBBLES.circle}</span>
    </div>
  </section>

  <section class="shell details">
    <div><b>Doors</b>Open thirty minutes before, drinks in the courtyard</div>
    <div><b>Travel</b>Two minutes from the station, step-free entrance</div>
    <div><b>Cancel</b>Any time before the evening, seats go back to the list</div>
  </section>
</main>`;

    return `${head({
      title: `${brand} — ${field(salon, input, 'tagline')}`,
      description: field(salon, input, 'intro'),
      theme: t,
      extraCss: CSS,
    })}
<body data-mood="${escapeHtml(input.mood ?? salon.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${topBar({
  brand,
  links: [
    { href: '#top', label: "What's on" },
    { href: '#book', label: 'Visit' },
  ],
  cta: { href: '#book', label: 'Book' },
})}
${body}
${siteFooter({ brand, right: field(salon, input, 'address') })}
${motion({ tilt: t.spec.tilt })}
</body>
</html>`;
  },
};
