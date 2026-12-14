import { createWorlds } from './worlds.js';

const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 520px)');
const cueEnd = .115;
const launchDuration = 1080;

// Keep the measured launch distance for history returns partway through the morph.
let launchDistance = 0;
export function projectCameraAt(top, projectsLink) {
  if (!motion.matches) return { arrivalScroll: top };
  if (projectsLink) return { projectDistance: 1, arrivalScroll: 0 };
  return {
    projectDistance: launchDistance ? clamp(top / launchDistance) : 0,
    arrivalScroll: Math.max(0, top - launchDistance),
  };
}

// Set the final page height before restoring scroll history on a route change.
export function prepareProjectFlight(main) {
  const stage = main.querySelector('.flight-stage');
  if (!stage) return;
  main.classList.toggle('flight-on', motion.matches);
  if (motion.matches) alignList(stage);
}

// Continue after the first caption with the same gap as the rest of the list.
function alignList(stage) {
  const first = stage.querySelector('.work-card');
  const tail = stage.offsetHeight - first.offsetTop - first.offsetHeight;
  stage.closest('.work-section').style.setProperty('--launch-tail', tail + 'px');
}

const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// Round the tiny spark into an ellipse while it's still luminous. The four
// arcs then stay tangent to the sides as they stretch into the cover corners.
function coverOutline(w, h, radius, distance) {
  const round = smooth((distance - .05) / .125);
  const spread = smooth((distance - .175) / .71);
  const rx = mix(w / 2, radius, spread);
  const ry = mix(h / 2, radius, spread);
  // Circular at both ends, fuller shoulders midway through the reveal.
  const handle = .552285 + .24 * Math.sin(Math.PI * spread);
  const dx = rx * (1 - handle);
  const dy = ry * (1 - handle);
  // The initial controls match the scroll cue's 22 × 60 SVG silhouette.
  const right = mix(w * 10 / 22, dx, round);
  const upper = mix(h * 42 / 60, 0, round);
  const side = mix(w * 9 / 22, 0, round);
  const top = mix(h * 46 / 60, dy, round);
  const tip = mix(h * 49 / 60, ry, round);
  const lower = mix(w * 7 / 22, 0, round);
  const bottom = mix(h * 51 / 60, h - dy, round);
  const foot = mix(h * 53 / 60, h, round);
  const end = mix(h * 49 / 60, h - ry, round);
  return `path("M${rx} 0 H${w - rx}` +
    ` C${w - right} ${upper} ${w - side} ${top} ${w} ${tip} V${end}` +
    ` C${w - lower} ${bottom} ${w - right} ${foot} ${w - rx} ${h} H${rx}` +
    ` C${right} ${foot} ${lower} ${bottom} 0 ${end} V${tip}` +
    ` C${side} ${top} ${right} ${upper} ${rx} 0 Z")`;
}

