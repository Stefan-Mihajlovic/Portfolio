// Shared ink-and-enamel aerospace palette & seamless high-craft multi-sector space backgrounds.
import { renderFoe } from './enemy-art.js';
export const PALETTE = {
  ink: '#0d1422',
  deep: '#080c16',
  paper: '#faf1d6',
  cream: '#efe4c6',
  steel: '#8395a3',
  shadow: '#3f5069',
  teal: '#79e3d5',
  cyan: '#9bf3f7',
  vermilion: '#fa754d',
  amber: '#ffbe78',
  rose: '#df7b95',
  violet: '#a88be0',
  gold: '#ffe18c',
};

const { ink, paper, steel, shadow, vermilion, teal, amber, gold } = PALETTE;
const TAU = Math.PI * 2;

function plates(spec) {
  return spec.map(([color, path]) => [color, new Path2D(path)]);
}

function print(ctx, layers, colorMap = null) {
  for (const [color, path] of layers) {
    ctx.fillStyle = (colorMap && colorMap[color]) || color;
    ctx.fill(path);
  }
}

// Unlockable Ship Skins / Liveries (coin sink for maxed hangars!)
export const SHIP_SKINS = [
  {
    id: 'standard',
    name: 'Standard',
    cost: 0,
    swatch: ['#faf1d6', '#8395a3', '#79e3d5'],
    accent: null,
    map: null,
  },
  {
    id: 'solar',
    name: 'Solar Gold',
    cost: 450,
    swatch: ['#fff1c2', '#c49648', '#ff6e42'],
    accent: '#ffe18c',
    map: {
      '#faf1d6': '#fff1c2',
      '#8395a3': '#c49648',
      '#3f5069': '#6b4724',
      '#fa754d': '#ff5c3d',
      '#79e3d5': '#ffe18c',
      '#ffd18a': '#ff9e5e',
      '#9be9ff': '#ffe18c',
      '#e4fff5': '#fffbe0',
    },
  },
  {
    id: 'crimson',
    name: 'Crimson Ace',
    cost: 750,
    swatch: ['#f7e4e4', '#bd4a52', '#ffcf6e'],
    accent: '#ff8b78',
    map: {
      '#faf1d6': '#f7e4e4',
      '#8395a3': '#bd4a52',
      '#3f5069': '#59202e',
      '#fa754d': '#ffcf6e',
      '#79e3d5': '#ff8b78',
      '#ffd18a': '#ff8b78',
      '#9be9ff': '#ff9f8a',
      '#e4fff5': '#fff0ec',
    },
  },
  {
    id: 'stealth',
    name: 'Void Stealth',
    cost: 1200,
    swatch: ['#6c7c94', '#2c374a', '#c89eff'],
    accent: '#c89eff',
    map: {
      '#faf1d6': '#6c7c94',
      '#8395a3': '#2c374a',
      '#3f5069': '#161e2b',
      '#fa754d': '#b388ff',
      '#79e3d5': '#c89eff',
      '#ffd18a': '#c89eff',
      '#9be9ff': '#c89eff',
      '#e4fff5': '#f0e4ff',
    },
  },
];

export function getSkin(skinId = 'standard') {
  return SHIP_SKINS.find((s) => s.id === skinId) || SHIP_SKINS[0];
}

export function getSkinAccent(skinId, fallback) {
  return getSkin(skinId).accent || fallback;
}

// --- PLAYER SHIPS (Reworked high-craft ink-and-enamel aerospace hulls; canopy separated for crisp 2.5D roll) ---

const kestrelHull = plates([
  [
    ink,
    'M0 -54 Q6 -49 10 -26 L16 -8 22 -2 25 -22 30 -20 32 7 49 25 49 36 31 32 28 42 18 40 15 28 9 28 7 45 -7 45 -9 28 -15 28 -18 40 -28 42 -31 32 -49 36 -49 25 -32 7 -30 -20 -25 -22 -22 -2 -16 -8 -10 -26 Q-6 -49 0 -54Z',
  ],
  // Swept delta wings + layered bevel plates
  [steel, 'M-7 -18 -16 2 -46 26 -46 33 -19 26 -7 16Z M7 -18 16 2 46 26 46 33 19 26 7 16Z'],
  [paper, 'M-9 -12 -14 3 -44 27 -27 21 -10 11Z M9 -12 14 3 44 27 27 21 10 11Z'],
  [shadow, 'M-44 32 -19 21 -10 14 -13 24Z M44 32 19 21 10 14 13 24Z'],
  [vermilion, 'M-40 23 -35 19 -30 18 -36 25 -43 29Z M40 23 35 19 30 18 36 25 43 29Z'],
  [teal, 'M-46 26 -42 25 -42 30 -46 31Z M46 26 42 25 42 30 46 31Z'],
  // Twin dorsal stabilizer nacelles & forward intake pylons
  [
    steel,
    'M-26 -19 -21 2 -17 16 -19 37 -26 39 -28 28 -30 15Z M26 -19 21 2 17 16 19 37 26 39 28 28 30 15Z',
  ],
  [paper, 'M-26 -17 -23 5 -25 27 -28 19Z M26 -17 23 5 25 27 28 19Z'],
  [ink, 'M-27 28 -19 26 -19 34 -27 36Z M27 28 19 26 19 34 27 36Z'],
  [teal, 'M-26 33 -20 32 -20 36 -26 37Z M26 33 20 32 20 36 26 37Z'],
  // Sculpted central fuselage with recessed side vents & crisp ceramic highlights
  [steel, 'M0 -51 Q6 -42 10 -20 L14 9 7 33 6 42 -6 42 -7 33 -14 9 -10 -20 Q-6 -42 0 -51Z'],
  [paper, 'M0 -49 -2 -18 -8 2 -7 15 -11 8 -8 -19 Q-5 -40 0 -49Z M2 -43 8 -18 10 0 5 -15Z'],
  [shadow, 'M0 -34 7 -17 11 10 5 28 0 36 -5 28 -7 11Z'],
  [ink, 'M-11 -4 -8 -4 -8 6 -11 6Z M8 -4 11 -4 11 6 8 6Z'],
  [paper, 'M-8 14 -2 18 -2 27 -6 23Z M8 14 2 18 2 27 6 23Z'],
  [vermilion, 'M-7 27 -2 30 -2 36 -6 32Z M7 27 2 30 2 36 6 32Z'],
  [ink, 'M-6 36 6 36 6 43 -6 43Z'],
  [teal, 'M-4.5 38 4.5 38 3.5 41.5 -3.5 41.5Z'],
]);

const falconHull = plates([
  [
    ink,
    'M0 -58 L9 -28 17 -12 42 -28 47 -15 31 14 35 36 21 33 13 26 8 44 -8 44 -13 26 -21 33 -35 36 -31 14 -47 -15 -42 -28 -17 -12 -9 -28Z',
  ],
  // Forward-swept predator wings + razor ceramic leading edge
  [steel, 'M-10 -10 -40 -24 -44 -14 -26 17 -10 19Z M10 -10 40 -24 44 -14 26 17 10 19Z'],
  [paper, 'M-12 -9 -39 -22 -32 -7 -16 8Z M12 -9 39 -22 32 -7 16 8Z'],
  [vermilion, 'M-38 -21 -42 -14 -33 -3 -30 -10Z M38 -21 42 -14 33 -3 30 -10Z'],
  [amber, 'M-24 -8 -18 -5 -22 6 -27 3Z M24 -8 18 -5 22 6 27 3Z'],
  // Twin angled afterburner tail fins
  [shadow, 'M-28 13 -31 32 -19 29 -13 14Z M28 13 31 32 19 29 13 14Z'],
  [steel, 'M-26 16 -27 27 -20 25 -17 16Z M26 16 27 27 20 25 17 16Z'],
  [amber, 'M-25 27 -19 28 -19 32 -25 31Z M25 27 19 28 19 32 25 31Z'],
  // Razor needle fuselage + dorsal spine
  [steel, 'M0 -54 L8 -26 13 10 7 40 -7 40 -13 10 -8 -26Z'],
  [paper, 'M0 -52 -2 -19 -8 8 -4 26 -10 10 -6 -24Z M2 -46 6 -22 9 2 4 -15Z'],
  [shadow, 'M0 -28 5 -12 8 12 4 30 0 35 -4 30 -8 12 -5 -12Z'],
  [vermilion, 'M-6 23 -2 26 -2 33 -5 30Z M6 23 2 26 2 33 5 30Z'],
  [ink, 'M-6 35 6 35 6 42 -6 42Z'],
  ['#ffd18a', 'M-4.5 37 4.5 37 3.5 40.5 -3.5 40.5Z'],
]);

const aegisHull = plates([
  [
    ink,
    'M0 -48 L13 -34 17 -15 27 -26 39 -19 48 10 45 36 27 39 22 30 12 34 9 43 -9 43 -12 34 -22 30 -27 39 -45 36 -48 10 -39 -19 -27 -26 -17 -15 -13 -34Z',
  ],
  // Heavy fortress bulwark wings with layered armor plates & cyan shield emitters
  [steel, 'M-13 -13 -27 -23 -37 -16 -45 10 -42 32 -27 35 -16 19Z M13 -13 27 -23 37 -16 45 10 42 32 27 35 16 19Z'],
  [paper, 'M-27 -20 -35 -15 -41 9 -32 17 -22 -4Z M27 -20 35 -15 41 9 32 17 22 -4Z'],
  [shadow, 'M-42 16 -41 31 -27 33 -23 18Z M42 16 41 31 27 33 23 18Z'],
  [ink, 'M-36 2 -30 2 -30 12 -36 12Z M30 2 36 2 36 12 30 12Z'],
  [teal, 'M-36 26 -27 28 -27 33 -36 31Z M36 26 27 28 27 33 36 31Z'],
  ['#9be9ff', 'M-34 -14 -28 -17 -26 -11 -32 -8Z M34 -14 28 -17 26 -11 32 -8Z'],
  // Heavy armored central prow
  [steel, 'M0 -44 L11 -31 16 10 10 38 -10 38 -16 10 -11 -31Z'],
  [paper, 'M0 -42 -4 -19 -12 8 -6 25 -13 10 -9 -28Z M3 -36 9 -20 12 4 6 -12Z'],
  [shadow, 'M0 -24 7 -8 10 14 5 30 0 34 -5 30 -10 14 -7 -8Z'],
  [vermilion, 'M-15 6 -10 10 -10 23 -15 19Z M15 6 10 10 10 23 15 19Z'],
  [ink, 'M-8 34 8 34 8 41 -8 41Z'],
  ['#9be9ff', 'M-6 36 6 36 4.5 39.5 -4.5 39.5Z'],
]);

