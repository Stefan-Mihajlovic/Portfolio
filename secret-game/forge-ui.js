import { CUSTOM_MAX_POWER, CUSTOM_PARTS, computeCustomStats, formatShareCode, drawModulePreview } from './art.js';

const forgeScreen = document.querySelector('#forge-screen');
const forgeNodesEl = document.querySelector('#forge-nodes');
const forgePaintsEl = document.querySelector('#forge-paints');
const forgeCodeVal = document.querySelector('#forge-code-val');
const forgePwrText = document.querySelector('#forge-pwr-text');
const forgePwrBars = document.querySelector('#forge-pwr-bars');
const forgeStatsEl = document.querySelector('#forge-stats');

const FORGE_STAT_ICONS = {
  speed:
    '<svg class="forge-stat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17 11 12 5 7"/><path d="M12 17 18 12 12 7"/><path d="M19 15.5 22 12 19 8.5" opacity="0.55"/></svg>',
  fire:
    '<svg class="forge-stat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2"/></svg>',
  cool:
    '<svg class="forge-stat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25l-16.4 9.5"/><path d="M9.6 4.8 12 7l2.4-2.2M9.6 19.2 12 17l2.4 2.2M4.8 10.6 7.6 9.5 6.4 6.7M19.2 13.4 16.4 14.5 17.6 17.3M17.6 6.7 16.4 9.5 19.2 10.6M6.4 17.3 7.6 14.5 4.8 13.4"/></svg>',
};

export const FORGE_SLOTS = {
  nose: { label: 'Hull', items: CUSTOM_PARTS.nose, side: 'left' },
  wings: { label: 'Wings', items: CUSTOM_PARTS.wings, side: 'left' },
  weapon: { label: 'Weapon', items: CUSTOM_PARTS.weapon, side: 'right' },
  engine: { label: 'Engine', items: CUSTOM_PARTS.engine, side: 'right' },
};

// Keep controls mounted so changing parts preserves focus, scroll and animations.
const paintLabel = document.querySelector('#paint-name');
const forgeMeters = [
  ['hull', 'Hull', '<path d="m12 2 9 19-9-4-9 4zM12 8v9"/>'],
  ['shield', 'Shield', '<path d="M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M12 6v12"/>'],
  ['speed', 'Speed', FORGE_STAT_ICONS.speed],
  ['fire', 'Fire rate', FORGE_STAT_ICONS.fire],
  ['cool', 'Cooling', FORGE_STAT_ICONS.cool],
];
const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.22,.75,.25,1)';

function setLabel(el, value) {
  if (el.textContent === value) return;
  if (el.textContent && !motionOff.matches) {
    el.animate([{ opacity: 0.22, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], {duration: 270, easing: ease});
  }
  el.textContent = value;
}

function setMeter(el, value, unit = '', decimals = 0) {
  const to = Number(value.toFixed(decimals));
  if (el.targetValue === to) return;
  const from = parseFloat(el.textContent);
  el.targetValue = to;
  cancelAnimationFrame(el.counter);
  if (motionOff.matches || !Number.isFinite(from)) {
    el.textContent = to.toFixed(decimals) + unit;
    return;
  }
  const start = performance.now();
  const tick = now => {
    const t = Math.min(1, Math.max(0, now - start) / 340);
    el.textContent = (to + (from - to) * (1 - t) ** 3).toFixed(decimals) + unit;
    if (t < 1) el.counter = requestAnimationFrame(tick);
  };
  el.counter = requestAnimationFrame(tick);
  el.animate([{ color: to > from ? '#79f7d8' : '#ff997a' }, { color: '#fff7e8' }], 650);
}

const preview = '<canvas width="160" height="160" aria-hidden="true"></canvas>';
const bolt = '<svg class="power-bolt" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><path d="M7 0 0 9H5L4 16 12 6H7Z"/></svg>';
function meterIcon(path) {
  return path.startsWith('<svg') ? path :
    `<svg class="forge-stat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}
forgeStatsEl.innerHTML = forgeMeters.map(([id, label, icon]) => {
  const vital = id === 'hull' || id === 'shield';
  const bar = vital ? `<span class="forge-vitals-bars" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="4">
      ${`<i class="${id}-pip spent"></i>`.repeat(4)}
    </span>` : '';
  return `<div class="forge-stat-chip ${id}">${meterIcon(icon)}
    <span class="${vital ? 'forge-vital' : ''}"><small>${label}</small><b></b>${bar}</span>
  </div>`;
}).join('');

function updateVital(bar, value) {
  const previous = Number(bar.getAttribute('aria-valuenow'));
  if (previous === value) return;
  bar.setAttribute('aria-valuenow', value);
  [...bar.children].forEach((pip, i) => {
    const filled = i < value;
    if (filled === (i < previous)) return;
    pip.style.setProperty('--pip-delay', (filled ? i - previous : previous - i - 1) * 65 + 'ms');
    pip.classList.toggle('spent', !filled);
    pip.classList.toggle('is-filling', filled);
    pip.classList.toggle('is-draining', !filled);
  });
}
forgePwrBars.innerHTML = '<i></i>'.repeat(CUSTOM_MAX_POWER);

for (const [key, slot] of Object.entries(FORGE_SLOTS)) {
  const wrap = forgeNodesEl.querySelector(`.forge-slot-wrap[data-slot="${key}"]`);
  const node = wrap.querySelector('.forge-node');
  const picker = wrap.querySelector('.forge-inline-picker');
  node.innerHTML = `
    <span class="module-art">${preview}</span>
    <span class="forge-node-text">
      <span class="forge-type">${slot.label}<span class="power-cost">${bolt}<b></b></span></span>
      <strong></strong><small></small>
    </span>
    <svg class="forge-toggle" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 7 6 6 6-6"/></svg>`;
  picker.hidden = false;
  picker.id = 'choose-' + key;
  node.setAttribute('aria-controls', picker.id);
  picker.innerHTML = `<div class="tray-clip"><div class="tray-body">
    <div class="forge-options">${slot.items.map(opt => `
      <button type="button" class="forge-opt" data-part-key="${key}" data-part-id="${opt.id}">
        ${preview}<span><strong>${opt.name}</strong><small>${opt.desc}</small></span>
        <span class="power-cost" aria-label="${opt.pwr} power">${bolt}${opt.pwr}</span>
      </button>`).join('')}</div>
    <div class="forge-picker-actions">
      ${key === 'weapon' ? '<button type="button" class="forge-test">Test fire</button>' : ''}
      <button type="button" class="forge-apply-btn">Apply build</button>
    </div>
  </div></div>`;
  Object.assign(slot, { wrap, node, picker, options: [...picker.querySelectorAll('.forge-opt')] });
}
for (const paint of CUSTOM_PARTS.paint) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'forge-paint-chip';
  btn.title = paint.name;
  btn.setAttribute('aria-label', paint.name + ' paint');
  btn.dataset.partKey = 'paint';
  btn.dataset.partId = paint.id;
  btn.innerHTML = paint.swatch.map(color => `<i style="background:${color}"></i>`).join('');
  forgePaintsEl.append(btn);
}

