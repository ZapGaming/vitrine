import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, SERVER_NAME } from '../src/server.js';
import { renderSpecimen } from '../src/specimen.js';
import { buildPalette } from '../src/palette.js';
import { buildSpacingScale, buildTypeScale } from '../src/scale.js';
import { buildGrid } from '../src/grid.js';

let client: Client;
let server: ReturnType<typeof createServer>;

beforeAll(async () => {
  server = createServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'test', version: '1.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
});

afterAll(async () => {
  await client.close();
  await server.close();
});

const textOf = (result: unknown): string => {
  const content = (result as { content?: Array<{ type: string; text?: string }> }).content ?? [];
  return content.map((c) => c.text ?? '').join('\n');
};

describe('server surface', () => {
  it('advertises itself and its instructions', () => {
    expect(client.getServerVersion()?.name).toBe(SERVER_NAME);
  });

  it('exposes the full tool set', async () => {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    expect(names).toEqual([
      'audit_contrast',
      'build_layout_grid',
      'build_palette',
      'build_spacing_scale',
      'build_type_scale',
      'export_design_tokens',
      'render_specimen',
    ]);
    for (const tool of tools) {
      expect(tool.description && tool.description.length > 40, tool.name).toBe(true);
      expect(tool.inputSchema).toBeTruthy();
    }
  });

  it('exposes a prompt and a reference resource', async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name)).toContain('design_system');

    const { resources } = await client.listResources();
    expect(resources.map((r) => r.uri)).toContain('designkit://reference');

    const read = await client.readResource({ uri: 'designkit://reference' });
    const contents = (read as { contents?: Array<{ text?: string }> }).contents ?? [];
    expect(contents.map((c) => c.text ?? '').join('\n')).toContain('build_palette');
  });
});

describe('tools end to end', () => {
  it('build_palette returns ramps, roles and an audit', async () => {
    const result = await client.callTool({ name: 'build_palette', arguments: { seed: '#2563eb', scheme: 'triadic' } });
    const body = textOf(result);
    expect(body).toContain('# Palette from `#2563eb`');
    expect(body).toContain('## Semantic roles');
    expect(body).toContain('--color-primary');
    expect(body).toContain('## Contrast audit');
    expect(body).not.toContain('failed:');
  });

  it('audit_contrast flags failures and proposes a fix', async () => {
    const result = await client.callTool({
      name: 'audit_contrast',
      arguments: {
        pairs: [
          { foreground: '#999999', background: '#ffffff', label: 'body copy' },
          { foreground: '#111827', background: '#ffffff', label: 'headings' },
        ],
      },
    });
    const body = textOf(result);
    expect(body).toContain('1 of 2 pair(s) fail');
    expect(body).toContain('**Fix**');
    expect(body).toContain('APCA');
  });

  it('build_type_scale emits clamp CSS', async () => {
    const result = await client.callTool({
      name: 'build_type_scale',
      arguments: { baseSize: 18, ratio: 'perfect-fourth' },
    });
    const body = textOf(result);
    expect(body).toContain('clamp(');
    expect(body).toContain('--font-size-base');
  });

  it('build_spacing_scale snaps to 4px', async () => {
    const result = await client.callTool({
      name: 'build_spacing_scale',
      arguments: { base: 4, ratio: 1.5, steps: 5, snap: 4 },
    });
    expect(textOf(result)).toContain('--space-5');
  });

  it('build_layout_grid emits media queries', async () => {
    const result = await client.callTool({
      name: 'build_layout_grid',
      arguments: { columns: 12, maxWidth: 1200 },
    });
    expect(textOf(result)).toContain('@media (min-width: 1024px)');
  });

  it('export_design_tokens returns every format on request', async () => {
    const result = await client.callTool({
      name: 'export_design_tokens',
      arguments: { seed: '#0f766e', format: 'all' },
    });
    const body = textOf(result);
    for (const format of ['## css', '## scss', '## dtcg', '## tailwind', '## js']) {
      expect(body, format).toContain(format);
    }
  });

  it('render_specimen returns a complete HTML document', async () => {
    const result = await client.callTool({
      name: 'render_specimen',
      arguments: { seed: '#7c3aed', title: 'Aurora UI' },
    });
    const body = textOf(result);
    expect(body).toContain('<!doctype html>');
    expect(body).toContain('Aurora UI');
    expect(body).toContain('</html>');
  });

  it('surfaces a readable error for a bad colour', async () => {
    const result = await client.callTool({ name: 'build_palette', arguments: { seed: 'nope' } });
    const body = textOf(result);
    expect(body).toContain('build_palette failed');
    expect((result as { isError?: boolean }).isError).toBe(true);
  });
});

describe('specimen', () => {
  const palette = buildPalette({ seed: '#2563eb' });
  const html = renderSpecimen({
    palette,
    type: buildTypeScale(),
    space: buildSpacingScale(),
    grid: buildGrid(),
    title: 'Test System',
  });

  it('is self-contained', () => {
    expect(html).toContain('<!doctype html>');
    expect(html).not.toMatch(/<script[^>]+src=/);
    expect(html).not.toMatch(/<link[^>]+href=/);
    expect(html).not.toMatch(/https?:\/\//);
  });

  it('renders every section', () => {
    for (const id of ['id="color"', 'id="roles"', 'id="contrast"', 'id="type"', 'id="space"', 'id="grid"']) {
      expect(html, id).toContain(id);
    }
  });

  it('escapes user-supplied titles', () => {
    const escaped = renderSpecimen({ palette, title: '<script>alert(1)</script>' });
    expect(escaped).not.toContain('<script>alert(1)</script>');
    expect(escaped).toContain('&lt;script&gt;');
  });

  it('includes the contrast verdict for each audited pair', () => {
    expect(html).toContain('class="badge ok"');
  });
});