const shipHulls = {
  kestrel: kestrelHull,
  falcon: falconHull,
  aegis: aegisHull,
};

const shipCanopies = {
  kestrel: plates([
    [ink, 'M0 -23 Q6.5 -16 6.5 -4 L4.5 8 0 13 -4.5 8 -6.5 -4 Q-6.5 -16 0 -23Z'],
    [teal, 'M0 -19 Q4 -13 4.2 -4 L3 3 -3 1 Q-4 -12 0 -19Z'],
    ['#e4fff5', 'M-1 -17 1.5 -12 -2 -3 -3 -7Z M2 -6 3 -3 1.5 1 0.8 -1Z'],
  ]),
  falcon: plates([
    [ink, 'M0 -25 Q5.5 -17 5.5 -2 L3.5 11 0 16 -3.5 11 -5.5 -2 Q-5.5 -17 0 -25Z'],
    ['#ffd18a', 'M0 -21 Q3.4 -14 3.4 -4 L2.2 5 -2.2 2 Q-3.4 -13 0 -21Z'],
    ['#fff8e0', 'M-0.8 -19 1.2 -13 -1.6 -4 -2.2 -8Z'],
  ]),
  aegis: plates([
    [ink, 'M0 -25 Q8.5 -16 8.5 -2 L6.5 11 0 15 -6.5 11 -8.5 -2 Q-8.5 -16 0 -25Z'],
    ['#9be9ff', 'M0 -21 Q5.5 -13 5.5 -4 L3.6 4 -4.2 2 Q-5.5 -12 0 -21Z'],
    ['#effcff', 'M-1.5 -18 2.2 -11 -2.4 -4 -3.6 -8Z M3 -6 4.5 -2 2.5 2 1.4 -1Z'],
  ]),
};

// --- MODULAR CUSTOM SHIP FORGE (10 PWR Budget + Shareable Build Codes LO-XXXXX) ---
export const CUSTOM_MAX_POWER = 10;

export const CUSTOM_PARTS = {
  nose: [
    { id: 0, name: 'Razor Dart', pwr: 1, hull: 2, speedMod: 25, desc: '2 Hull · Agile needle nose' },
    { id: 1, name: 'Viper Core', pwr: 2, hull: 3, speedMod: 0, desc: '3 Hull · Balanced frame' },
    { id: 2, name: 'Bastion Prow', pwr: 4, hull: 4, speedMod: -22, desc: '4 Hull · Heavy armor prow' },
  ],
  wings: [
    { id: 0, name: 'Needle Blades', pwr: 1, shields: 2, speedMod: 20, dashCd: 1.55, desc: '2 Shield · Fast dash' },
    { id: 1, name: 'Delta Swept', pwr: 2, shields: 3, speedMod: 0, dashCd: 1.85, desc: '3 Shield · Balanced lift' },
    { id: 2, name: 'Forward Canards', pwr: 3, shields: 3, speedMod: 32, dashCd: 1.42, desc: '3 Shield · Peak agility' },
    { id: 3, name: 'Aegis Bulwark', pwr: 4, shields: 4, speedMod: -18, dashCd: 2.15, desc: '4 Shield · Heavy wings' },
  ],
  weapon: [
    { id: 0, name: 'Pulse Twin', pwr: 2, kind: 'pulse', fireRate: 0.132, heatMult: 0.76, desc: 'Cool rapid twin pulse' },
    { id: 1, name: 'Seeker Pods', pwr: 3, kind: 'falcon', fireRate: 0.118, heatMult: 0.92, desc: 'Fast fire + auto seekers' },
    { id: 2, name: 'Rail-Lance', pwr: 3, kind: 'kestrel', fireRate: 0.135, heatMult: 0.96, desc: 'High-velocity piercing' },
    { id: 3, name: 'Tri-Plasma', pwr: 4, kind: 'aegis', fireRate: 0.162, heatMult: 1.08, desc: 'Heavy plasma punch' },
  ],
  engine: [
    { id: 0, name: 'Cryo Drive', pwr: 1, perk: 'cryo', speedMod: 0, heatMult: 0.78, desc: '-22% weapon heat' },
    { id: 1, name: 'Ion Afterburner', pwr: 2, perk: 'falcon', speedMod: 38, heatMult: 1.0, desc: '+Speed · Bullet-Time Dash' },
    { id: 2, name: 'Rail Capacitor', pwr: 3, perk: 'kestrel', speedMod: 8, heatMult: 1.0, desc: 'Nova fires Rail-Beam' },
    { id: 3, name: 'Mirror Core', pwr: 3, perk: 'aegis', speedMod: -6, heatMult: 1.0, desc: 'Nova reflects fire' },
  ],
  paint: [
    {
      id: 0,
      name: 'Titanium',
      accent: '#79e3d5',
      swatch: ['#faf1d6', '#8395a3', '#79e3d5'],
      map: { '#faf1d6': '#faf1d6', '#8395a3': '#8395a3', '#3f5069': '#3f5069', '#79e3d5': '#79e3d5', '#fa754d': '#fa754d', '#e4fff5': '#e4fff5' },
    },
    {
      id: 1,
      name: 'Crimson',
      accent: '#ffd66b',
      swatch: ['#f7e6e2', '#bd4a52', '#ffd66b'],
      map: { '#faf1d6': '#f7e6e2', '#8395a3': '#bd4a52', '#3f5069': '#59202e', '#79e3d5': '#ffd66b', '#fa754d': '#ff7054', '#e4fff5': '#fff8dc' },
    },
    {
      id: 2,
      name: 'Obsidian',
      accent: '#c89eff',
      swatch: ['#8392a8', '#2f3a4f', '#c89eff'],
      map: { '#faf1d6': '#8392a8', '#8395a3': '#2f3a4f', '#3f5069': '#171f2e', '#79e3d5': '#c89eff', '#fa754d': '#ff70a6', '#e4fff5': '#f4e8ff' },
    },
    {
      id: 3,
      name: 'Solar',
      accent: '#ffe18c',
      swatch: ['#fff3cc', '#c49648', '#ff6e42'],
      map: { '#faf1d6': '#fff3cc', '#8395a3': '#c49648', '#3f5069': '#6b4724', '#79e3d5': '#ffe18c', '#fa754d': '#ff5c3d', '#e4fff5': '#fffbe0' },
    },
    {
      id: 4,
      name: 'Emerald',
      accent: '#8effc8',
      swatch: ['#e4f7ee', '#4b8f78', '#8effc8'],
      map: { '#faf1d6': '#e4f7ee', '#8395a3': '#4b8f78', '#3f5069': '#1e423b', '#79e3d5': '#8effc8', '#fa754d': '#ffd166', '#e4fff5': '#ecfff6' },
    },
    {
      id: 5,
      name: 'Cobalt',
      accent: '#8ce6ff',
      swatch: ['#e8f6ff', '#4f7fb8', '#8ce6ff'],
      map: { '#faf1d6': '#e8f6ff', '#8395a3': '#4f7fb8', '#3f5069': '#21395c', '#79e3d5': '#8ce6ff', '#fa754d': '#ff9e70', '#e4fff5': '#f2fbff' },
    },
  ],
};

export const DEFAULT_CUSTOM_BUILD = { nose: 1, wings: 1, weapon: 2, engine: 0, paint: 0 };

export function computeCustomPower(b) {
  const nose = CUSTOM_PARTS.nose[b.nose] || CUSTOM_PARTS.nose[1];
  const wings = CUSTOM_PARTS.wings[b.wings] || CUSTOM_PARTS.wings[1];
  const weapon = CUSTOM_PARTS.weapon[b.weapon] || CUSTOM_PARTS.weapon[2];
  const engine = CUSTOM_PARTS.engine[b.engine] || CUSTOM_PARTS.engine[0];
  return nose.pwr + wings.pwr + weapon.pwr + engine.pwr;
}

export function encodeCustomShip(b = DEFAULT_CUSTOM_BUILD) {
  return `custom:${b.nose}${b.wings}${b.weapon}${b.engine}${b.paint}`;
}

export function formatShareCode(b = DEFAULT_CUSTOM_BUILD) {
  return `LO-${b.nose}${b.wings}${b.weapon}${b.engine}${b.paint}`;
}

export function parseCustomCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase().replace(/^lo[-:\s]?/, '').replace(/^custom:/, '');
  if (!/^[0-2][0-3][0-3][0-3][0-5]$/.test(cleaned)) return null;
  const build = {
    nose: +cleaned[0],
    wings: +cleaned[1],
    weapon: +cleaned[2],
    engine: +cleaned[3],
    paint: +cleaned[4],
  };
  if (computeCustomPower(build) > CUSTOM_MAX_POWER) return null;
  return build;
}

