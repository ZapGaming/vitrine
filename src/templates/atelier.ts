/**
 * Atelier — the glass studio template. Wraps the original generator so the
 * first template stays byte-compatible with the one people already liked.
 */

import { buildSite } from '../site.js';
import type { TemplateInput, TemplateModule } from '../kit.js';

export const atelier: TemplateModule = {
  id: 'atelier',
  name: 'Atelier',
  blurb: 'A studio site: stacked glass panes, a work grid, a story and a contact panel.',
  accent: '#c2703f',
  seed: '#c2703f',
  mood: 'dusk',
  fields: [
    { key: 'tagline', label: 'Tagline', type: 'text', default: 'glass, light and slow motion' },
    {
      key: 'intro',
      label: 'Intro paragraph',
      type: 'longtext',
      default:
        'A small studio working in glass, light and slow motion. We build brand worlds that feel handmade — then make them fast, accessible and unmistakably yours.',
      maxLength: 320,
      polishHint: 'one warm sentence about the studio, 25–40 words, no buzzwords',
    },
    { key: 'email', label: 'Contact email', type: 'text', default: '' },
    { key: 'cta', label: 'Button label', type: 'text', default: 'Start a project', maxLength: 28 },
    { key: 'work', label: 'Work section', type: 'toggle', default: true },
    { key: 'story', label: 'Studio story', type: 'toggle', default: true },
    { key: 'quote', label: 'Testimonial', type: 'toggle', default: true },
  ],
  build(input: TemplateInput): string {
    const tagline = (input.values.tagline as string) || 'glass, light and slow motion';
    const email = (input.values.email as string) || '';
    const cta = (input.values.cta as string) || 'Start a project';
    const toggles = input.values;

    const html = buildSite({
      brand: input.brand || 'Atelier',
      tagline,
      seed: input.seed || '#c2703f',
      mood: input.mood ?? 'dusk',
      ...(email ? { email } : {}),
      ctaLabel: cta,
      scribbles: toggles.scribbles !== false,
      sections: {
        work: toggles.work !== false,
        story: toggles.story !== false,
        quote: toggles.quote !== false,
        cta: true,
      },
    });

    const intro = (input.values.intro as string) || '';
    if (!intro) return html;
    // Swap the hero paragraph for the brief without touching the layout.
    return html.replace(
      /(<p class="lede reveal"[^>]*>)([\s\S]*?)(<\/p>)/,
      (_m, open: string, _old: string, close: string) => `${open}${escapeText(intro)}${close}`,
    );
  },
};

const escapeText = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
