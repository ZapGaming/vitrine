/**
 * Folio — a portfolio template: a name the size of a wall, an alternating
 * case list, and a contact strip that behaves like a signature.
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
  .wall { padding: clamp(32px, 6vw, 88px) 0 clamp(24px, 4vw, 48px); display: grid; grid-template-columns: 1.25fr .75fr; gap: clamp(20px, 4vw, 56px); align-items: end; }
  .wall h1 { font-size: clamp(3.2rem, 10vw, 7rem); line-height: .86; margin: 0; }
  .wall h1 span { display: block; }
  .wall h1 .thin { font-style: italic; font-size: .58em; color: color-mix(in oklab, var(--glow) 68%, #fff); }
  .wall .side { display: grid; gap: 14px; align-content: end; }
  .wall .side p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 34ch; }
  .wall .disciplines { display: flex; flex-wrap: wrap; gap: 6px; }
  .wall .disciplines span { font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); border: 1px solid var(--hair); border-radius: 99px; padding: 5px 11px; }

  .cases { display: grid; gap: clamp(14px, 2.4vw, 26px); padding-bottom: clamp(40px, 7vw, 90px); }
  .case { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px, 3vw, 40px); align-items: center; padding: clamp(16px, 2.4vw, 28px); border-radius: var(--r-xl); }
  .case:nth-child(even) .case-art { order: 2; }
  .case-art { position: relative; aspect-ratio: 4/3; border-radius: var(--r-lg); overflow: hidden; }
  .case-art .field { position: absolute; inset: 0; background: radial-gradient(120% 120% at 22% 16%, var(--c), var(--a) 48%, var(--b)); }
  .case-art .blob { position: absolute; inset: 18% 14% 16% 20%; border-radius: 56% 44% 48% 52% / 50% 52% 48% 50%; background: linear-gradient(150deg, rgb(255 255 255 / .46), transparent 60%); mix-blend-mode: screen; animation: morph 22s ease-in-out infinite; }
  .case-art .grid-lines { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / .08) 0 1px, transparent 1px 30px); mask: radial-gradient(circle at 50% 50%, #000 20%, transparent 78%); -webkit-mask: radial-gradient(circle at 50% 50%, #000 20%, transparent 78%); }
  @keyframes morph { 50% { border-radius: 44% 56% 60% 40% / 56% 44% 56% 44%; transform: rotate(5deg) scale(1.04); } }
  .case-copy { display: grid; gap: 8px; }
  .case-copy .idx { font-family: var(--serif); font-size: .95rem; color: var(--faint); letter-spacing: .08em; }
  .case-copy h2 { font-size: clamp(1.5rem, 3.2vw, 2.4rem); margin: 0; }
  .case-copy p { margin: 0; color: var(--muted); font-size: .92rem; max-width: 40ch; }
  .case-copy .year { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); }

  .contact { padding: clamp(30px, 5vw, 70px) 0 clamp(40px, 7vw, 96px); }
  .contact .big { display: block; font-family: var(--serif); font-size: clamp(1.8rem, 6vw, 4rem); line-height: 1.02; letter-spacing: -.02em; }
  .contact .big:hover { color: var(--accent); }
  .contact .row { display: flex; flex-wrap: wrap; gap: 14px 28px; justify-content: space-between; align-items: baseline; margin-top: 22px; font-size: .8rem; color: var(--faint); letter-spacing: .1em; text-transform: uppercase; }
  .contact .scrawl { width: 26px; color: var(--accent); margin-left: 10px; }

  @media (max-width: 860px) { .wall { grid-template-columns: 1fr; } .case { grid-template-columns: 1fr; } .case:nth-child(even) .case-art { order: 0; } }
`;

export const folio: TemplateModule = {
  id: 'folio',
  name: 'Folio',
  blurb: 'A portfolio: oversized name, alternating case studies, a signature contact strip.',
  accent: '#b0176b',
  seed: '#b0176b',
  mood: 'noir',
  fields: [
    { key: 'tagline', label: 'Tagline', type: 'text', default: 'design for objects that outlive trends' },
    {
      key: 'intro',
      label: 'Intro',
      type: 'longtext',
      default: 'Independent practice since 2016. Identity, packaging and interface work for makers who care how a thing feels in the hand.',
      maxLength: 260,
      polishHint: 'a first-person intro of 20–35 words naming the kind of client',
    },
    { key: 'disciplines', label: 'Disciplines (one per line)', type: 'lines', default: 'Identity\nPackaging\nInterface\nArt direction' },
    {
      key: 'projects',
      label: 'Projects (one per line: Title | Year | Description)',
      type: 'lines',
      default:
        'Ninefold Glassworks | 2025 | A tonal identity for a hand-blown lighting studio\nAurelia Press | 2024 | Editorial system for a quarterly journal\nMeridian Ceramics | 2023 | Packaging and a shop that behaves like a vitrine',
      polishHint: 'three projects, each with a year and a 10–16 word description',
    },
    { key: 'email', label: 'Contact email', type: 'text', default: 'studio@folio.design' },
  ],
  build(input: TemplateInput): string {
    const t = theme(input, folio);
    const brand = resolveBrand(input, 'Folio');
    const projects = rowsField(folio, input, 'projects', 3);
    const list = projects.length ? projects : [['Project', '2025', 'A case study']];
    const disciplines = field(folio, input, 'disciplines')
      .split(/\r?\n/)
      .map((d) => d.trim())
      .filter(Boolean);
    const email = field(folio, input, 'email') || 'hello@example.com';

    const body = `<main id="top">
  <section class="shell wall">
    <h1 class="reveal"><span>${escapeHtml(brand)}</span><span class="thin">${escapeHtml(field(folio, input, 'tagline'))}</span></h1>
    <div class="side reveal" style="--d:120ms">
      <p>${escapeHtml(field(folio, input, 'intro'))}</p>
      <div class="disciplines">${disciplines.map((d) => `<span>${escapeHtml(d)}</span>`).join('')}</div>
    </div>
  </section>

  <section class="shell cases">
    ${list
      .slice(0, 4)
      .map((cells, i) => {
        const [title, year, description] = cells;
        const a = tone(t.ramp, 4 + (i % 3));
        const b = tone(t.ramp, 8);
        const c = tone(t.ramp, 2);
        return `<article class="glass case reveal" style="--d:${i * 80}ms">
      <div class="case-art" data-tilt>
        <div class="field" style="--a:${a.hex};--b:${b.hex};--c:${c.hex}"></div>
        <div class="blob"></div>
        <div class="grid-lines"></div>
      </div>
      <div class="case-copy">
        <span class="idx">${String(i + 1).padStart(2, '0')}</span>
        <h2>${escapeHtml(title ?? 'Untitled')}</h2>
        <p>${escapeHtml(description ?? '')}</p>
        <span class="year">${escapeHtml(year ?? '')}</span>
      </div>
    </article>`;
      })
      .join('')}
  </section>

  <section class="shell contact">
    <p class="eyebrow"><i aria-hidden="true"></i>commissions open</p>
    <a class="big" href="mailto:${escapeHtml(email)}">${escapeHtml(email)}${SCRIBBLES.arrow}</a>
    <div class="row">
      <span>Studio visits by appointment</span>
      <span>Selected work · ${list.length} projects</span>
    </div>
  </section>
</main>`;

    return `${head({
      title: `${brand} — ${field(folio, input, 'tagline')}`,
      description: field(folio, input, 'intro'),
      theme: t,
      extraCss: CSS,
    })}
<body data-mood="${escapeHtml(input.mood ?? folio.mood)}">
<div class="atmosphere" aria-hidden="true"></div>
${topBar({
  brand,
  links: [
    { href: '#top', label: 'Work' },
    { href: '#top', label: 'Practice' },
  ],
  cta: { href: `mailto:${email}`, label: 'Enquire' },
})}
${body}
${siteFooter({ brand, right: 'selected work' })}
${motion({ tilt: t.spec.tilt })}
</body>
</html>`;
  },
};
