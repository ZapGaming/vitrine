#!/usr/bin/env node
/**
 * Minimal PNG reader used to sanity-check rendered screenshots without an
 * image library: decodes IHDR/IDAT, unfilters, and reports colour statistics.
 *
 *   node scripts/pixcheck.mjs shot.png
 */

import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

function decodePng(path) {
  const buf = readFileSync(path);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];

  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }

  if (bitDepth !== 8) throw new Error(`unsupported bit depth ${bitDepth}`);
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`unsupported colour type ${colorType}`);

  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? cur[x - channels] : 0;
      const b = prev[x];
      const c = x >= channels ? prev[x - channels] : 0;
      let value = line[x];
      switch (filter) {
        case 0: break;
        case 1: value += a; break;
        case 2: value += b; break;
        case 3: value += (a + b) >> 1; break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
          break;
        }
        default: throw new Error(`bad filter ${filter}`);
      }
      cur[x] = value & 0xff;
    }
  }

  return { width, height, channels, pixels: out };
}

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/pixcheck.mjs <file.png>');
  process.exit(1);
}

const { width, height, channels, pixels } = decodePng(file);
const at = (x, y) => {
  const i = (y * width + x) * channels;
  return [pixels[i], pixels[i + 1], pixels[i + 2]];
};

let rSum = 0;
let gSum = 0;
let bSum = 0;
let samples = 0;
const buckets = new Map();

for (let y = 0; y < height; y += 3) {
  for (let x = 0; x < width; x += 3) {
    const [r, g, b] = at(x, y);
    rSum += r; gSum += g; bSum += b; samples += 1;
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
}

// Row coverage: how many rows differ from the row above by more than a hair.
let changedRows = 0;
for (let y = 1; y < height; y += 1) {
  let diff = 0;
  for (let x = 0; x < width; x += 8) {
    const [r1, g1, b1] = at(x, y);
    const [r2, g2, b2] = at(x, y - 1);
    diff += Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
  }
  if (diff / (width / 8) > 2) changedRows += 1;
}

const mean = [Math.round(rSum / samples), Math.round(gSum / samples), Math.round(bSum / samples)];
const top = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

console.log(JSON.stringify({
  file,
  size: `${width}x${height}`,
  meanRgb: mean,
  meanHex: `#${mean.map((v) => v.toString(16).padStart(2, '0')).join('')}`,
  distinctBuckets: buckets.size,
  changedRows,
  coverage: `${Math.round((changedRows / height) * 100)}%`,
  topColors: top.map(([key, count]) => ({
    rgb: key.split('-').map((v) => Number(v) * 16),
    share: `${((count / samples) * 100).toFixed(1)}%`,
  })),
}, null, 2));