// Only the first project is pinned. Once the star opens, the sticky stage
// reaches the end of its parent and scrolls away with the rest of the page.
export function initProjectFlight(main, sky, resetScroll) {
  const stage = main.querySelector('.flight-stage');
  if (!stage) return;
  const launch = stage.parentElement;
  const card = stage.querySelector('.work-card');
  const visual = card.querySelector('.project-visual');
  const caption = card.querySelector('.work-caption');
  const cue = stage.querySelector('.flight-start');
  const label = cue.querySelector('.flight-orbit');
  const spark = cue.querySelector('.flight-spark');
  const intro = main.querySelector('.home-intro');
  const events = new AbortController();
  const { signal } = events;
  let origin, step, width, height, radius, sx, sy, scale, offset, drawWorlds;
  let stageWidth, stageHeight, sparkOutline, cardOutline;
  let frame = 0, lastTime, displayed;
  const progress = () => (scrollY - origin) / step;
  let automatic, controls, finger, fromList;

  // The Projects anchor can land a pixel past the sticky boundary.
  const belowStage = () => scrollY > origin + step + 2;

  // Remove blocking listeners entirely for native scrolling through the list.
  function syncControls() {
    const enabled = motion.matches && step > 0 && (automatic || !belowStage());
    if (!enabled) {
      controls?.abort();
      controls = finger = null;
    } else if (!controls) {
      controls = new AbortController();
      const options = { capture: true, passive: false, signal: controls.signal };
      window.addEventListener('wheel', wheel, options);
      window.addEventListener('touchstart', touchStart, { ...options, passive: true });
      window.addEventListener('touchmove', touchMove, options);
      window.addEventListener('keydown', keyDown, options);
    }
  }

  function start(to) {
    if (automatic) return automatic.to === to;
    if (!motion.matches || !(step > 0) || belowStage() || main.inert ||
        main.classList.contains('is-leaving') || document.querySelector('dialog[open]')) return false;
    const from = clamp(progress());
    if (Math.abs(to - from) * step < 1) return false;
    resetScroll();
    fromList = false;
    automatic = { time: performance.now(), to };
    document.documentElement.classList.add('flight-scrolling');
    syncControls();
    if (!frame) frame = requestAnimationFrame(render);
    return true;
  }
  function cancel() {
    automatic = finger = null;
    // An explicit Home/back-to-top scroll already has its own easing.
    // Crossing the stage on that trip must not start a second animation.
    fromList = false;
    document.documentElement.classList.remove('flight-scrolling');
    syncControls();
  }
  function wheel(event) {
    if (event.ctrlKey || event.defaultPrevented) return;
    if (automatic || (Math.abs(event.deltaY) > Math.abs(event.deltaX) && start(event.deltaY > 0 ? 1 : 0))) {
      if (event.cancelable) event.preventDefault();
      // Lenis listens on the bubbling phase and would otherwise queue the delta.
      event.stopPropagation();
    }
  }
  function touchStart(event) {
    // iOS Safari updates the same Touch object as the finger moves.
    // Snapshot the coordinates so the starting point stays fixed.
    const point = event.touches[0];
    finger = event.touches.length === 1 ? { clientX: point.clientX, clientY: point.clientY } : null;
  }
  function touchMove(event) {
    if (!finger || event.touches.length !== 1) return;
    const point = event.touches[0];
    const dy = finger.clientY - point.clientY;
    if (!automatic && (Math.abs(dy) <= Math.abs(finger.clientX - point.clientX) || !start(dy > 0 ? 1 : 0))) return;
    // The compositor can already own a second swipe during touch momentum.
    // Still launch in that case: the root lock stops the remaining momentum.
    if (event.cancelable) event.preventDefault();
    event.stopPropagation();
  }
  function keyDown(event) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented ||
        event.target.isContentEditable || event.target.closest?.('input, textarea, select, button, dialog')) return;
    const down = event.key === 'ArrowDown' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey);
    const up = event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey);
    if (automatic && (down || up || event.key === 'Home' || event.key === 'End')) event.preventDefault();
    else if ((down || up) && start(down ? 1 : 0)) event.preventDefault();
  }

  // Both copies share the SVG clock so letters can enter and leave the tail together.
  function syncOrbit() {
    if (!motion.matches || document.hidden || cue.inert || cue.matches(':hover, :focus-visible')) {
      label.pauseAnimations();
    } else {
      label.unpauseAnimations();
    }
  }

  function render(now) {
    frame = 0;
    if (!motion.matches) return;
    const dt = Math.max(0, Math.min(32, now - lastTime || 16));
    lastTime = now;
    if (automatic) {
      // One clock for the document, sky and cover. No second easing tail
      // after the first card lands, even if the viewport resized mid-swipe.
      automatic.from ??= clamp(progress());
      const t = clamp((now - automatic.time) / launchDuration);
      displayed = mix(automatic.from, automatic.to, smooth(t));
      window.scrollTo({ top: origin + step * displayed, behavior: 'instant' });
      if (t < 1) frame = requestAnimationFrame(render);
      else cancel();
    } else {
      const target = clamp(progress());
      if (displayed == null) displayed = target;
      const delta = target - displayed;
      const change = delta * (1 - Math.exp(-dt / 48));
      displayed += Math.sign(delta) * Math.min(Math.abs(change), dt / 260);
      if (Math.abs(target - displayed) < .0005) displayed = target;
      else frame = requestAnimationFrame(render);
    }

    const distance = displayed;
    if (!main.classList.contains('is-leaving')) sky.setProjectDistance(distance, origin + step);
    drawWorlds(distance, stageWidth, stageHeight);
    label.style.opacity = 1 - smooth(distance / cueEnd);
    spark.style.opacity = 1 - smooth(distance / .05);
    intro.style.opacity = 1 - smooth((distance - .12) / .39);
    if (cue.inert !== (distance > cueEnd)) {
      cue.inert = distance > cueEnd;
      syncOrbit();
    }
    if (card.inert !== (distance < .7)) card.inert = distance < .7;
    card.style.opacity = smooth(distance / .035);
    if (distance < .91) {
      const rise = smooth(distance / .91);
      const grow = smooth((distance - .055) / .855);
      const aspect = smooth((distance - .09) / .235);
      const x = mix(mix(sx, scale, aspect), 1, grow);
      const y = mix(mix(sy, scale, aspect), 1, grow);
      visual.style.transform = 'translateY(' + (1 - rise) * offset + 'px) scale(' + x + ',' + y + ')';
      visual.style.clipPath = distance <= .05 ? sparkOutline : distance >= .885 ? cardOutline
        : coverOutline(width, height, radius, distance);
      visual.style.setProperty('--shine', 1 - smooth((distance - .145) / .205));
      const ink = smooth((distance - .62) / .27);
      caption.style.opacity = ink;
      caption.style.transform = 'translateY(' + ((1 - ink) * 16) + 'px)';
    } else {
      clearMorph();
    }
  }
  function clearMorph() {
    visual.style.removeProperty('transform');
    visual.style.removeProperty('clip-path');
    visual.style.removeProperty('--shine');
    caption.style.removeProperty('opacity');
    caption.style.removeProperty('transform');
  }
  function schedule() {
    if (!motion.matches || automatic) return;
    // An upward flick can start below the sticky stage. Take over as it
    // crosses the first card, even if the finger is no longer on the screen.
    if (!controls && belowStage()) return;
    if (belowStage()) fromList = true;
    else if (fromList && progress() < 1) {
      fromList = false;
      if (start(0)) return;
    }
    syncControls();
    if (frame || displayed === clamp(progress())) return;
    frame = requestAnimationFrame(render);
  }
  function measure() {
    if (!motion.matches) return;
    origin = launch.getBoundingClientRect().top + scrollY;
    step = launch.offsetHeight - stage.offsetHeight;
    if (step <= 0) return;
    launchDistance = step;
    stageWidth = stage.clientWidth;
    stageHeight = stage.clientHeight;
    const star = spark.getBoundingClientRect();
    const style = getComputedStyle(visual);
    width = parseFloat(style.width);
    height = parseFloat(style.height);
    radius = parseFloat(style.borderTopLeftRadius);
    sx = star.width * 22 / 24 / width;
    sy = star.height / height;
    scale = Math.sqrt(sx * sy);
    sparkOutline = coverOutline(width, height, radius, 0);
    cardOutline = coverOutline(width, height, radius, 1);
    offset = star.top + star.height / 2 - stage.getBoundingClientRect().top - visual.offsetTop - height / 2;
    alignList(stage);
    fromList = belowStage();
    syncControls();
    cancelAnimationFrame(frame);
    render(performance.now());
  }
  function sync() {
    main.classList.toggle('flight-on', motion.matches);
    if (motion.matches) {
      drawWorlds ??= createWorlds(stage, main.querySelector('.project-list'));
      measure();
    } else {
      cancel();
      displayed = undefined;
      sky.setProjectDistance(null);
      cue.inert = card.inert = false;
      for (const el of [intro, label, spark, card]) el.style.removeProperty('opacity');
      clearMorph();
    }
    syncOrbit();
  }
  const size = new ResizeObserver(measure);
  size.observe(stage);
  size.observe(card);
  window.addEventListener('scroll', schedule, { passive: true, signal });
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    cue.addEventListener(event, syncOrbit, { signal });
  }
  document.addEventListener('visibilitychange', syncOrbit, { signal });
  motion.addEventListener('change', sync, { signal });
  sync();
  function destroy() {
    document.documentElement.classList.remove('flight-scrolling');
    controls?.abort();
    events.abort();
    size.disconnect();
    cancelAnimationFrame(frame);
    sky.setProjectDistance(null);
  }
  return { start, cancel, destroy };
}
