#!/usr/bin/env node
/**
 * Regenerates the example sites that the demo pages embed, so the gallery on
 * the site is always real output from the current engine.
 */

import { buildSite } from '../dist/site.js';
import { writeFileSync } from 'node:fs';

const examples = [
  {
    file: 'site/example.html',
    options: {
      brand: 'Ninefold',
      tagline: 'glass, light and slow motion',
      seed: '#c2703f',
      mood: 'dusk',
      email: 'hello@ninefold.studio',
    },
  },
  {
    file: 'site/example-aurelia.html',
    options: {
      brand: 'Aurelia',
      tagline: 'a home for quiet work',
      seed: '#4f6df5',
      mood: 'dawn',
      email: 'studio@aurelia.co',
      ctaLabel: 'Book a visit',
    },
  },
  {
    file: 'site/example-meridian.html',
    options: {
      brand: 'Meridian',
      tagline: 'objects, light, and the space between',
      seed: '#0f766e',
      mood: 'studio',
      email: 'mail@meridian.works',
    },
  },
  {
    file: 'site/example-halcyon.html',
    options: {
      brand: 'Halcyon',
      tagline: 'slow goods for fast days',
      seed: '#b0176b',
      mood: 'noir',
      email: 'hello@halcyon.goods',
      ctaLabel: 'Enquire',
    },
  },
];

let total = 0;
for (const { file, options } of examples) {
  const html = buildSite(options);
  writeFileSync(file, html, 'utf8');
  total += html.length;
  console.log(`✓ ${file.padEnd(34)} ${(html.length / 1024).toFixed(1)} KB  ${options.brand} · ${options.mood} · ${options.seed}`);
}
console.log(`\n${examples.length} example sites, ${(total / 1024).toFixed(1)} KB total`);