export function computeCustomStats(b = DEFAULT_CUSTOM_BUILD) {
  const nose = CUSTOM_PARTS.nose[b.nose] || CUSTOM_PARTS.nose[1];
  const wings = CUSTOM_PARTS.wings[b.wings] || CUSTOM_PARTS.wings[1];
  const weapon = CUSTOM_PARTS.weapon[b.weapon] || CUSTOM_PARTS.weapon[2];
  const engine = CUSTOM_PARTS.engine[b.engine] || CUSTOM_PARTS.engine[0];
  const paint = CUSTOM_PARTS.paint[b.paint] || CUSTOM_PARTS.paint[0];
  const speed = Math.max(295, Math.min(445, 365 + nose.speedMod + wings.speedMod + engine.speedMod));
  return {
    name: 'Custom',
    role: weapon.name,
    accent: paint.accent,
    speed,
    focusSpeed: Math.round(speed * 0.56),
    fireRate: weapon.fireRate,
    dashCd: wings.dashCd,
    dashSpeed: Math.round(speed * 2.55),
    hull: nose.hull,
    shields: wings.shields,
    weaponKind: weapon.kind,
    perk: engine.perk,
    heatMult: +(weapon.heatMult * engine.heatMult).toFixed(3),
    power: nose.pwr + wings.pwr + weapon.pwr + engine.pwr,
  };
}

// Modular vector silhouettes for Custom Ship Forge — EVERY wing, weapon, engine & nose interlocks
// cleanly to x = ±3..±4 underneath the central fuselage so ZERO gaps ever appear across all 192 combos!
const customWingPlates = [
  // 0: Needle Blades — wide armored root shoulder tucked under every nose!
  plates([
    [ink, 'M-3 -15 -14 -12 -49 16 -46 28 -16 22 -3 18Z M3 -15 14 -12 49 16 46 28 16 22 3 18Z'],
    [steel, 'M-4 -11 -13 -8 -45 17 -43 24 -15 18 -4 14Z M4 -11 13 -8 45 17 43 24 15 18 4 14Z'],
    [paper, 'M-6 -6 -13 -4 -41 17 -26 15 -7 7Z M6 -6 13 -4 41 17 26 15 7 7Z'],
    [shadow, 'M-42 23 -16 14 -7 12 -11 19Z M42 23 16 14 7 12 11 19Z'],
    [vermilion, 'M-42 17 -35 15 -38 22 -44 22Z M42 17 35 15 38 22 44 22Z'],
  ]),
  // 1: Delta Swept — deep armored root fairing
  plates([
    [ink, 'M-3 -21 -12 -18 -48 24 -48 37 -19 29 -3 22Z M3 -21 12 -18 48 24 48 37 19 29 3 22Z'],
    [steel, 'M-4 -17 -11 -15 -45 25 -45 33 -19 26 -4 19Z M4 -17 11 -15 45 25 45 33 19 26 4 19Z'],
    [paper, 'M-6 -11 -11 -9 -43 26 -26 21 -6 12Z M6 -11 11 -9 43 26 26 21 6 12Z'],
    [shadow, 'M-44 32 -19 22 -7 16 -12 25Z M44 32 19 22 7 16 12 25Z'],
    [vermilion, 'M-39 22 -33 18 -29 19 -35 26 -43 29Z M39 22 33 18 29 19 35 26 43 29Z'],
    [teal, 'M-45 26 -41 25 -41 30 -45 31Z M45 26 41 25 41 30 45 31Z'],
  ]),
  // 2: Forward Canards — solid wing-root bridge + swept tail fins
  plates([
    [ink, 'M-3 -14 -14 -12 -45 -26 -48 -12 -29 16 -34 35 -18 31 -10 22 -3 20Z M3 -14 14 -12 45 -26 48 -12 29 16 34 35 18 31 10 22 3 20Z'],
    [steel, 'M-4 -10 -13 -8 -41 -22 -44 -12 -26 17 -4 17Z M4 -10 13 -8 41 -22 44 -12 26 17 4 17Z'],
    [paper, 'M-6 -8 -14 -7 -39 -20 -32 -5 -16 9 -6 6Z M6 -8 14 -7 39 -20 32 -5 16 9 6 6Z'],
    [shadow, 'M-27 14 -30 30 -19 27 -13 15Z M27 14 30 30 19 27 13 15Z'],
    [vermilion, 'M-39 -20 -43 -12 -34 -3 -31 -9Z M39 -20 43 -12 34 -3 31 -9Z'],
    [teal, 'M-25 25 -20 26 -20 29 -25 28Z M25 25 20 26 20 29 25 28Z'],
  ]),
  // 3: Aegis Bulwark — heavy shoulder bridge locking cleanly into even narrow Razor Dart!
  plates([
    [ink, 'M-3 -18 -14 -16 -28 -25 -41 -18 -48 11 -45 36 -25 39 -15 26 -3 24Z M3 -18 14 -16 28 -25 41 -18 48 11 45 36 25 39 15 26 3 24Z'],
    [steel, 'M-4 -14 -14 -12 -27 -21 -38 -15 -45 11 -42 32 -26 35 -16 20 -4 20Z M4 -14 14 -12 27 -21 38 -15 45 11 42 32 26 35 16 20 4 20Z'],
    [paper, 'M-27 -19 -35 -14 -41 9 -32 17 -22 -4Z M27 -19 35 -14 41 9 32 17 22 -4Z'],
    [shadow, 'M-42 16 -41 31 -26 33 -23 18Z M42 16 41 31 26 33 23 18Z'],
    [teal, 'M-36 26 -27 28 -27 33 -36 31Z M36 26 27 28 27 33 36 31Z'],
    [vermilion, 'M-18 -8 -12 -8 -12 4 -18 4Z M12 -8 18 -8 18 4 12 4Z'],
  ]),
];

const customWeaponPlates = [
  // 0: Pulse Twin — bolted via armored horizontal wing pylon rail to x = ±4!
  plates([
    [ink, 'M-25 1 -4 1 -4 13 -25 13Z M4 1 25 1 25 13 4 13Z M-26 -11 -18 -11 -18 17 -26 17Z M18 -11 26 -11 26 17 18 17Z'],
    [shadow, 'M-20 4 -5 4 -5 10 -20 10Z M5 4 20 4 20 10 5 10Z'],
    [steel, 'M-24 -8 -20 -8 -20 14 -24 14Z M20 -8 24 -8 24 14 20 14Z'],
    [teal, 'M-23 -8 -21 -8 -21 1 -23 1Z M21 -8 23 -8 23 1 21 1Z'],
  ]),
  // 1: Seeker Pods — armored horizontal strut + twin missile battery housings
  plates([
    [ink, 'M-29 2 -4 2 -4 14 -29 14Z M4 2 29 2 29 14 4 14Z M-31 -7 -19 -7 -18 18 -30 20Z M19 -7 31 -7 30 20 18 18Z'],
    [shadow, 'M-29 -4 -21 -4 -20 15 -28 16Z M21 -4 29 -4 28 16 20 15Z'],
    [vermilion, 'M-28 -3 -22 -3 -22 5 -28 5Z M22 -3 28 -3 28 5 22 5Z'],
    [paper, 'M-27 7 -23 7 -23 12 -27 12Z M23 7 27 7 27 12 23 12Z'],
  ]),
  // 2: Rail-Lance — solid wing-root structural brace + twin long magnetic accelerator rails
  plates([
    [ink, 'M-26 2 -4 2 -4 16 -26 16Z M4 2 26 2 26 16 4 16Z M-29 -24 -20 -24 -18 19 -28 23Z M20 -24 29 -24 28 23 18 19Z'],
    [shadow, 'M-21 5 -5 5 -5 13 -21 13Z M5 5 21 5 21 13 5 13Z'],
    [steel, 'M-27 -21 -22 -21 -20 17 -26 19Z M22 -21 27 -21 26 19 20 17Z'],
    [teal, 'M-26 -20 -23 -20 -23 7 -26 7Z M23 -20 26 -20 26 7 23 7Z'],
    [paper, 'M-27 -16 -25.5 -16 -25.5 2 -27 2Z M25.5 -16 27 -16 27 2 25.5 2Z'],
  ]),
  // 3: Tri-Plasma — heavy armored cannon sponsons bridged cleanly into fuselage!
  plates([
    [ink, 'M-30 2 -4 2 -4 18 -30 18Z M4 2 30 2 30 18 4 18Z M-32 -16 -19 -16 -18 22 -31 25Z M19 -16 32 -16 31 25 18 22Z'],
    [shadow, 'M-21 5 -5 5 -5 15 -21 15Z M5 5 21 5 21 15 5 15Z'],
    [steel, 'M-30 -13 -21 -13 -20 19 -29 21Z M21 -13 30 -13 29 21 20 19Z'],
    [teal, 'M-28 -11 -23 -11 -23 10 -28 10Z M23 -11 28 -11 28 10 23 10Z'],
    [vermilion, 'M-28 12 -23 12 -23 17 -28 17Z M23 12 28 12 28 17 23 17Z'],
  ]),
];

const customEnginePlates = [
  // 0: Cryo Drive — unified rear armored engine block bridging x = -15..+15 (zero tail slit!)
  plates([
    [ink, 'M-15 20 15 20 15 43 7 45 5 39 -5 39 -7 45 -15 43Z'],
    [shadow, 'M-13 23 13 23 13 37 -13 37Z'],
    [steel, 'M-13 25 -8 25 -8 39 -13 38Z M8 25 13 25 13 38 8 39Z'],
    [teal, 'M-13 35 -8 35 -8 42 -13 41Z M8 35 13 35 13 41 8 42Z'],
  ]),
  // 1: Ion Afterburner — wide armored twin-thruster bulkhead welded seamlessly to every tail!
  plates([
    [ink, 'M-19 18 19 18 18 45 7 47 5 38 -5 38 -7 47 -18 45Z'],
    [shadow, 'M-17 21 17 21 16 39 -16 39Z'],
    [steel, 'M-16 23 -9 23 -9 38 -15 37Z M9 23 16 23 15 37 9 38Z'],
    [vermilion, 'M-16 37 -9 37 -9 44 -15 43Z M9 37 16 37 15 43 9 44Z'],
  ]),
  // 2: Rail Capacitor — central heavy plasma drive block + side capacitor fins
  plates([
    [ink, 'M-14 20 14 20 11 46 -11 46Z'],
    [shadow, 'M-11 23 11 23 9 41 -9 41Z'],
    [teal, 'M-7.5 29 7.5 29 6 43 -6 43Z'],
    ['#e4fff5', 'M-3.5 32 3.5 32 2.5 41 -2.5 41Z'],
  ]),
  // 3: Mirror Core — broad armored diffuser housing + wide luminous core vent
  plates([
    [ink, 'M-17 18 17 18 14 43 -14 43Z'],
    [shadow, 'M-14 21 14 21 11 39 -11 39Z'],
    [steel, 'M-13 22 -8 22 -7 33 -12 33Z M8 22 13 22 12 33 7 33Z'],
    [teal, 'M-11 33 11 33 9 39 -9 39Z'],
  ]),
];

