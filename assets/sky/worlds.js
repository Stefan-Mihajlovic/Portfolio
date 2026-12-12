import { createDustNoise, tileSize } from './dust-noise.js';

// Render the lit hemisphere once. Only its position and size change in flight.
function globe(noise, index, tint) {
  const canvas = document.createElement('canvas');
  canvas.className = 'flight-world';
  canvas.setAttribute('aria-hidden', 'true');
  const shadow = [9, 6, 17];
  const size = canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const pixels = ctx.createImageData(size, size);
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
        pixels.data[offset + 3] = 255 * (air * .55 + halo * .36);
        for (let c = 0; c < 3; c++) pixels.data[offset + c] = tint[c] + 25;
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
        pixels.data[offset + c] = shadow[c] + tint[c] * (density * light + scatter) + air * 90;
      }
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function renderWorlds() {
  const noise = createDustNoise();
  const planet = globe(noise, 0, [173, 123, 255]);
  const moon = globe(noise, 1, [237, 220, 255]);
  const distant = globe(noise, 2, [194, 152, 247]);
  distant.classList.add('world-left');
  return { planet, moon, distant };
}

// Reuse the rendered textures on back/forward navigation. Creating all
// three hemispheres during the page swap can stall the animation.
let worlds;
export function createWorlds(stage, list) {
  const { planet, moon, distant } = worlds ??= renderWorlds();
  stage.prepend(planet);
  list.children[2]?.prepend(moon);
  list.children[7]?.prepend(distant);

  return function draw(distance, width, height) {
    const zoom = 1 / (1 + (1 - distance) * 1.56);
    const x = -.55, y = width < height ? .38 : .10;
    const angle = Math.atan2(x, -y) + Math.PI - .35;
    const scale = Math.min(width, height * 1.85) * .40 * zoom / 419;
    planet.style.opacity = Math.max(0, Math.min(1, (distance - .2) * 2));
    planet.style.transform = 'translate3d(' + width * x * zoom + 'px,' + height * y * zoom + 'px,0) rotate(' + angle + 'rad) scale(' + scale + ')';
  };
}
