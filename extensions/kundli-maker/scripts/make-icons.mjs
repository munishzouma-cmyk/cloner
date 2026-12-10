import { deflateSync, crc32 } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), "../src/icons");

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0);
  return Buffer.concat([length, body, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = paint(x, y, size);
      const index = row + 1 + x * 4;
      raw[index] = r;
      raw[index + 1] = g;
      raw[index + 2] = b;
      raw[index + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function icon(x, y, size) {
  const px = (x + 0.5) / size;
  const py = (y + 0.5) / size;
  const radius = 0.22;
  const inset = 0.08;
  const inBounds = px >= inset && px <= 1 - inset && py >= inset && py <= 1 - inset;
  const dx = Math.min(Math.max(px, inset + radius) , 1 - inset - radius) - px;
  const dy = Math.min(Math.max(py, inset + radius), 1 - inset - radius) - py;
  const outside = !inBounds || dx * dx + dy * dy > radius * radius;
  if (outside) return [0, 0, 0, 0];

  const diamond = Math.abs(px - 0.5) + Math.abs(py - 0.5);
  const line = (value, width) => Math.abs(value) < width;
  const gold =
    line(diamond - 0.28, 0.025) ||
    line(px - py, 0.012) ||
    line(px + py - 1, 0.012) ||
    line(px - 0.5, 0.01) ||
    line(py - 0.5, 0.01);
  if (gold && diamond < 0.34) return [243, 230, 200, 255];
  return [18, 62, 60, 255];
}

mkdirSync(outDir, { recursive: true });
for (const size of [16, 32, 48, 128]) {
  writeFileSync(resolve(outDir, `icon${size}.png`), png(size, icon));
}
console.log(`Wrote icons to ${outDir}`);