const customNosePlates = [
  // 0: Razor Dart — sleek needle prow with sculpted shoulder fairing so wings/engines bond tightly
  plates([
    [ink, 'M0 -57 Q5 -47 8 -21 L12 10 8 42 -8 42 -12 10 -8 -21 Q-5 -47 0 -57Z'],
    [steel, 'M0 -53 Q4 -43 6.5 -19 L10 9 6.5 39 -6.5 39 -10 9 -6.5 -19 Q-4 -43 0 -53Z'],
    [paper, 'M0 -51 -2 -18 -7 7 -3 28 -8 9 -5 -19Z M2 -44 5 -18 7 3 3 -14Z'],
    [shadow, 'M0 -28 5 -12 7 12 3 30 0 35 -3 30 -7 12 -5 -12Z'],
    [ink, 'M-5 36 5 36 5 41 -5 41Z'],
    [teal, 'M-3.5 38 3.5 38 2.5 40 -2.5 40Z'],
  ]),
  // 1: Viper Core — balanced fighter fuselage with recessed flank vents
  plates([
    [ink, 'M0 -53 Q6.5 -45 10.5 -22 L14.5 9 8 43 -8 43 -14.5 9 -10.5 -22 Q-6.5 -45 0 -53Z'],
    [steel, 'M0 -49 Q5.2 -40 8.5 -20 L12.5 9 6.8 40 -6.8 40 -12.5 9 -8.5 -20 Q-5.2 -40 0 -49Z'],
    [paper, 'M0 -47 -2 -17 -8 2 -6 16 -10.5 8 -7 -19Z M2 -41 7 -18 9.5 1 5 -14Z'],
    [shadow, 'M0 -32 6 -16 9.5 9 4.5 28 0 35 -4.5 28 -6.5 11Z'],
    [vermilion, 'M-6.5 27 -2 30 -2 36 -5.5 32Z M6.5 27 2 30 2 36 5.5 32Z'],
    [ink, 'M-5.5 36 5.5 36 5.5 41 -5.5 41Z'],
    [teal, 'M-4 38 4 38 3 40 -3 40Z'],
  ]),
  // 2: Bastion Prow — heavy angular dreadnought prow with armored cheek plates
  plates([
    [ink, 'M0 -47 L13.5 -33 17.5 9 11 43 -11 43 -17.5 9 -13.5 -33Z'],
    [steel, 'M0 -43 L11.5 -30 15.5 9 9.5 39 -9.5 39 -15.5 9 -11.5 -30Z'],
    [paper, 'M0 -41 -4 -18 -11.5 8 -6 24 -12.5 10 -8.5 -27Z M3 -35 9.5 -19 11.5 4 6 -12Z'],
    [shadow, 'M0 -24 7 -8 10 14 5 30 0 34 -5 30 -10 14 -7 -8Z'],
    [vermilion, 'M-14.5 6 -9.5 10 -9.5 22 -14.5 18Z M14.5 6 9.5 10 9.5 22 14.5 18Z'],
    [ink, 'M-7.5 34 7.5 34 7.5 40 -7.5 40Z'],
    [teal, 'M-5.5 36 5.5 36 4.5 39 -4.5 39Z'],
  ]),
];

const customCanopyPlates = [
  plates([
    [ink, 'M0 -25 Q5.5 -16 5.5 -2 L3.5 10 0 15 -3.5 10 -5.5 -2 Q-5.5 -16 0 -25Z'],
    [teal, 'M0 -21 Q3.4 -13 3.4 -4 L2.2 4.5 -2.2 1.5 Q-3.4 -12 0 -21Z'],
    ['#e4fff5', 'M-0.5 -18 1.2 -13 -1.4 -4.5 -2 -8Z'],
  ]),
  plates([
    [ink, 'M0 -23 Q6.5 -16 6.5 -4 L4.5 8 0 13 -4.5 8 -6.5 -4 Q-6.5 -16 0 -23Z'],
    [teal, 'M0 -19 Q4 -13 4.2 -4 L3 2.5 -3 0.5 Q-4 -12 0 -19Z'],
    ['#e4fff5', 'M-0.8 -17 1.4 -12 -2 -3.5 -2.8 -7Z'],
  ]),
  plates([
    [ink, 'M0 -25 Q8.5 -16 8.5 -2 L6.5 11 0 15 -6.5 11 -8.5 -2 Q-8.5 -16 0 -25Z'],
    [teal, 'M0 -21 Q5.5 -13 5.5 -4 L3.5 3.5 -4 1.5 Q-5.5 -12 0 -21Z'],
    ['#e4fff5', 'M-1.5 -18 2.2 -11 -2.4 -4.5 -3.4 -8Z'],
  ]),
];

function resolveCustomBuild(variant) {
  if (variant && typeof variant === 'object' && 'nose' in variant) return variant;
  if (typeof variant === 'string' && (variant.startsWith('custom:') || variant.startsWith('LO-'))) {
    return parseCustomCode(variant) || DEFAULT_CUSTOM_BUILD;
  }
  return null;
}

function drawCustomHull(ctx, build, skinId = 'standard') {
  const paint = CUSTOM_PARTS.paint[build.paint] || CUSTOM_PARTS.paint[0];
  const colorMap = skinId && skinId !== 'standard' ? getSkin(skinId).map : paint.map;
  print(ctx, customWingPlates[build.wings] || customWingPlates[1], colorMap);
  print(ctx, customEnginePlates[build.engine] || customEnginePlates[0], colorMap);
  print(ctx, customWeaponPlates[build.weapon] || customWeaponPlates[2], colorMap);
  print(ctx, customNosePlates[build.nose] || customNosePlates[1], colorMap);
}

function drawCustomCanopy(ctx, build, skinId = 'standard') {
  const paint = CUSTOM_PARTS.paint[build.paint] || CUSTOM_PARTS.paint[0];
  const colorMap = skinId && skinId !== 'standard' ? getSkin(skinId).map : paint.map;
  print(ctx, customCanopyPlates[build.nose] || customCanopyPlates[1], colorMap);
}

export function drawInterceptor(ctx, variant = 'kestrel', skinId = 'standard') {
  const custom = resolveCustomBuild(variant);
  if (custom) {
    drawCustomHull(ctx, custom, skinId);
    drawCustomCanopy(ctx, custom, skinId);
    return;
  }
  const colorMap = getSkin(skinId).map;
  print(ctx, shipHulls[variant] || kestrelHull, colorMap);
  print(ctx, shipCanopies[variant] || shipCanopies.kestrel, colorMap);
}

