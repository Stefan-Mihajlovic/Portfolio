function globe(index) {
  const image = new Image(512, 512);
  image.className = 'flight-world';
  image.alt = '';
  image.decoding = 'async';
  if (index) image.loading = 'lazy';
  image.src = `/assets/build/world-${index}.webp`;
  return image;
}

// Keep the original canvas sampling as the planet zooms. Decode the baked
// image once and reuse the same surface across client-side navigation.
function createPlanet() {
  const image = globe(0);
  const canvas = document.createElement('canvas');
  canvas.className = 'flight-world';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return image;
  image.onload = () => ctx.drawImage(image, 0, 0);
  return canvas;
}

let planet;
export function createWorlds(stage, list) {
  planet ??= createPlanet();
  const distant = globe(2);
  distant.classList.add('world-left');
  stage.prepend(planet);
  list.children[2]?.prepend(globe(1));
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
