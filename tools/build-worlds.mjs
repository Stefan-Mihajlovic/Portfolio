import path from 'node:path';
import sharp from 'sharp';
import { createDustNoise, tileSize } from '../assets/sky/dust-noise.js';

// Bake the original hemisphere lighting and noise once instead of computing
// three 512px textures on the UI thread at every first visit.
const size = 512;
const noise = createDustNoise();
const shadow = [9, 6, 17];
function globe(index, tint) {
  const pixels = new Uint8ClampedArray(size * size * 4);
  const sample = (u, v) => noise[(Math.floor(v) & (tileSize - 1)) * tileSize + (Math.floor(u) & (tileSize - 1))];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + .5 - size / 2) / 209, y = (py + .5 - size / 2) / 209;
      const radius = Math.sqrt(x * x + y * y);
      if (radius > 1.22) continue;
      const z = Math.sqrt(Math.max(0, 1 - radius * radius));
      const sun = -y * .94 + x * .34;
      const light = Math.max(0, sun - z * (.62 + index * .27));
      const offset = (py * size + px) * 4;
      const edge = Math.max(0, sun) ** 2;
      const air = Math.exp(-Math.abs(1 - radius) * 48) * edge;
      const halo = Math.exp(-Math.abs(1 - radius) * 18) * edge;
      if (radius > 1) {
        pixels[offset + 3] = 255 * (air * .55 + halo * .36);
        for (let c = 0; c < 3; c++) pixels[offset + c] = tint[c] + 25;
        continue;
      }
      const u = 62 * Math.atan2(x, z) + index * 81;
      const v = 92 * Math.asin(y);
      const swirl = sample(u, v) * 20;
      const bands = sample(u * .46, v * 3 + swirl * .54);
      const detail = sample(u * 1.8 + bands * 18, v * 5 + swirl);
      const grit = sample(px * 3, py * 5);
      const density = Math.max(.05, .38 + bands * .38 + detail * .46 + grit * .13);
      const scatter = .21 * edge * (1 - z) ** 4 + air * .4;
      for (let c = 0; c < 3; c++) {
        pixels[offset + c] = shadow[c] + tint[c] * (density * light + scatter) + air * 90;
      }
      pixels[offset + 3] = 255;
    }
  }
  return sharp(pixels, { raw: { width: size, height: size, channels: 4 } })
    .webp({ lossless: true });
}

export async function buildWorlds(directory) {
  const colors = [[173, 123, 255], [237, 220, 255], [194, 152, 247]];
  await Promise.all(colors.map((tint, index) =>
    globe(index, tint).toFile(path.join(directory, `world-${index}.webp`))
  ));
}