// 2.5D Chicken Invaders-style longitudinal roll with single parallax cockpit (zero double cockpit!)
export function drawBankedShip(ctx, variant = 'kestrel', roll = 0, tier = 1, accent = teal, skinId = 'standard') {
  const custom = resolveCustomBuild(variant);
  const colorMap = getSkin(skinId).map;
  const r = Math.max(-1, Math.min(1, roll));
  const absR = Math.abs(r);
  const scaleX = Math.cos(r * 0.72);
  const skewY = r * 0.24;

  ctx.save();
  ctx.transform(scaleX, skewY, 0, 1, 0, 0);

  // Subtle underside hull rim exposed on lifted side during roll
  if (absR > 0.06) {
    ctx.save();
    ctx.translate(-r * 7, 2.5);
    ctx.globalAlpha = absR * 0.56;
    ctx.fillStyle = '#25354b';
    ctx.beginPath();
    ctx.ellipse(0, 6, 30, 34, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Wing weapon pods bolted tightly onto each ship's wing geometry (zero floating pods at MK II–VII!)
  const isFalcon = (!custom && variant === 'falcon') || (custom && custom.wings === 2);
  const isAegis = (!custom && variant === 'aegis') || (custom && custom.wings === 3);
  if (tier >= 2) {
    const py = isFalcon ? -15 : 4;
    const px = isFalcon ? 30 : isAegis ? 31 : 32;
    ctx.fillStyle = ink;
    ctx.fillRect(-px, py + 5, 16, 6);
    ctx.fillRect(px - 16, py + 5, 16, 6);
    ctx.fillRect(-px - 2, py, 7, 17);
    ctx.fillRect(px - 5, py, 7, 17);
    ctx.fillStyle = tier >= 5 ? gold : accent;
    ctx.fillRect(-px, py + 2, 3.4, 12.5);
    ctx.fillRect(px - 3.4, py + 2, 3.4, 12.5);
  }
  if (tier >= 4) {
    // Seeker missile pods mounted directly onto outer wing pylons (forward-aligned on Falcon & Canard wings!)
    const sy = isFalcon ? -20 : isAegis ? 9 : 18;
    const sx = isFalcon ? 39 : isAegis ? 41 : 39;
    ctx.fillStyle = ink;
    ctx.fillRect(-sx, sy + 5, 16, 5);
    ctx.fillRect(sx - 16, sy + 5, 16, 5);
    ctx.fillRect(-sx - 2, sy, 6.2, 14);
    ctx.fillRect(sx - 4.2, sy, 6.2, 14);
    ctx.fillStyle = tier >= 6 ? '#ffe694' : amber;
    ctx.fillRect(-sx - 0.5, sy + 2, 3.2, 9.8);
    ctx.fillRect(sx - 2.7, sy + 2, 3.2, 9.8);
  }

  // Draw hull ONLY (no baked-in canopy!)
  if (custom) drawCustomHull(ctx, custom, skinId);
  else print(ctx, shipHulls[variant] || kestrelHull, colorMap);

  // Directional 3D roll shading across wings
  if (absR > 0.06) {
    const shade = ctx.createLinearGradient(-44, 0, 44, 0);
    if (r > 0) {
      shade.addColorStop(0, `rgba(255, 250, 232, ${absR * 0.22})`);
      shade.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, `rgba(6, 12, 24, ${absR * 0.34})`);
    } else {
      shade.addColorStop(0, `rgba(6, 12, 24, ${absR * 0.34})`);
      shade.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, `rgba(255, 250, 232, ${absR * 0.22})`);
    }
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(47, 30);
    ctx.lineTo(0, 44);
    ctx.lineTo(-47, 30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Single elevated canopy drawn ONCE with clean 3D depth parallax!
  ctx.save();
  ctx.translate(r * 4.5, 0);
  ctx.transform(Math.max(0.74, scaleX), skewY * 0.45, 0, 1, 0, 0);
  if (custom) drawCustomCanopy(ctx, custom, skinId);
  else print(ctx, shipCanopies[variant] || shipCanopies.kestrel, colorMap);
  ctx.restore();
}

// --- ENEMY SILHOUETTES (Delegated to high-craft aerospace renderer in enemy-art.js) ---
export function drawFoe(ctx, e, sectorIndex = 0) {
  renderFoe(ctx, e, sectorIndex);
}

export function drawMine(ctx, m) {
  ctx.save();
  ctx.translate(m.x, m.y);
  const pulse = 0.5 + 0.5 * Math.sin(m.age * (m.fuse < 1.5 ? 20 : 8));

  // Exact 6-vector burst trajectory lines during the final 1.5s before proximity mine detonation!
  if (m.fuse > 0 && m.fuse < 1.5) {
    const prog = Math.max(0, Math.min(1, 1 - m.fuse / 1.5));
    const rayLen = 48 + prog * 78;
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -m.age * (26 + prog * 36);
    ctx.lineWidth = 1.2 + prog * 0.7;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + m.angle;
      const dx = Math.sin(a);
      const dy = Math.cos(a);
      const sx = dx * (m.r + 5);
      const sy = dy * (m.r + 5);
      const ex = dx * rayLen;
      const ey = dy * rayLen;
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, `rgba(255, 198, 122, ${0.42 + prog * 0.52})`);
      grad.addColorStop(0.75, `rgba(255, 124, 72, ${0.26 + prog * 0.36})`);
      grad.addColorStop(1, 'rgba(255, 110, 62, 0)');
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.setLineDash([]);
      const tipD = m.r + 14 + prog * 28;
      ctx.fillStyle = `rgba(255, 224, 152, ${0.46 + prog * 0.52})`;
      ctx.beginPath();
      ctx.arc(dx * tipD, dy * tipD, 1.8 + prog * 0.8, 0, TAU);
      ctx.fill();
      ctx.setLineDash([5, 4]);
    }
    ctx.setLineDash([]);
    // Synchronized detonation ring filling 0 -> 100% right as fuse hits 0!
    ctx.strokeStyle = `rgba(255, 206, 124, ${0.48 + prog * 0.48})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, m.r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * prog);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = `rgba(255, 134, 88, ${0.22 + pulse * 0.45})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, m.r + 5 + pulse * 4, 0, TAU);
    ctx.stroke();
  }

  ctx.rotate(m.age * 1.3);
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    const rad = i % 2 === 0 ? m.r + 2 : m.r * 0.62;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = m.flash > 0 ? paper : '#5d4759';
  ctx.beginPath();
  ctx.arc(0, 0, m.r * 0.68, 0, TAU);
  ctx.fill();

  ctx.fillStyle = m.fuse < 1.2 ? '#fff0c7' : '#ff7b52';
  ctx.beginPath();
  ctx.arc(0, 0, m.r * (0.28 + pulse * 0.14), 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function outlineRock() {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * TAU) / 10;
    const r = 0.72 + Math.random() * 0.28;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
}

