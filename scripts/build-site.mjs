#!/usr/bin/env node
/**
 * Regenerates the example sites the demo pages embed, so the gallery on the
 * site is always real output from the current templates.
 */

import { writeFileSync } from 'node:fs';
import { TEMPLATES, getTemplate } from '../dist/templates/index.js';

const examples = [
  {
    file: 'site/example.html',
    template: 'atelier',
    brand: 'Ninefold',
    tagline: 'glass, light and slow motion',
    seed: '#c2703f',
    mood: 'dusk',
    values: { email: 'hello@ninefold.studio' },
  },
  {
    file: 'site/example-ledger.html',
    template: 'ledger',
    brand: 'Ledger Review',
    tagline: 'notes on craft and material',
    seed: '#4f6df5',
    mood: 'dawn',
    values: {
      issue: 'Issue 04 · Winter',
      leadTitle: 'What a surface owes the light',
      leadExcerpt:
        'On glass as a material rather than an effect: how a century of shopfronts taught us to read transparency, and what that still asks of an interface.',
    },
  },
  {
    file: 'site/example-kiosk.html',
    template: 'kiosk',
    brand: 'Clay and Ash',
    tagline: 'wood-fired ceramics from a shed in Yorkshire',
    seed: '#0f766e',
    mood: 'studio',
    values: {
      intro: 'Six pieces a season, thrown and glazed by hand. Everything ships from the workshop within a week.',
      products:
        'Ridge carafe | 96 | stoneware, ash glaze\nCoupe plate | 42 | set of two\nTall tumbler | 34 | smoke glass\nLow bowl | 58 | unglazed foot\nPitcher | 78 | speckled clay\nVessel 07 | 120 | one of nine',
      shipping: 'Ships in 5 working days · free over 150',
      cta: 'Shop the season',
    },
  },
  {
    file: 'site/example-folio.html',
    template: 'folio',
    brand: 'Halcyon Studio',
    tagline: 'packaging for small makers',
    seed: '#b0176b',
    mood: 'noir',
    values: {
      intro:
        'Independent practice since 2016. Identity, packaging and interface work for makers who care how a thing feels in the hand.',
      disciplines: 'Identity\nPackaging\nInterface\nArt direction',
      projects:
        'Ninefold Glassworks | 2025 | A tonal identity for a hand-blown lighting studio\nAurelia Press | 2024 | Editorial system for a quarterly journal\nMeridian Ceramics | 2023 | Packaging and a shop that behaves like a vitrine',
      email: 'studio@halcyon.design',
    },
  },
  {
    file: 'site/example-salon.html',
    template: 'salon',
    brand: 'The Glass Room',
    tagline: 'a season of small evenings',
    seed: '#8b5cf6',
    mood: 'mineral',
    values: {
      intro: 'Four evenings a season: a maker, a table, and one long conversation. Twenty seats, no stage.',
      venue: 'The Glass Room',
      address: '14 Rivington Street, London',
      events:
        '14 Feb | Glass, and why it breaks | 19:00\n28 Feb | The long table | 18:30\n13 Mar | Colour under a lamp | 19:00\n27 Mar | Closing the season | 17:00',
      cta: 'Reserve a seat',
      note: 'Twenty seats · tickets release two weeks before',
    },
  },
];

let total = 0;
for (const example of examples) {
  const template = getTemplate(example.template);
  const html = template.build({
    brand: example.brand,
    tagline: example.tagline,
    seed: example.seed,
    mood: example.mood,
    values: example.values,
  });
  writeFileSync(example.file, html, 'utf8');
  total += html.length;
  console.log(
    `✓ ${example.file.padEnd(30)} ${(html.length / 1024).toFixed(1).padStart(5)} KB  ${example.template} · ${example.brand}`,
  );
}

console.log(`\n${TEMPLATES.length} templates, ${examples.length} example sites, ${(total / 1024).toFixed(1)} KB total`);