function updatePreview(canvas, build, key, id) {
  const signature = id + '-' + build.paint;
  if (canvas.dataset.preview === signature) return;
  drawModulePreview(canvas, build, key, id);
  if (canvas.dataset.preview && !motionOff.matches) {
    canvas.animate([{ opacity: 0.14, scale: 0.74 }, { opacity: 1, scale: 1 }], { duration: 360, easing: ease });
  }
  canvas.dataset.preview = signature;
}

export function updateForgeUI(b, active, dirty) {
  const stats = computeCustomStats(b);
  const values = [[stats.hull], [stats.shields], [stats.speed], [1 / stats.fireRate, '/s', 1], [100 / stats.heatMult, '%']];
  forgeStatsEl.querySelectorAll('b').forEach((el, i) => setMeter(el, ...values[i]));
  updateVital(forgeStatsEl.querySelector('.hull .forge-vitals-bars'), stats.hull);
  updateVital(forgeStatsEl.querySelector('.shield .forge-vitals-bars'), stats.shields);
  setLabel(forgeCodeVal, formatShareCode(b));
  setLabel(paintLabel, CUSTOM_PARTS.paint[b.paint].name);
  setLabel(forgePwrText, `${stats.power} / ${CUSTOM_MAX_POWER}`);
  forgePwrText.classList.toggle('is-max', stats.power >= CUSTOM_MAX_POWER);
  [...forgePwrBars.children].forEach((seg, index) => {
    seg.classList.toggle('on', index < stats.power);
    seg.style.transitionDelay = Math.abs(stats.power - index) * 18 + 'ms';
  });
  if (active) forgeScreen.dataset.activeSide = FORGE_SLOTS[active].side;
  else delete forgeScreen.dataset.activeSide;

  for (const [key, slot] of Object.entries(FORGE_SLOTS)) {
    const {wrap, node, picker, options} = slot;
    const part = slot.items[b[key]];
    const open = key === active;
    wrap.dataset.state = open ? 'active' : 'idle';
    node.setAttribute('aria-pressed', open);
    node.setAttribute('aria-expanded', open);
    setLabel(node.querySelector('.power-cost b'), String(part.pwr));
    node.querySelector('.power-cost').setAttribute('aria-label', part.pwr + ' power');
    setLabel(node.querySelector('strong'), part.name);
    setLabel(node.querySelector('small'), part.desc);
    updatePreview(node.querySelector('canvas'), b, key, part.id);
    picker.inert = !open;
    options.forEach((btn, index) => {
      const opt = slot.items[index];
      const excess = stats.power - part.pwr + opt.pwr - CUSTOM_MAX_POWER;
      btn.disabled = excess > 0;
      btn.title = excess > 0 ? `Requires ${excess} more power` : '';
      btn.setAttribute('aria-pressed', opt.id === part.id);
      updatePreview(btn.querySelector('canvas'), b, key, opt.id);
    });
    const apply = picker.querySelector('.forge-apply-btn');
    apply.id = open ? 'forge-apply' : '';
    apply.disabled = !dirty;
  }
  for (const btn of forgePaintsEl.children) btn.setAttribute('aria-pressed', Number(btn.dataset.partId) === b.paint);
}