export function drawRock(ctx, e, sectorIndex = 0) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.angle);
  ctx.scale(e.r, e.r);
  const sec = sectorIndex % SECTORS.length;
  const molten = e.molten || sec === 1;
  const cryo = e.cryo || sec === 5;
  const shades = e.flash > 0
    ? Array(10).fill('#e6dccd')
    : molten
      ? ['#57312e', '#472526', '#331c21', '#26141a', '#4f2b28', '#733e34', '#944f3c', '#6e3b31', '#8a4c3b', '#63332d']
      : cryo
        ? ['#6ea8c9', '#5082a8', '#396285', '#284563', '#5f96bd', '#8ac4e3', '#bceaff', '#85bee0', '#a8ddf7', '#6da6c9']
        : sec === 2
          ? ['#6e678f', '#57507a', '#443e66', '#312d4f', '#5b537d', '#887ea8', '#a89ac7', '#867ca8', '#9e92bd', '#7c739e']
          : sec === 4
            ? ['#2d6b6d', '#224f57', '#1a3c45', '#122b33', '#2a5f63', '#3d8b8c', '#63c4bd', '#3a8485', '#4fa8a6', '#2d6c70']
            : sec === 6
              ? ['#6b5643', '#544336', '#3d3129', '#2b221e', '#594738', '#876b50', '#ab8964', '#80644a', '#997a5c', '#6e5844']
              : sec === 7
                ? ['#4a2a38', '#38202c', '#26151f', '#1a0d16', '#3f2431', '#693647', '#944a5c', '#5e3040', '#7a3d4e', '#472734']
                : sec === 3
                  ? ['#61534a', '#4c403a', '#38302c', '#292321', '#4d413b', '#7a6859', '#99826c', '#776557', '#8f7965', '#6e5d50']
                  : ['#6f7182', '#55576c', '#41475d', '#30384d', '#535568', '#89858d', '#aba099', '#888592', '#a59f9f', '#848292'];
  e.shape.forEach(([x, y], i) => {
    const [nx, ny] = e.shape[(i + 1) % e.shape.length];
    ctx.fillStyle = shades[i];
    ctx.beginPath();
    ctx.moveTo(-0.22, -0.24);
    ctx.lineTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.fill();
  });
  ctx.strokeStyle = molten ? '#ff9c63' : sec === 2 ? '#d6c8ff' : '#d3c5b8';
  ctx.lineWidth = molten ? 0.055 : 0.04;
  ctx.beginPath();
  ctx.moveTo(...e.shape[6]);
  ctx.lineTo(...e.shape[7]);
  ctx.lineTo(...e.shape[8]);
  ctx.stroke();

  if (molten || (e.maxHp > 1 && e.hp < e.maxHp)) {
    ctx.strokeStyle = molten ? '#ff9d57e0' : '#ffbe78cc';
    ctx.lineWidth = molten ? 0.075 : 0.06;
    ctx.beginPath();
    ctx.moveTo(-0.35, -0.15);
    ctx.lineTo(0.05, 0.08);
    ctx.lineTo(0.42, -0.22);
    ctx.moveTo(0.05, 0.08);
    ctx.lineTo(-0.08, 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPickup(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const bob = Math.sin(p.age * 7) * 0.12;
  if (p.kind === 'shard') {
    ctx.rotate(p.age * 3.4 + p.seed);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = p.nova ? 'rgba(255, 225, 140, 0.25)' : 'rgba(121, 227, 213, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 1.9, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = p.nova ? gold : teal;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.lineTo(p.r * 0.72, 0);
    ctx.lineTo(0, p.r);
    ctx.lineTo(-p.r * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff9e8';
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 0.34, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Spinning golden Credit Coin pickup
  if (p.kind === 'coin') {
    const spinW = 0.45 + 0.55 * Math.abs(Math.cos(p.age * 6 + p.seed));
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 212, 102, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 1.85, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.scale(spinW, 1);
    ctx.fillStyle = '#33220d';
    ctx.beginPath();
    ctx.arc(0, 0, p.r + 1.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffd566';
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 0.65, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#fff7d4';
    ctx.fillRect(-1.2, -p.r * 0.42, 2.4, p.r * 0.84);
    ctx.restore();
    return;
  }

  const palette = {
    weapon: { rim: '#88f0de', core: '#16343d', label: 'W+', glow: null },
    dmg: { rim: '#ff9d57', core: '#421a16', label: 'DMG', glow: 'rgba(255, 148, 72, 0.52)' },
    rapid: { rim: '#8eff85', core: '#163826', label: 'RF', glow: 'rgba(142, 255, 133, 0.44)' },
    shield: { rim: '#99dcff', core: '#172d44', label: '+S', glow: null },
    nova: { rim: '#ffd485', core: '#3c2918', label: 'NV', glow: null },
    overshield: { rim: '#ffe27a', core: '#3a224d', label: 'OS', glow: 'rgba(255, 230, 130, 0.48)' },
    drone: { rim: '#6effe6', core: '#0f383a', label: 'DR', glow: 'rgba(110, 255, 230, 0.45)' },
    lightning: { rim: '#88d8ff', core: '#192a54', label: 'ARC', glow: 'rgba(136, 216, 255, 0.48)' },
    ricochet: { rim: '#ff8ce6', core: '#42163c', label: 'RIC', glow: 'rgba(255, 140, 230, 0.46)' },
    cryo: { rim: '#b8f2ff', core: '#14344d', label: 'ICE', glow: 'rgba(168, 238, 255, 0.46)' },
    aegisOrbs: { rim: '#ffe082', core: '#263848', label: 'ORB', glow: 'rgba(255, 224, 130, 0.45)' },
    blackhole: { rim: '#d094ff', core: '#26103c', label: 'BH', glow: 'rgba(208, 148, 255, 0.54)' },
  }[p.kind] || { rim: teal, core: '#16343d', label: '+', glow: null };

  const scale = 1 + bob;
  ctx.scale(scale, scale);

  if (palette.glow) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, palette.glow);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  const isSpecial = Boolean(palette.glow);
  ctx.save();
  ctx.rotate(p.age * (isSpecial ? 2.4 : 1.4));
  ctx.strokeStyle = palette.rim;
  ctx.lineWidth = isSpecial ? 2 : 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.arc(0, 0, 15, -0.35, 0.35);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = palette.core;
  ctx.strokeStyle = palette.rim;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 - Math.PI / 6;
    const rx = Math.cos(a) * 11;
    const ry = Math.sin(a) * 11;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = paper;
  ctx.font = palette.label.length >= 3 ? '800 7.5px ui-monospace, monospace' : '700 9px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(palette.label, 0, 0.5);
  ctx.restore();
}

// --- 4 DISTINCT ORBITAL SECTORS (Cohesive graphic-novel space skies + planets, zero low-res seams) ---

export const SECTORS = [
  {
    name: 'PELAGIC RIM',
    skyTop: '#050d1c',
    skyBottom: '#0c2036',
    veilA: 'rgba(34, 156, 174, 0.26)',
    veilB: 'rgba(26, 76, 146, 0.28)',
    veilC: 'rgba(116, 234, 216, 0.14)',
    starTint: '#d8f4ff',
    starAccent: '#ffe2c2',
    arcColor: 'rgba(121, 227, 213, 0.11)',
    warpColor: '#9af5ec',
    lane: 0.74,
    width: 0.46,
    base: ['#0e2438', '#1b4a62', '#449ea2', '#b9f3df'],
    rim: '#8ceee0',
    bands: 6,
    ring: false,
    eclipse: false,
    dimension: 'shipyard',
    seed: 17,
  },
  {
    name: 'CALDERA BELT',
    skyTop: '#16070c',
    skyBottom: '#2d1114',
    veilA: 'rgba(218, 78, 44, 0.28)',
    veilB: 'rgba(136, 36, 48, 0.26)',
    veilC: 'rgba(255, 178, 96, 0.16)',
    starTint: '#ffe8d6',
    starAccent: '#ffaa6b',
    arcColor: 'rgba(255, 166, 98, 0.12)',
    warpColor: '#ffbe82',
    lane: 0.22,
    width: 0.38,
    base: ['#281218', '#622629', '#bf5138', '#f7b377'],
    rim: '#ff9d6b',
    bands: 4,
    ring: false,
    eclipse: false,
    fissures: true,
    dimension: 'caldera',
    seed: 43,
  },
  {
    name: 'OPAL EXPANSE',
    skyTop: '#0b071c',
    skyBottom: '#1f123d',
    veilA: 'rgba(142, 88, 226, 0.28)',
    veilB: 'rgba(206, 86, 164, 0.22)',
    veilC: 'rgba(134, 232, 255, 0.16)',
    starTint: '#ece2ff',
    starAccent: '#ffb8df',
    arcColor: 'rgba(200, 176, 255, 0.12)',
    warpColor: '#d2b8ff',
    lane: 0.7,
    width: 0.56,
    base: ['#191632', '#3a346b', '#7666aa', '#d7c6f7'],
    rim: '#c8b8ff',
    bands: 9,
    ring: true,
    eclipse: false,
    dimension: 'aurora',
    seed: 79,
  },
  {
    name: 'ECLIPSE CORONA',
    skyTop: '#0a080d',
    skyBottom: '#241612',
    veilA: 'rgba(242, 146, 58, 0.26)',
    veilB: 'rgba(176, 52, 48, 0.24)',
    veilC: 'rgba(255, 224, 134, 0.16)',
    starTint: '#fff2d8',
    starAccent: '#ff9c70',
    arcColor: 'rgba(255, 206, 130, 0.12)',
    warpColor: '#ffe099',
    lane: 0.28,
    width: 0.44,
    base: ['#0a0d16', '#151929', '#2a2b3f', '#ffb878'],
    rim: '#ffbe7d',
    bands: 0,
    ring: false,
    eclipse: true,
    dimension: 'corona',
    seed: 109,
  },
  {
    name: 'ASTRAL RIFT',
    skyTop: '#050c14',
    skyBottom: '#0b1e28',
    veilA: 'rgba(42, 206, 186, 0.22)',
    veilB: 'rgba(118, 66, 224, 0.24)',
    veilC: 'rgba(154, 255, 232, 0.12)',
    starTint: '#c8fff5',
    starAccent: '#d6a8ff',
    arcColor: 'rgba(92, 244, 218, 0.13)',
    warpColor: '#76ffe8',
    lane: 0.78,
    width: 0.42,
    base: ['#0c1c2c', '#184b5c', '#3ea6ad', '#b8fff2'],
    rim: '#6effe6',
    bands: 5,
    ring: true,
    eclipse: false,
    dimension: 'rift',
    seed: 137,
  },
  {
    name: 'CRYO NEBULA',
    skyTop: '#07111e',
    skyBottom: '#10243d',
    veilA: 'rgba(96, 182, 245, 0.24)',
    veilB: 'rgba(140, 218, 255, 0.16)',
    veilC: 'rgba(220, 248, 255, 0.12)',
    starTint: '#e6f8ff',
    starAccent: '#99dcff',
    arcColor: 'rgba(166, 228, 255, 0.11)',
    warpColor: '#b8ecff',
    lane: 0.24,
    width: 0.48,
    base: ['#10243a', '#28567d', '#6fb7de', '#e6faff'],
    rim: '#b8f0ff',
    bands: 7,
    ring: true,
    eclipse: false,
    dimension: 'cryo',
    seed: 173,
  },
  {
    name: 'IRON GRAVEYARD',
    skyTop: '#100c0b',
    skyBottom: '#211914',
    veilA: 'rgba(176, 118, 62, 0.2)',
    veilB: 'rgba(98, 72, 58, 0.22)',
    veilC: 'rgba(255, 198, 128, 0.1)',
    starTint: '#f5e4cc',
    starAccent: '#ffaa66',
    arcColor: 'rgba(224, 168, 108, 0.1)',
    warpColor: '#ffca85',
    lane: 0.72,
    width: 0.4,
    base: ['#1c1512', '#47362b', '#87674d', '#d9b589'],
    rim: '#ebb97f',
    bands: 3,
    ring: false,
    eclipse: false,
    fissures: true,
    dimension: 'graveyard',
    seed: 211,
  },
  {
    name: 'EVENT HORIZON',
    skyTop: '#050409',
    skyBottom: '#160914',
    veilA: 'rgba(224, 62, 92, 0.24)',
    veilB: 'rgba(130, 36, 168, 0.22)',
    veilC: 'rgba(255, 194, 112, 0.14)',
    starTint: '#ffe8f0',
    starAccent: '#ffb870',
    arcColor: 'rgba(255, 126, 134, 0.12)',
    warpColor: '#ff7a98',
    lane: 0.5,
    width: 0.52,
    base: ['#040408', '#090712', '#1c1026', '#ff8b66'],
    rim: '#ff9668',
    bands: 0,
    ring: true,
    eclipse: true,
    dimension: 'singularity',
    seed: 257,
  },
];

function seededRandom(seed) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function buildWorldPlate(spec, isCover = false) {
  const size = isCover ? 520 : 380;
  const pad = spec.ring ? size * 0.38 : size * 0.16;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size + pad * 2);
  canvas.height = Math.round(size + pad * 2);
  const c = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r = size * 0.46;
  const rand = seededRandom(spec.seed);

  const drawRings = (front) => {
    if (!spec.ring) return;
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.34);
    c.beginPath();
    if (front) c.rect(-canvas.width, 0, canvas.width * 2, canvas.height);
    else c.rect(-canvas.width, -canvas.height, canvas.width * 2, canvas.height);
    c.clip();

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const rx = r * (1.28 + t * 0.62);
      const ry = rx * 0.25;
      c.strokeStyle =
        i % 4 === 0
          ? `rgba(246, 232, 206, ${0.08 + (1 - t) * 0.2})`
          : `rgba(176, 165, 224, ${0.06 + Math.sin(t * Math.PI) * 0.18})`;
      c.lineWidth = 1.5 + rand() * 3.2;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.stroke();
    }
    c.restore();
  };

  drawRings(false);

  const halo = c.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.72, cx, cy, r * 1.28);
  halo.addColorStop(0, spec.eclipse ? 'rgba(255, 174, 102, 0.48)' : spec.rim + '3c');
  halo.addColorStop(0.58, spec.eclipse ? 'rgba(250, 117, 77, 0.16)' : spec.rim + '14');
  halo.addColorStop(1, 'rgba(8, 12, 22, 0)');
  c.fillStyle = halo;
  c.beginPath();
  c.arc(cx, cy, r * 1.28, 0, TAU);
  c.fill();

  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, TAU);
  c.clip();

  const lit = c.createRadialGradient(
    cx - r * 0.44,
    cy - r * 0.44,
    r * 0.08,
    cx - r * 0.08,
    cy - r * 0.08,
    r * 1.25,
  );
  lit.addColorStop(0, spec.base[3]);
  lit.addColorStop(0.28, spec.base[2]);
  lit.addColorStop(0.64, spec.base[1]);
  lit.addColorStop(1, spec.base[0]);
  c.fillStyle = lit;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (spec.bands > 0) {
    c.save();
    c.translate(cx, cy);
    c.rotate(-0.32);
    for (let i = 0; i < spec.bands; i++) {
      const y = -r * 0.85 + (i / spec.bands) * r * 1.7;
      const bandH = r * (0.07 + rand() * 0.11);
      c.fillStyle = i % 2 === 0 ? spec.base[3] + '38' : spec.base[0] + '34';
      c.beginPath();
      c.moveTo(-r * 1.2, y);
      for (let x = -r; x <= r; x += r * 0.25) {
        c.quadraticCurveTo(x - r * 0.12, y + (rand() - 0.5) * 14, x, y + Math.sin(x * 0.03 + i) * 7);
      }
      c.lineTo(r * 1.2, y + bandH);
      c.lineTo(-r * 1.2, y + bandH);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  if (spec.fissures) {
    c.strokeStyle = 'rgba(255, 174, 102, 0.52)';
    c.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      let x = cx + (rand() - 0.4) * r * 1.1;
      let y = cy + (rand() - 0.4) * r * 1.1;
      c.beginPath();
      c.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.35) * r * 0.24;
        y += (rand() - 0.4) * r * 0.22;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  } else if (!spec.eclipse) {
    for (let i = 0; i < 7; i++) {
      const angle = rand() * TAU;
      const dist = rand() * r * 0.65;
      const cr = r * (0.05 + rand() * 0.1);
      c.fillStyle = i % 2 === 0 ? spec.base[3] + '24' : spec.base[0] + '2c';
      c.beginPath();
      c.ellipse(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, cr * 1.35, cr * 0.8, -0.35, 0, TAU);
      c.fill();
    }
  }

  const term = c.createLinearGradient(cx - r * 0.72, cy - r * 0.72, cx + r * 0.68, cy + r * 0.68);
  if (spec.eclipse) {
    term.addColorStop(0, 'rgba(10, 14, 24, 0.38)');
    term.addColorStop(0.28, 'rgba(8, 11, 20, 0.92)');
    term.addColorStop(1, 'rgba(6, 9, 17, 0.98)');
  } else {
    term.addColorStop(0, 'rgba(8, 12, 22, 0)');
    term.addColorStop(0.46, 'rgba(8, 12, 22, 0.14)');
    term.addColorStop(0.72, 'rgba(7, 11, 21, 0.74)');
    term.addColorStop(1, 'rgba(6, 9, 17, 0.94)');
  }
  c.fillStyle = term;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);

  c.strokeStyle = spec.rim + (isCover ? '34' : '1c');
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(cx, cy, r * 0.99, r * 0.36, -0.34, 0, TAU);
  c.stroke();

  c.strokeStyle = spec.rim + (spec.eclipse ? 'e0' : 'b8');
  c.lineWidth = spec.eclipse ? 4 : 2.6;
  c.beginPath();
  c.arc(cx, cy, r - 1.2, Math.PI * 0.72, Math.PI * 1.72);
  c.stroke();

  if (!isCover) {
    c.fillStyle = 'rgba(8, 12, 22, 0.24)';
    c.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  c.restore();

  drawRings(true);
  return canvas;
}

