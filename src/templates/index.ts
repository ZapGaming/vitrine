/**
 * Template registry. One module per template; each owns its fields, its
 * markup and its CSS, and shares only the kit.
 */

import type { TemplateModule } from '../kit.js';
import { atelier } from './atelier.js';
import { ledger } from './ledger.js';
import { kiosk } from './kiosk.js';
import { folio } from './folio.js';
import { salon } from './salon.js';

export const TEMPLATES: TemplateModule[] = [atelier, ledger, kiosk, folio, salon];

export const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

export function getTemplate(id: string | undefined): TemplateModule {
  if (!id) return TEMPLATES[0]!;
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
}

export { atelier, ledger, kiosk, folio, salon };
