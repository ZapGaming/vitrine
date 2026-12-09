/**
 * Browser entry: the same engine, bundled for the demo site so the playground
 * on the page computes real palettes instead of showing screenshots.
 */

export {
  apcaContrast,
  apcaVerdict,
  contrastRatio,
  deltaE,
  formatHex,
  formatOklch,
  nearestAccessible,
  parseColor,
  rgbToOklch,
  wcagVerdict,
} from './color.js';
export { buildPalette, buildRamp, HARMONY, SCHEMES, TONE_STOPS } from './palette.js';
export { buildSpacingScale, buildTypeScale, SPACING_RATIOS, TYPE_RATIOS } from './scale.js';
export { buildGrid } from './grid.js';
export { serialise, toCss, toDtcg, toScss, toTailwind } from './tokens.js';