const worldCache = SECTORS.map((spec) => ({
  ...spec,
  cover: null,
  distant: null,
}));

export function loadPlanets(_inFlight, redraw) {
  for (const world of worldCache) {
    if (!world.cover) world.cover = buildWorldPlate(world, true);
    if (!world.distant) world.distant = buildWorldPlate(world, false);
  }
  redraw?.();
}

export function getSector(index) {
  return SECTORS[Math.max(0, index) % SECTORS.length];
}

export function getSectorHazard(index) {
  const hazards = [
    'ORBITAL SHIPYARD // BOOST GATES',
    'MAGMA METEORS // VOLCANIC FORGE',
    'ION DRIFT // PRISM BOOST GATES',
    'METEOR STORM // SOLAR ECLIPSE',
    'GRAVITY ANOMALY // +NOVA RIFT',
    'SUB-ZERO +40% COOL // CRYO SHATTER',
    'EMP BARRIERS // VOLATILE CORES',
    'EVENT HORIZON // +25% SCORE',
  ];
  return hazards[Math.max(0, index) % hazards.length];
}

export function getSectorName(index) {
  return getSector(index).name;
}

// Seamless, razor-sharp layered nebula ribbons & orbital cartography (zero pixelation, zero mirror seams)
const skyLayers = SECTORS.map((spec) => {
  const rand = seededRandom(spec.seed + 313);
  const ribbons = Array.from({ length: 7 }, (_, i) => ({
    x: 0.1 + rand() * 0.8,
    y: i / 7 + rand() * 0.1,
    rx: 0.28 + rand() * 0.36,
    ry: 0.16 + rand() * 0.22,
    rot: (rand() - 0.5) * 1.1,
    color: i % 3 === 0 ? spec.veilA : i % 3 === 1 ? spec.veilB : spec.veilC,
  }));
  const clusters = Array.from({ length: 10 }, () => ({
    x: rand(),
    y: rand(),
    dots: Array.from({ length: 8 }, () => ({
      dx: (rand() - 0.5) * 0.08,
      dy: (rand() - 0.5) * 0.06,
      s: 0.6 + rand() * 1.4,
      a: 0.18 + rand() * 0.45,
      warm: rand() < 0.32,
    })),
  }));
  return { ribbons, clusters };
});

