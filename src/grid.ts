/**
 * Responsive layout grid: container widths, fluid gutters, breakpoints and
 * span utilities, emitted as plain CSS.
 */

import { round } from './color.js';

export interface GridOptions {
  columns?: number;
  maxWidth?: number;
  gutter?: number;
  margin?: number;
  /** Breakpoint name -> min-width in px. */
  breakpoints?: Record<string, number>;
  /** Breakpoint name -> column count. */
  responsive?: Record<string, number>;
  flush?: boolean;
  minViewport?: number;
  maxViewport?: number;
}

export interface GridBreakpoint {
  name: string;
  minWidth: number;
  columns: number;
  gutter: number;
  margin: number;
  containerMax: number;
  columnWidth: number;
}

export interface GridResult {
  columns: number;
  maxWidth: number;
  breakpoints: GridBreakpoint[];
  css: string;
}

const DEFAULT_BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 };
const DEFAULT_RESPONSIVE = { base: 4, sm: 8, md: 8, lg: 12, xl: 12 };

function fluidClamp(minPx: number, maxPx: number, minVw: number, maxVw: number): number {
  const slope = (maxPx - minPx) / (maxVw - minVw);
  return round(minPx - slope * minVw, 2);
}

export function buildGrid(options: GridOptions = {}): GridResult {
  const columns = options.columns ?? 12;
  const maxWidth = options.maxWidth ?? 1280;
  const gutter = options.gutter ?? 24;
  const margin = options.margin ?? 24;
  const minViewport = options.minViewport ?? 360;
  const maxViewport = options.maxViewport ?? 1280;
  const breakpoints: Record<string, number> = options.breakpoints ?? DEFAULT_BREAKPOINTS;
  const responsive: Record<string, number> = options.responsive ?? DEFAULT_RESPONSIVE;

  const entries = Object.entries(breakpoints).sort((a, b) => a[1] - b[1]);

  const gutterFloor = Math.max(8, Math.round(gutter * 0.5));
  const marginFloor = Math.max(12, Math.round(margin * 0.75));
  const gutterIntercept = fluidClamp(gutterFloor, gutter, minViewport, maxViewport);
  const marginIntercept = fluidClamp(marginFloor, margin, minViewport, maxViewport);
  const gutterSlope = round(((gutter - gutterFloor) / (maxViewport - minViewport)) * 100, 3);
  const marginSlope = round(((margin - marginFloor) / (maxViewport - minViewport)) * 100, 3);

  const gutterCss = options.flush
    ? `${gutter}px`
    : `clamp(${gutterFloor}px, ${gutterIntercept}px + ${gutterSlope}vw, ${gutter}px)`;
  const marginCss = options.flush
    ? '0px'
    : `clamp(${marginFloor}px, ${marginIntercept}px + ${marginSlope}vw, ${margin}px)`;

  const at = (name: string, minWidth: number, cols: number): GridBreakpoint => {
    const usable = Math.min(maxWidth, Math.max(minWidth, minViewport)) - 2 * margin;
    const columnWidth = cols > 0 ? (usable - (cols - 1) * gutter) / cols : 0;
    return {
      name,
      minWidth,
      columns: cols,
      gutter,
      margin,
      containerMax: maxWidth,
      columnWidth: round(columnWidth, 2),
    };
  };

  const list: GridBreakpoint[] = [
    at('base', 0, responsive.base ?? 4),
    ...entries.map(([name, minWidth]) => at(name, minWidth, responsive[name] ?? columns)),
  ];

  const lines: string[] = [];
  lines.push(':root {');
  lines.push(`  --grid-columns: ${responsive.base ?? 4};`);
  lines.push(`  --grid-gutter: ${gutterCss};`);
  lines.push(`  --grid-margin: ${marginCss};`);
  lines.push(`  --container-max: ${maxWidth}px;`);
  lines.push('}');
  lines.push('');
  lines.push('.container {');
  lines.push('  width: 100%;');
  lines.push('  margin-inline: auto;');
  lines.push('  max-width: min(var(--container-max), 100%);');
  lines.push('  padding-inline: var(--grid-margin);');
  lines.push('}');
  lines.push('');
  lines.push('.grid {');
  lines.push('  display: grid;');
  lines.push('  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));');
  lines.push('  gap: var(--grid-gutter);');
  lines.push('}');
  lines.push('');
  lines.push('.grid-auto {');
  lines.push('  display: grid;');
  lines.push('  grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr));');
  lines.push('  gap: var(--grid-gutter);');
  lines.push('}');
  lines.push('');
  lines.push('.span-full { grid-column: 1 / -1; }');
  lines.push('.span-half { grid-column: span calc(var(--grid-columns) / 2); }');
  lines.push('.span-two-thirds { grid-column: span calc(var(--grid-columns) * 2 / 3); }');
  lines.push('.span-third { grid-column: span calc(var(--grid-columns) / 3); }');

  for (const bp of list.slice(1)) {
    lines.push('');
    lines.push(`@media (min-width: ${bp.minWidth}px) {`);
    lines.push(`  :root { --grid-columns: ${bp.columns}; }`);
    lines.push('}');
  }

  return { columns, maxWidth, breakpoints: list, css: lines.join('\n') };
}
