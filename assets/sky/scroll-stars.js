import { createNebula, nebulaRegion } from './nebula.js';

// Integrate the stars' speed envelope: the clouds start and stop at rest
// and cover the most distance when the star trails are longest.
export function flightDistance(t) {
  if (t >= 1) return 1;
  if (t <= 0) return 0;
  const u = t < .22 ? t / .22 : (t - .22) / .78;
  const distance = u ** 3 * (2 - u);
  return t < .22 ? .22 * distance : .22 + .78 * (2 * u - distance);
}

// The welcome flight starts at the viewport midpoint and settles onto the idle horizon.
export const homeFlightFocusY = remaining => .46 + .04 * remaining;

// Original Spinners star sizes and opacity, projected through a persistent 3D camera.
// Route changes advance the camera; stars never snap back to their starting positions.
export function createScrollStars(host) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none) and (pointer: coarse)');
  let touchInput = touch.matches, prefersReduced = reduced.matches;
  let sampledY = window.scrollY;
  touch.addEventListener('change', event => { touchInput = event.matches; });
  const sampleScroll = () => { sampledY = window.scrollY; };
  addEventListener('scroll', sampleScroll, { passive: true });
  let paused = false, ready = false, initializing = false, frame = 0, previous = 0;
  let width = 0, height = 0, scroll = window.scrollY, scrollOffset = 0, velocity = 0;
  let flight = null, previousFlight = 0, depthDelta = 0, depthVelocity = 0;
  let parallaxStart = 0;
  const verticalScroll = y => Math.max(0, y - parallaxStart);
  let targetScrollOffset = 0, maxScroll = 0, pixelRatio = 0;
  let panX = 0, panY = 0, targetX = 0, targetY = 0;
  let travelStart = -10000, ignoreUntil = 0, elapsed = 0;
  let meteor = null, nextMeteor = 1.5 + Math.random();
  let canvas, ctx, drawNebula, distantStars, trailGradient, stars = [];
  let distantTravel = 0;
  let travelDuration = 1350;
  let centeredFlight = false;
  let travelBoost = 1;
  let destination = nebulaRegion(location.pathname, scroll), flightId = 0;
  destination.theme = document.body.dataset.spaceTheme;
  const wrap = (n, max) => ((n % max) + max) % max;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const smooth = t => t * t * (3 - 2 * t);
  const enabled = () => !paused && !prefersReduced && !document.hidden;
  const updateScrollBounds = () => { maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight); };
  const readScroll = () => touchInput ? Math.max(0, Math.min(sampledY, maxScroll)) : sampledY;
  updateScrollBounds();
  new ResizeObserver(updateScrollBounds).observe(document.body);
  addEventListener('resize', updateScrollBounds, { passive: true });
  function envelope(time) {
    const t = (time - travelStart) / travelDuration;
    if (t < 0 || t >= 1) return 0;
    return t < .22 ? smooth(t / .22) : (1 - smooth((t - .22) / .78));
  }
  function createDistantStars() {
    const tile = document.createElement('canvas');
    const size = 1536;
    tile.width = tile.height = size;
    const surface = tile.getContext('2d');
    if (!surface) return null;
    const colors = ['#d9c8ff', '#f7efff', '#b797f5'];
    for (let i = 0; i < 3480; i++) {
      let x = hash(i + 524) * size, y = hash(i + 3701) * size;
      if (i >= 2040) {
        // Irregular knots of distant stars occupy only a fraction of the sky.
        const group = i % 23;
        const angle = x / size * Math.PI * 2;
        const radius = (y / size) ** 1.8 * (22 + hash(group + 16) * 94);
        x = wrap(hash(group + 21) * size + Math.cos(angle) * radius, size);
        y = wrap(hash(group + 54) * size + Math.sin(angle) * radius * .64, size);
      }
      const brightness = hash(i + 94) ** 4;
      surface.globalAlpha = .15 + .72 * brightness;
      surface.fillStyle = colors[i % colors.length];
      surface.beginPath();
      surface.arc(x, y, .36 + brightness * .65, 0, 2 * Math.PI);
      surface.fill();
    }
    return ctx.createPattern(tile, 'repeat');
  }
  function render(dt, time) {
    ctx.clearRect(0, 0, width, height);
    const moving = enabled();
    const warp = moving ? envelope(time) : 0;
    const speed = moving ? .014 + warp * 3.8 * travelBoost : 0;
    const focal = Math.max(width, height) * .72;
    const distance = flightDistance((time - travelStart) / travelDuration);
    const cx = width * .5 + panX;
    const cy = height * (centeredFlight ? homeFlightFocusY(1 - distance) : .46) + panY;
    if (drawNebula && width && height) {
      // Move into the same cloud field as the cards approach.
      const region = flight ? {
        ...destination,
        scale: destination.scale / (1 + flight * .095),
        x: destination.x + Math.sin(flight * .91) * .14,
        y: destination.y + flight * .046,
        lightX: .27 * Math.cos(flight * 1.54) + .12 * Math.sin(flight * 1.54),
        lightY: -.19 * Math.cos(flight * 1.54) + .26 * Math.sin(flight * 1.54),
      } : destination;
      drawNebula(width, height, dt, scrollOffset, region, flightId, distance, cx / width, cy / height);
    }
    if (distantStars) {
      distantTravel += dt * (.14 + warp * 4 * travelBoost);
      const parallax = Math.max(width, height) * .000013;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1 + warp * .045 * travelBoost, 1 + warp * .045 * travelBoost);
      ctx.translate(-width * .5 + distantTravel, -height * .46 + scrollOffset * parallax);
      ctx.fillStyle = distantStars;
      // Paint the visible viewport in pattern coordinates, even after long scrolls.
      ctx.fillRect(-distantTravel - 32, -scrollOffset * parallax - 32, width + 64, height + 64);
      ctx.restore();
    }
    ctx.lineCap = 'round';
    // Constant colors plus globalAlpha avoid allocating/parsing a color per star.
    ctx.fillStyle = 'rgb(248,243,255)';
    const scrollPhase = wrap(scrollOffset * .00024, 3.6);
    const advance = dt ? speed * dt + depthDelta : 0;
    const streak = Math.max(-1.25, Math.min(1.25, depthVelocity * .95));
    const stretch = warp * travelBoost + streak;
    const intensity = 1 + warp * .65 * travelBoost + Math.abs(streak) * 2.4;
    const extraRadius = .27 * Math.abs(streak);
    ctx.strokeStyle = trailGradient;
    for (const star of stars) {
      star.z -= advance;
      if (star.z < .14 || star.z >= 3.94) star.z = .14 + wrap(star.z - .14, 3.8);
      const shiftedY = star.y + scrollPhase;
      const sy = shiftedY < 3.6 ? shiftedY - 1.8 : shiftedY - 5.4;
      const x = cx + star.x / star.z * focal;
      const y = cy + sy / star.z * focal;
      if (x < -100 || x > width + 100 || y < -100 || y > height + 100) continue;
      const trailZ = Math.max(.1, star.z + stretch * (.09 + .12 / star.z));
      const tx = cx + star.x / trailZ * focal;
      const ty = cy + sy / trailZ * focal + Math.max(-32, Math.min(32, velocity * .009 / star.z));
      // Keep streaks crossing an edge even when their heads are outside it.
      const pad = star.glint ? 9 : 3;
      const outside = x < -pad || x > width + pad || y < -pad || y > height + pad;
      if (outside && ((x < -pad && tx < -pad) || (x > width + pad && tx > width + pad) ||
          (y < -pad && ty < -pad) || (y > height + pad && ty > height + pad))) continue;
      const fade = Math.min(1, (star.z - .14) * 3, (3.94 - star.z) * 3);
      const alpha = Math.min(.95, star.alpha * (.8 + 1.6 / star.z) * fade * intensity);
      const radius = Math.min(2.1, Math.max(.35, star.radius * .9 / star.z) + extraRadius);
      const dx = x - tx, dy = y - ty;
      ctx.globalAlpha = alpha;
      const length2 = dx * dx + dy * dy;
      if (length2 > 1) {
        // The same unit gradient fits every trail. Uniform scaling keeps the
        // round caps circular; compensate its width in local coordinates.
        const a = dx * pixelRatio, b = dy * pixelRatio;
        ctx.setTransform(a, b, -b, a, tx * pixelRatio, ty * pixelRatio);
        ctx.lineWidth = radius * .9 / Math.sqrt(length2);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1, 0); ctx.stroke();
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }
      if (outside) continue;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      // Sparse Spinners glints: more distant stars remain simple dots.
      if (star.glint && star.z < 2.2 && warp < .2) {
        const size = radius * 3.5;
        ctx.globalAlpha = alpha * (.45 + Math.sin(elapsed * .5 + star.phase) * .15);
        ctx.beginPath();
        ctx.moveTo(x, y - size); ctx.lineTo(x + radius * .45, y - radius * .45);
        ctx.lineTo(x + size, y); ctx.lineTo(x + radius * .45, y + radius * .45);
        ctx.lineTo(x, y + size); ctx.lineTo(x - radius * .45, y + radius * .45);
        ctx.lineTo(x - size, y); ctx.lineTo(x - radius * .45, y - radius * .45);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // A brief, occasional diagonal meteor, separate from the radial travel trails.
    if (moving && warp < .02 && elapsed >= nextMeteor && !meteor) {
      meteor = {
        x: width * (.08 + Math.random() * .55),
        y: height * (.05 + Math.random() * .28),
        vx: Math.max(240, width * .32), vy: Math.max(150, height * .28),
        age: 0, life: 1.2 + Math.random() * .35,
      };
      nextMeteor = elapsed + 3 + Math.random() * 2;
    }
    if (meteor && moving) {
      meteor.age += dt;
      const progress = meteor.age / meteor.life;
      if (progress >= 1 || warp > .05) { meteor = null; return; }
      meteor.x += meteor.vx * dt; meteor.y += meteor.vy * dt;
      const glow = Math.sin(progress * Math.PI) ** 1.5;
      const length = Math.min(190, width * .22) * Math.min(1, progress * 5);
      const angle = Math.atan2(meteor.vy, meteor.vx);
      const tx = meteor.x - Math.cos(angle) * length;
      const ty = meteor.y - Math.sin(angle) * length;
      const trail = ctx.createLinearGradient(tx, ty, meteor.x, meteor.y);
      trail.addColorStop(0, 'rgba(178,122,255,0)');
      trail.addColorStop(.65, `rgba(210,177,255,${glow * .2})`);
      trail.addColorStop(1, `rgba(248,234,255,${glow * .95})`);
      ctx.strokeStyle = trail; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(meteor.x, meteor.y); ctx.stroke();
      ctx.fillStyle = `rgba(255,248,255,${glow})`;
      ctx.beginPath(); ctx.arc(meteor.x, meteor.y, 1.35, 0, Math.PI * 2); ctx.fill();
    }
  }
  function tick(time) {
    frame = 0;
    const sampledScroll = readScroll();
    // Draw every frame offered by the display, including 120/144Hz screens.
    // Motion remains time-based so a higher refresh rate does not speed it up.
    const dt = previous ? Math.min((time - previous) / 1000, .045) : 0;
    previous = time;
    const moving = enabled();
    if (moving) {
      // Only the pinned intro consumes scroll as forward motion. Count the
      // rest of a swipe vertically, even when it crosses both in one frame.
      const delta = time > ignoreUntil ? verticalScroll(sampledScroll) - verticalScroll(scroll) : 0;
      const travel = flight == null ? 0 : flight - previousFlight;
      previousFlight = flight;
      depthDelta = 2.85 * travel;
      targetScrollOffset -= delta;
      const oldOffset = scrollOffset;
      // Interpolate the camera, never the page: sparse native scroll samples
      // and iOS overscroll must not teleport stars or spike their trails.
      scrollOffset = touchInput
        ? scrollOffset + (targetScrollOffset - scrollOffset) * (1 - Math.exp(-dt * 18))
        : targetScrollOffset;
      const ease = 1 - Math.exp(-dt * 10);
      depthVelocity += ((dt ? travel / dt : 0) - depthVelocity) * ease;
      velocity += ((dt ? (oldOffset - scrollOffset) / dt : 0) - velocity) * ease;
      if (!centeredFlight || time >= travelStart + travelDuration) {
        panX += (targetX - panX) * (1 - Math.exp(-dt * 3));
        panY += (targetY - panY) * (1 - Math.exp(-dt * 3));
      }
      elapsed += dt;
    } else velocity = depthVelocity = depthDelta = 0;
    scroll = sampledScroll;
    render(moving ? dt : 0, time);
    if (moving) frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame); frame = 0; previous = 0; sampleScroll(); scroll = readScroll();
    targetScrollOffset = scrollOffset;
    if (ready) frame = requestAnimationFrame(tick);
  }
  async function initialize() {
    if (ready || initializing) return;
    initializing = true;
    try {
      // The shipped bundle has the same tiles as the static sky, ready on first entry.
      const tiles = typeof __STAR_TILES__ !== 'undefined' ? __STAR_TILES__ : await Promise.all(['far', 'near'].map(async name => {
        const response = await fetch(`/assets/sky/stars-${name}.svg`);
        if (!response.ok) throw Error('Star tile unavailable');
        return response.text();
      }));
      const dots = tiles.flatMap(tile => {
        const svg = new DOMParser().parseFromString(tile, 'image/svg+xml');
        return [...svg.querySelectorAll('circle')].map(dot => ['cx', 'cy', 'r', 'opacity'].map(key => Number(dot.getAttribute(key))));
      });
      canvas = document.createElement('canvas'); canvas.className = 'scroll-star-canvas';
      ctx = canvas.getContext('2d'); if (!ctx) return;
      trailGradient = ctx.createLinearGradient(0, 0, 1, 0);
      trailGradient.addColorStop(0, 'rgba(174,127,255,0)');
      trailGradient.addColorStop(.65, 'rgba(216,188,255,.35)');
      trailGradient.addColorStop(1, 'rgb(244,236,255)');
      distantStars = createDistantStars();
      host.prepend(canvas);
      const atmosphere = document.querySelector('.space-atmosphere');
      if (atmosphere) drawNebula = createNebula(atmosphere);
      const count = innerWidth < 768 ? 600 : 1180;
      stars = Array.from({length: count}, (_, i) => {
        const [x, y, radius, alpha] = dots[i % dots.length];
        return {x: (hash(x + i * .37) - .5) * 5.4, y: hash(y + i * .83) * 3.6,
          z: .14 + hash(i + .42) * 3.8, radius, alpha, glint: i % 49 === 0, phase: i};
      });
      new ResizeObserver(() => {
        const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
        const ratio = Math.min(devicePixelRatio || 1, 1.75);
        if (nextWidth === width && nextHeight === height && ratio === pixelRatio) return;
        width = nextWidth; height = nextHeight; pixelRatio = ratio;
        canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0); render(0, performance.now());
      }).observe(host);
      ready = true; host.classList.add('scroll-stars-ready'); resume();
    } catch { /* Original static SVG sky is always available. */ }
    finally { initializing = false; }
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !enabled()) return;
    targetX = (e.clientX / innerWidth - .5) * -16;
    targetY = (e.clientY / innerHeight - .5) * -12;
  }, {passive: true});
  reduced.addEventListener('change', event => { prefersReduced = event.matches; initialize(); resume(); });
  document.addEventListener('visibilitychange', () => { travelStart = -10000; meteor = null; resume(); });
  initialize();
  return {
    travel(pathname = location.pathname, arrivalScroll = 0, duration = 1350, { centered = false, boost = 1, delay = 0, projectDistance = null, theme } = {}) {
      const now = performance.now();
      travelDuration = duration;
      centeredFlight = centered;
      travelBoost = boost;
      if (centered) panX = panY = 0;
      flightId++;
      if (!centered) flight = previousFlight = projectDistance;
      velocity = depthVelocity = 0;
      destination = nebulaRegion(pathname, scrollOffset + arrivalScroll);
      destination.theme = theme;
      travelStart = enabled() ? now + delay : -10000;
      meteor = null;
      nextMeteor = elapsed + 3 + Math.random() * 3;
      if (!frame) resume();
    },
    setProjectDistance(value, end = 0) {
      parallaxStart = end;
      if (flight == null || value == null) {
        previousFlight = value;
        depthVelocity = 0;
      }
      flight = value;
    },
    setPaused(value) { if (paused === value) return; paused = value; if (value) { travelStart = -10000; meteor = null; } resume(); },
    resetScroll() {
      updateScrollBounds(); sampleScroll(); scroll = readScroll(); targetScrollOffset = scrollOffset;
      velocity = depthVelocity = 0; ignoreUntil = performance.now() + 160;
    },
  };
}