export function drawSpaceBackdrop(ctx, w, h, travel, pan, sectorIndex, warpFactor = 0) {
  const idx = Math.max(0, sectorIndex) % SECTORS.length;
  const spec = SECTORS[idx];
  const layer = skyLayers[idx];

  // Crisp deep sky base gradient
  const grad = ctx.createLinearGradient(0, 0, w * 0.25, h);
  grad.addColorStop(0, spec.skyTop);
  grad.addColorStop(1, spec.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Silky seamless wrapping nebula clouds (no mirroring, no pixelation!)
  const spanY = h * 1.5;
  const offset = (travel * 0.18) % spanY;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const rb of layer.ribbons) {
    const baseY = ((rb.y * spanY + offset) % spanY) - spanY * 0.25;
    const cx = (rb.x - pan * 0.08) * w;
    const rx = rb.rx * Math.max(w, h);
    const ry = rb.ry * Math.max(w, h);
    // Draw wrapped copies so transition across top/bottom edge is 100% invisible
    for (const wy of [baseY, baseY - spanY, baseY + spanY]) {
      if (wy + ry < -60 || wy - ry > h + 60) continue;
      ctx.save();
      ctx.translate(cx, wy);
      ctx.rotate(rb.rot);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, rb.color);
      g.addColorStop(0.55, rb.color.replace(/[\d.]+\)$/, '0.06)'));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  // Subtle editorial orbital telemetry arcs + bespoke dimension architecture for ALL 8 sectors!
  const arcOffset = (travel * 0.09) % (h * 1.6);
  ctx.save();
  ctx.strokeStyle = spec.arcColor;
  ctx.lineWidth = 1;
  if (spec.dimension === 'shipyard') {
    // Pelagic Rim: drifting orbital shipyard solar arrays & distant docking ring stations (clean, zero vertical beams!)
    const stY = ((travel * 0.09) % (h + 340)) - 170;
    const stX = w * 0.84 - pan * 16;
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(-0.18);
    ctx.fillStyle = 'rgba(10, 24, 42, 0.56)';
    ctx.strokeStyle = 'rgba(121, 227, 213, 0.24)';
    ctx.fillRect(-58, -14, 116, 28);
    ctx.strokeRect(-58, -14, 116, 28);
    for (let gx = -44; gx <= 44; gx += 16) {
      ctx.beginPath();
      ctx.moveTo(gx, -14);
      ctx.lineTo(gx, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#8ceee0';
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(travel * 0.04);
    ctx.fillRect(-62, -2, 4, 4);
    ctx.fillRect(58, -2, 4, 4);
    ctx.restore();

    const dockY = ((travel * 0.065 + h * 0.55) % (h + 380)) - 190;
    const dockX = w * 0.18 - pan * 12;
    ctx.save();
    ctx.translate(dockX, dockY);
    ctx.rotate(0.24);
    ctx.strokeStyle = 'rgba(121, 227, 213, 0.18)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (spec.dimension === 'caldera') {
    // Caldera Belt: glowing volcanic magma cracks + rising glowing embers across deep forge space
    const riftSpan = h + 320;
    for (let i = 0; i < 3; i++) {
      const ry = ((travel * (0.12 + i * 0.04) + i * (riftSpan / 3)) % riftSpan) - 160;
      const rx = w * (i % 2 === 0 ? 0.16 : 0.82) - pan * (18 + i * 6);
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(i % 2 === 0 ? 0.35 : -0.4);
      ctx.fillStyle = 'rgba(28, 12, 16, 0.62)';
      ctx.beginPath();
      ctx.moveTo(-48, -32);
      ctx.lineTo(42, -18);
      ctx.lineTo(54, 24);
      ctx.lineTo(-26, 40);
      ctx.lineTo(-56, 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 134, 68, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-36, -12);
      ctx.lineTo(-4, 4);
      ctx.lineTo(36, -4);
      ctx.moveTo(-4, 4);
      ctx.lineTo(14, 28);
      ctx.stroke();
      ctx.restore();
    }
    // Glowing volcanic embers drifting diagonally
    ctx.fillStyle = 'rgba(255, 174, 92, 0.36)';
    for (let i = 0; i < 16; i++) {
      const ex = (((i * 0.173 + travel * 0.00035) % 1) + 1) % 1 * w;
      const ey = ((h - ((travel * (0.28 + (i % 3) * 0.1) + i * 87) % h)) + h) % h;
      ctx.fillRect(ex, ey, 2.4, 2.4);
    }
  } else if (spec.dimension === 'aurora') {
    // Opal Expanse: drifting translucent space-crystal clusters & bioluminescent prismatic dust!
    ctx.strokeStyle = 'rgba(216, 196, 255, 0.26)';
    ctx.fillStyle = 'rgba(176, 136, 255, 0.06)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 9; i++) {
      const cx = (((i * 0.17 + 0.08 - pan * 0.05) % 1) + 1) % 1 * w;
      const cy = ((travel * (0.14 + (i % 3) * 0.05) + i * 125) % (h + 120)) - 60;
      const sz = 11 + (i % 3) * 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy - sz);
      ctx.lineTo(cx + sz * 0.65, cy);
      ctx.lineTo(cx, cy + sz);
      ctx.lineTo(cx - sz * 0.65, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(190, 232, 255, 0.32)';
    for (let i = 0; i < 18; i++) {
      const dx = (((i * 0.21 + travel * 0.0002) % 1) + 1) % 1 * w;
      const dy = ((travel * (0.22 + (i % 4) * 0.05) + i * 91) % h);
      ctx.fillRect(dx, dy, 2, 2);
    }
  } else if (spec.dimension === 'corona') {
    // Eclipse Corona: blazing distant corona plasma rings & golden solar ember field (zero top-down sunbeam strips!)
    ctx.strokeStyle = 'rgba(255, 194, 112, 0.18)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const cy = ((travel * (0.08 + i * 0.03) + i * (h * 0.45)) % (h + 260)) - 130;
      const cx = w * (i % 2 === 0 ? 0.24 : 0.76) - pan * 16;
      const r = 44 + i * 18;
      ctx.beginPath();
      ctx.arc(cx, cy, r, -0.5, 1.4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 204, 122, 0.34)';
    for (let i = 0; i < 20; i++) {
      const ex = (((i * 0.137 + travel * 0.0005) % 1) + 1) % 1 * w;
      const ey = ((travel * (0.3 + (i % 3) * 0.08) + i * 73) % h);
      ctx.fillRect(ex, ey, 2.2, 2.2);
    }
  } else if (spec.dimension === 'rift') {
    // Astral Rift: vivid hyper-dimensional perspective neon warp grid + floating diamond portals!
    const gridSpacing = 52;
    const gOff = (travel * 0.58) % gridSpacing;
    ctx.strokeStyle = 'rgba(104, 245, 224, 0.14)';
    for (let y = gOff; y < h; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    const cols = 7;
    for (let i = 0; i <= cols; i++) {
      const gx = (i / cols) * w - pan * 36;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + (gx - w * 0.5) * 0.52, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    // Pulsing rift portal diamonds
    ctx.strokeStyle = 'rgba(196, 136, 255, 0.24)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const py = ((travel * 0.15 + i * (h / 2.2)) % (h + 180)) - 90;
      const px = w * (0.2 + i * 0.3) - pan * 14;
      const pr = 24 + Math.sin(travel * 0.03 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(px, py - pr);
      ctx.lineTo(px + pr * 0.72, py);
      ctx.lineTo(px, py + pr);
      ctx.lineTo(px - pr * 0.72, py);
      ctx.closePath();
      ctx.stroke();
    }
  } else if (spec.dimension === 'cryo') {
    // Cryo Nebula: drifting faceted ice crystals + diagonal freezing mist streaks
    ctx.strokeStyle = 'rgba(196, 242, 255, 0.18)';
    ctx.fillStyle = 'rgba(148, 224, 255, 0.05)';
    for (let i = 0; i < 8; i++) {
      const hx = (((i * 0.19 + 0.07 - pan * 0.06) % 1) + 1) % 1 * w;
      const hy = ((travel * (0.16 + (i % 3) * 0.06) + i * 145) % (h + 140)) - 70;
      const hr = 18 + (i % 3) * 16;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6 + travel * 0.0022 * (i % 2 ? 1 : -1);
        if (k === 0) ctx.moveTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr);
        else ctx.lineTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (spec.dimension === 'graveyard') {
    // Iron Graveyard: colossal broken orbital girder struts + shattered derelict rib cages!
    ctx.strokeStyle = 'rgba(232, 174, 114, 0.2)';
    ctx.lineWidth = 2.2;
    const beamY = ((travel * 0.09) % (h + 380)) - 190;
    ctx.beginPath();
    ctx.moveTo(-20, beamY);
    ctx.lineTo(w + 20, beamY + 130);
    ctx.moveTo(-20, beamY + 20);
    ctx.lineTo(w + 20, beamY + 150);
    ctx.stroke();
    // Cross-trusses along the giant girder
    ctx.lineWidth = 1.2;
    for (let t = 0.08; t < 0.96; t += 0.11) {
      const gx = -20 + (w + 40) * t;
      const gy = beamY + 130 * t;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 16, gy + 22);
      ctx.stroke();
    }
    // Second opposing broken hull wreck rib
    const ribY = ((travel * 0.06 + h * 0.5) % (h + 420)) - 210;
    ctx.fillStyle = 'rgba(24, 18, 16, 0.62)';
    ctx.strokeStyle = 'rgba(224, 162, 102, 0.24)';
    ctx.beginPath();
    ctx.moveTo(w * 0.72, ribY - 46);
    ctx.lineTo(w * 0.94, ribY - 12);
    ctx.lineTo(w * 0.88, ribY + 52);
    ctx.lineTo(w * 0.66, ribY + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (spec.dimension === 'singularity') {
    // Event Horizon: dramatic relativistic lensing arcs + stretched crimson-gold accretion bands
    const lensSpan = h + 280;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const ly = ((travel * (0.12 + i * 0.035) + i * (lensSpan / 4)) % lensSpan) - 140;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 128, 118, 0.22)' : 'rgba(182, 110, 255, 0.18)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5 - pan * (14 + i * 5), ly, w * (0.46 + i * 0.09), 48 + i * 18, -0.14, 0, TAU);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }
  ctx.strokeStyle = spec.arcColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(w * 0.86 - pan * 28, arcOffset - h * 0.2, Math.min(w, h) * 0.62, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([4, 12]);
  ctx.beginPath();
  ctx.arc(w * 0.14 - pan * 18, ((arcOffset + h * 0.8) % (h * 1.6)) - h * 0.2, Math.min(w, h) * 0.44, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Ultra-distant deep-space megastructure & carrier silhouettes in deep parallax (pure atmospheric depth!)
  if (warpFactor < 0.6) {
    const megaAlpha = (1 - warpFactor * 1.6) * 0.34;
    const my1 = ((travel * 0.065 + idx * 230) % (h + 440)) - 220;
    const mx1 = w * (idx % 2 === 0 ? 0.18 : 0.82) - pan * 14;
    ctx.save();
    ctx.globalAlpha = megaAlpha;
    ctx.translate(mx1, my1);
    ctx.rotate(idx % 2 === 0 ? 0.26 : -0.24);
    // Distant orbital ring relay station silhouette
    ctx.fillStyle = '#0c1628';
    ctx.strokeStyle = spec.rim + '30';
    ctx.lineWidth = 1;
    ctx.fillRect(-72, -3, 144, 6);
    ctx.fillRect(-16, -28, 32, 56);
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 16, 0, 0, TAU);
    ctx.stroke();
    // Tiny blinking distant nav beacon
    if (Math.sin(travel * 0.04 + idx) > 0.25) {
      ctx.fillStyle = spec.rim;
      ctx.globalAlpha = megaAlpha * 1.6;
      ctx.fillRect(-70, -1.5, 3, 3);
      ctx.fillRect(67, -1.5, 3, 3);
    }
    ctx.restore();

    const my2 = ((travel * 0.048 + h * 0.55 + idx * 170) % (h + 500)) - 250;
    const mx2 = w * (idx % 2 === 0 ? 0.78 : 0.24) - pan * 10;
    ctx.save();
    ctx.globalAlpha = megaAlpha * 0.75;
    ctx.translate(mx2, my2);
    ctx.rotate(idx % 2 === 0 ? -0.18 : 0.22);
    // Distant friendly dreadnought cruiser silhouette
    ctx.fillStyle = '#0b1424';
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(18, -20);
    ctx.lineTo(42, 18);
    ctx.lineTo(24, 52);
    ctx.lineTo(10, 44);
    ctx.lineTo(0, 56);
    ctx.lineTo(-10, 44);
    ctx.lineTo(-24, 52);
    ctx.lineTo(-42, 18);
    ctx.lineTo(-18, -20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = spec.arcColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Crisp distant star clusters (subtle depth, fades cleanly during warp)
  if (warpFactor < 0.7) {
    const clusterAlpha = 1 - warpFactor * 1.2;
    const cOffset = (travel * 0.14) % h;
    for (const cl of layer.clusters) {
      const bx = (((cl.x - pan * 0.05) % 1) + 1) % 1;
      const by = (cl.y * h + cOffset) % h;
      for (const dot of cl.dots) {
        ctx.globalAlpha = dot.a * clusterAlpha;
        ctx.fillStyle = dot.warm ? spec.starAccent : spec.starTint;
        ctx.fillRect(bx * w + dot.dx * w, by + dot.dy * h, dot.s, dot.s);
      }
    }
    ctx.globalAlpha = 1;
  }
}

function paintGlobe(ctx, image, x, y, width) {
  const height = (width * image.height) / image.width;
  ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
}

export function drawPlanets(ctx, w, h, distance, pan, intro, sectorIndex = 0) {
  const world = worldCache[Math.max(0, sectorIndex) % worldCache.length];
  if (intro) {
    if (world.cover) {
      const portrait = w < h;
      paintGlobe(
        ctx,
        world.cover,
        w * (portrait ? 0.62 : 0.73),
        h * (portrait ? 0.22 : 0.36),
        Math.min(w * (portrait ? 0.8 : 0.5), h * (portrait ? 0.44 : 0.72)),
      );
    }
    return;
  }
  if (!world.distant) return;
  const t = ((distance / 2600 + 0.32) % 1.35);
  const width = Math.min(w, h) * world.width * (0.94 + t * 0.14);
  const x = w * world.lane + (t - 0.5) * width * 0.16 - pan * width * 0.1;
  const y = h * (-0.28 + t * 1.05);
  if (y - width / 2 < h && y + width / 2 > 0) paintGlobe(ctx, world.distant, x, y, width);
}
