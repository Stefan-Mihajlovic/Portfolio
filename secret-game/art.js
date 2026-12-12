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

// Each outer panel is drawn once, then reflected around the fuselage.
// Keep both halves in a single path for the preview, hangar and flight renderer.
function wings(spec) {
  const reflection = new DOMMatrix().scale(-1, 1);
  return plates(spec).map(([paint, panel]) => {
    const pair = new Path2D(panel);
    pair.addPath(panel, reflection);
    return [paint, pair];
  });
}

const glint = '#ffffffac';
const recess = '#060c19a6';
const kestrelHull = [
  ...plates([
    [ink, 'M0 -56 Q8 -43 11 -24 L19 -7 24 -12 26 -25 30 -22 32 2 46 15 49 10 51 33 32 29 28 42 17 40 14 27 10 32 7 45 -7 45 -10 32 -14 27 -17 40 -28 42 -32 29 -51 33 -49 10 -46 15 -32 2 -30 -22 -26 -25 -24 -12 -19 -7 -11 -24 Q-8 -43 0 -56Z'],
  ]),
  ...wings([
    [steel, 'M6 -26 16 -6 47 20 49 30 23 24 6 16Z'],
    [paper, 'M9 -18 15 -5 46 19 46 24 29 18 13 10Z'],
    [shadow, 'M11 9 46 26 36 26 11 20Z'],
    [vermilion, 'M30 7 44 18 45 24 31 18Z'],
    [glint, 'M31 8 44 18 44 20 32 11Z'],
    [teal, 'M48 15 49 29 46 28Z'],
    [ink, 'M18 1 26 -21 29 -19 31 22 27 39 18 38 15 12Z'],
    [shadow, 'M18 13 26 -20 29 10 27 34 20 33Z'],
    [paper, 'M21 2 27 -20 29 13 26 24 20 21Z'],
    [steel, 'M26 -10 28 12 25 19 24 5Z'],
    [vermilion, 'M20 15 27 18 26 22 20 20Z'],
    [ink, 'M19 23 27 25 27 31 20 30Z'],
    [steel, 'M20 24 26 26 26 27 20 26Z M21 28 26 29 26 30 21 29Z'],
    [teal, 'M20 33 27 34 26 38 20 37Z'],
    [glint, 'M21 35 26 36 26 37 21 36Z'],
    [ink, 'M9 -14 19 2 16 26 10 30Z'],
    [paper, 'M9 -13 17 2 15 18 10 23Z'],
    [shadow, 'M12 1 16 5 14 15Z'],
  ]),
];

const falconHull = [
  ...plates([
    [ink, 'M0 -57 10 -22 15 -10 34 -22 45 -37 48 -16 35 10 27 15 37 37 19 32 12 24 8 44 -8 44 -12 24 -19 32 -37 37 -27 15 -35 10 -48 -16 -45 -37 -34 -22 -15 -10 -10 -22Z'],
  ]),
  ...wings([
    [shadow, 'M8 -2 41 -25 45 -16 34 9 17 18 9 21Z'],
    [steel, 'M11 0 43 -26 41 -10 30 7 13 15Z'],
    [paper, 'M9 -4 35 -20 43 -31 39 -13 17 7 11 15Z'],
    [vermilion, 'M30 -16 36 -21 43 -31 41 -14 30 0 33 -10Z'],
    [glint, 'M34 -17 42 -28 38 -19Z'],
    [amber, 'M22 -11 27 -14 23 -3 18 1Z'],
    [ink, 'M9 9 26 1 24 13 32 32 18 28 14 20Z'],
    [steel, 'M14 10 22 6 22 13 31 32 20 26Z'],
    [vermilion, 'M19 16 22 15 30 31 23 26Z'],
    [paper, 'M12 -4 18 -8 18 16 16 21 12 15Z'],
    [ink, 'M13 1 17 -2 16 10 14 12Z'],
    [amber, 'M19 26 25 28 27 32 20 30Z M43 -17 45 -21 45 -14 41 -9Z'],
  ]),
];

const aegisHull = [
  ...plates([
    [ink, 'M0 -48 16 -30 18 -16 28 -31 41 -21 49 4 47 32 39 38 24 39 18 29 12 34 9 44 -9 44 -12 34 -18 29 -24 39 -39 38 -47 32 -49 4 -41 -21 -28 -31 -18 -16 -16 -30Z'],
  ]),
  ...wings([
    [shadow, 'M6 -19 15 -14 34 -5 35 26 10 29Z'],
    [steel, 'M17 -11 28 -27 39 -19 47 5 44 31 37 36 26 36 17 21Z'],
    [paper, 'M20 -10 28 -27 38 -19 44 3 42 13 26 17 20 9Z'],
    [shadow, 'M24 -10 29 -20 36 -15 39 -3 31 7 25 6Z'],
    [ink, 'M26 -9 30 -17 35 -12 36 -5 30 4 27 3Z'],
    ['#9be9ff', 'M28 -8 31 -14 34 -10 34 -6 30 0 28 0Z'],
    [glint, 'M29 -9 31 -13 32 -8 29 -4Z'],
    [vermilion, 'M37 -17 41 -8 45 5 40 8 38 1Z M22 5 26 8 40 5 40 10 26 14 22 11Z'],
    [shadow, 'M25 20 44 14 42 29 37 34 27 34Z'],
    [ink, 'M26 22 41 18 39 28 28 31Z'],
    [steel, 'M28 23 40 20 40 22 28 25Z M29 27 39 24 39 26 29 29Z'],
    ['#9be9ff', 'M28 31 40 28 38 34 28 35Z'],
    [paper, 'M11 -28 16 -20 19 14 13 24Z'],
    [vermilion, 'M13 -5 18 0 18 10 14 7Z'],
  ]),
];

// A raised spine catches the light separately from the rolled wing surfaces.
const spine = plates([
  [ink, 'M0 -54 Q6 -45 10 -24 L14 8 8 37 6 44 -6 44 -8 37 -14 8 -10 -24 Q-6 -45 0 -54Z'],
  [steel, 'M0 -51 Q6 -39 8 -23 L12 8 6 37 -6 37 -12 8 -8 -23 Q-6 -39 0 -51Z'],
  [paper, 'M0 -51 6 -29 11 6 7 24 3 31 -5 30 -11 8 -7 -25Z'],
  [steel, 'M0 -49 6 -26 10 3 2 22Z'],
  [glint, 'M0 -49 -1 -27 -9 4 -6 -24Z'],
  [shadow, 'M0 -33 7 -10 7 10 4 28 0 34 -4 28 -7 10 -7 -10Z'],
  [ink, 'M-6 13 0 17 6 13 4 26 0 30 -4 26Z M-6 34 6 34 6 42 -6 42Z'],
  [steel, 'M-4 17 0 20 4 17 4 20 0 23 -4 20Z M-4 22 0 25 4 22 3 25 0 27 -3 25Z'],
  [vermilion, 'M-8 19 -3 28 0 32 3 28 8 19 6 30 0 35 -6 30Z'],
  [teal, 'M-5 37 5 37 4 42 -4 42Z'],
  [glint, 'M-3 39 3 39 3 42 -3 42Z'],
]);

function canopy(color) {
  return plates([
    [ink, 'M0 -26 Q8 -16 8 -3 L6 8 0 15 -6 8 -8 -3 Q-8 -16 0 -26Z'],
    [steel, 'M0 -24 Q7 -15 7 -3 L5 7 0 12 -5 7 -7 -3 Q-7 -15 0 -24Z'],
    [ink, 'M0 -23 Q7 -11 6 -1 L4 7 0 11 -4 7 -6 -1 Q-7 -11 0 -23Z'],
    [color, 'M0 -21 Q6 -13 5 -2 L3 5 0 8 -4 4 -5 -5 Q-5 -14 0 -21Z'],
    [recess, 'M-4 -1 5 -8 5 -2 3 5 0 8 -4 4Z'],
    ['#e4fff5', 'M0 -19 2 -13 -4 -5 -3 -13Z M-4 -2 4 -10 4 -8 -4 0Z'],
    [glint, 'M3 -3 4 -4 2 4 0 5Z'],
  ]);
}

const shipHulls = { kestrel: kestrelHull, falcon: falconHull, aegis: aegisHull };
const shipCanopies = { kestrel: canopy(teal), falcon: canopy('#ffd18a'), aegis: canopy('#9be9ff') };

function drawHull(ctx, variant, colorMap) {
  print(ctx, shipHulls[variant] || kestrelHull, colorMap);
  ctx.save();
  if (variant === 'aegis') ctx.scale(1.23, 0.88);
  if (variant === 'falcon') ctx.scale(0.87, 1.04);
  print(ctx, spine, colorMap);
  ctx.restore();
}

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

// Fairings share the wing's enamel, edge highlights and recessed vents.
// The brightest facet on each leading edge is the corresponding launch port.
const customWeaponPlates = [
  // Pulse Twin
  wings([
    [recess, 'M10 6 22 -9 30 9 23 21 10 16Z'],
    [ink, 'M11 0 17 -4 20 -17 24 -17 28 -1 26 13 20 18 10 12Z'],
    [steel, 'M13 1 19 -4 21 -14 23 -14 26 0 24 12 20 15 12 11Z'],
    [paper, 'M16 3 21 -11 22 4 19 13 13 9Z'],
    [shadow, 'M23 -8 26 1 24 12 20 15 22 5Z'],
    [ink, 'M20 -12 24 -12 24 0 21 5 20 1Z'],
    [teal, 'M21 -12 23 -12 23 0 21 2Z'],
    [glint, 'M21 -12 22 -12 22 -3 21 -1Z'],
    [vermilion, 'M16 4 20 7 19 10 15 7Z'],
    [ink, 'M21 10 25 7 24 10 20 13Z'],
  ]),
  // Seeker Pods
  wings([
    [recess, 'M13 -2 31 -3 35 10 23 24 12 16Z'],
    [ink, 'M11 -2 19 -6 22 -12 28 -12 33 1 30 13 23 20 12 13Z'],
    [steel, 'M14 -1 22 -8 28 -7 31 2 28 12 23 17 14 12Z'],
    [paper, 'M15 2 22 -8 24 6 22 15 15 10Z M27 -6 31 2 28 11 26 10Z'],
    [shadow, 'M22 2 30 -1 27 11 23 16 19 12Z'],
    [ink, 'M20 -6 26 -10 31 -2 27 7 21 9 18 3Z'],
    [vermilion, 'M21 -5 24 -7 23 4 20 5Z M26 -7 29 -2 27 4 25 5Z'],
    [glint, 'M22 -5 23 -6 22 0 21 1Z M26 -5 28 -2 27 0Z'],
    [teal, 'M21 11 27 8 25 12 22 13Z'],
  ]),
  // Rail-Lance
  wings([
    [recess, 'M10 4 27 -7 32 10 26 28 14 22Z'],
    [ink, 'M10 1 18 -3 22 -29 26 -29 29 0 30 10 25 24 17 20 11 13Z'],
    [steel, 'M13 3 19 -3 23 -23 25 -23 27 0 28 10 24 21 18 18Z'],
    [paper, 'M13 5 20 -5 23 -23 22 4 19 18Z M26 -9 28 10 25 17Z'],
    [shadow, 'M21 6 26 -5 26 13 23 20 19 17Z'],
    [ink, 'M22 -23 26 -23 26 -1 22 10 21 1Z'],
    [teal, 'M23 -24 25 -24 25 -2 23 5Z'],
    [glint, 'M24 -24 25 -24 25 -8 24 -5Z'],
    [vermilion, 'M15 6 20 9 19 13 16 11Z'],
    [ink, 'M21 12 26 9 25 12 20 15Z M21 16 25 14 24 17 22 18Z'],
  ]),
  // Tri-Plasma
  wings([
    [recess, 'M11 7 29 -9 36 9 29 27 13 20Z'],
    [ink, 'M10 0 18 -8 23 -20 29 -20 34 0 30 18 24 24 14 18Z'],
    [steel, 'M13 2 22 -10 24 -16 28 -16 32 0 28 17 24 21 16 16Z'],
    [paper, 'M14 3 24 -13 19 6 22 18 16 14Z M28 -14 32 0 28 13 28 2Z'],
    [shadow, 'M19 4 28 -7 29 11 24 20 20 17Z'],
    [ink, 'M20 -4 26 -15 31 -4 28 8 24 12 19 5Z'],
    [teal, 'M22 -4 26 -11 29 -3 26 5 24 7 21 3Z'],
    [glint, 'M25 -7 26 -9 27 -2 24 4 23 1Z'],
    [vermilion, 'M19 10 24 14 29 10 28 14 24 18 20 15Z'],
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

function resolveCustomBuild(variant) {
  if (variant && typeof variant === 'object' && 'nose' in variant) return variant;
  if (typeof variant === 'string' && (variant.startsWith('custom:') || variant.startsWith('LO-'))) {
    return parseCustomCode(variant) || DEFAULT_CUSTOM_BUILD;
  }
  return null;
}

function drawWeaponTips(ctx, build, colorMap) {
  const width = [3, 5, 3, 5][build.weapon];
  for (const side of [-1, 1]) {
    const [x, y] = shipPort(build, 'weapon', side);
    const glow = build.weapon === 1 ? vermilion : teal;
    ctx.fillStyle = colorMap?.[glow] || glow;
    ctx.fillRect(x - width / 2, y, width, 1.4);
    ctx.fillStyle = paper;
    ctx.fillRect(x - width / 4, y, width / 2, 0.65);
  }
}

function drawCustomHull(ctx, build, skinId = 'standard') {
  const paint = CUSTOM_PARTS.paint[build.paint] || CUSTOM_PARTS.paint[0];
  const colorMap = skinId && skinId !== 'standard' ? getSkin(skinId).map : paint.map;
  print(ctx, customWingPlates[build.wings] || customWingPlates[1], colorMap);
  print(ctx, customEnginePlates[build.engine] || customEnginePlates[0], colorMap);
  print(ctx, customWeaponPlates[build.weapon] || customWeaponPlates[2], colorMap);
  drawWeaponTips(ctx, build, colorMap);
  print(ctx, customNosePlates[build.nose] || customNosePlates[1], colorMap);
}

function drawCustomCanopy(ctx, build, skinId = 'standard') {
  const paint = CUSTOM_PARTS.paint[build.paint] || CUSTOM_PARTS.paint[0];
  const colorMap = skinId && skinId !== 'standard' ? getSkin(skinId).map : paint.map;
  ctx.save();
  ctx.scale([0.78, 0.96, 1.15][build.nose] || 1, build.nose === 2 ? 0.9 : 1);
  print(ctx, shipCanopies.kestrel, colorMap);
  ctx.restore();
}

export function drawInterceptor(ctx, variant = 'kestrel', skinId = 'standard') {
  const custom = resolveCustomBuild(variant);
  if (custom) {
    drawCustomHull(ctx, custom, skinId);
    drawCustomCanopy(ctx, custom, skinId);
    return;
  }
  const colorMap = getSkin(skinId).map;
  drawHull(ctx, variant, colorMap);
  print(ctx, shipCanopies[variant] || shipCanopies.kestrel, colorMap);
}

// Coordinates are in the same 94-unit drawing space as the ship plates.
// Each pair describes the starboard side. Port mirrors it before the bank.
const presetPorts = {
  kestrel: { primary: [27, -23], nose: [0, -55], wings: [39, 19], engine: [0, 41] },
  falcon: { primary: [43, -31], nose: [0, -56], wings: [29, -10], engine: [0, 42] },
  aegis: { primary: [31, -24], nose: [0, -47], wings: [40, 5], engine: [0, 36] },
};
const modulePorts = {
  nose: [[0, -56], [0, -52], [0, -46]],
  wings: [[37, 15], [38, 22], [36, -12], [38, 7]],
  weapon: [[22, -17], [25, -12], [24, -29], [26, -20]],
  engine: [[10, 38], [13, 40], [0, 43], [11, 36]],
};
const wingPods = [
  [[31, 1], [40, 9]],
  [[32, 4], [39, 16]],
  [[30, -19], [38, -24]],
  [[37, -10], [42, 3]],
];

export function shipPort(variant, part, side = 1) {
  const custom = typeof variant === 'object';
  const wing = custom ? variant.wings : variant === 'falcon' ? 2 : variant === 'aegis' ? 3 : 1;
  let point;
  if (part === 'outer' || part === 'seeker') {
    point = wingPods[wing][part === 'outer' ? 0 : 1];
  } else if (custom) {
    point = modulePorts[part][variant[part]];
  } else {
    point = presetPorts[variant][part === 'weapon' ? 'primary' : part];
  }
  return [side * point[0], point[1]];
}

export function projectPort(pose, part, side = 1) {
  const [x, y] = shipPort(pose.variant, part, side);
  const roll = Math.max(-1, Math.min(1, pose.roll || 0));
  const scale = pose.size / 94;
  const dx = x * Math.cos(roll * 0.72) * scale;
  const dy = (y + x * roll * 0.24) * scale;
  const a = pose.heading || 0;
  return {
    x: pose.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: pose.y + (pose.recoil || 0) + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

export function drawModulePreview(canvas, build, part, id) {
  const c = canvas.getContext('2d');
  c.resetTransform();
  c.clearRect(0, 0, canvas.width, canvas.height);
  const map = CUSTOM_PARTS.paint[build.paint].map;
  const layers = { nose: customNosePlates, wings: customWingPlates, weapon: customWeaponPlates, engine: customEnginePlates };
  const zoom = { nose: 1.16, wings: 1.14, weapon: 1.66, engine: 2.7 }[part];
  c.translate(canvas.width / 2, canvas.height / 2);
  c.scale(zoom * canvas.width / 132, zoom * canvas.height / 132);
  c.translate(0, { nose: 6, wings: -6, weapon: -2, engine: -32 }[part]);
  print(c, layers[part][id], map);
  if (part === 'weapon') drawWeaponTips(c, { ...build, weapon: id }, map);
  if (part === 'nose') drawCustomCanopy(c, { ...build, nose: id });
}

const outerFairing = plates([
  [recess, 'M-6 7 1 0 5 10 2 19 -5 14Z'],
  [ink, 'M-5 8 -1.5 0 1.5 0 3.8 9 1 17 -4 13Z'],
  [steel, 'M-4 8 0 2 2.5 9 1 14 -3 12Z'],
  [paper, 'M-4 9 -1 2 -1 9 1 14 -3 12Z'],
  [shadow, 'M0 4 2.5 9 1 14 -1 10Z'],
  [ink, 'M-2 4 1 2 1 8 0 11 -2 8Z'],
]);
const winglet = plates([
  [ink, 'M-5 8 -1.5 0 1.5 0 3 9 1 13 -4 11Z'],
  [steel, 'M-4 8 0 2 2 8 1 11 -3 10Z'],
  [paper, 'M-4 9 -1 3 0 10Z'],
  [shadow, 'M0 1 2 8 1 11 -1 8Z'],
]);

function drawPods(ctx, variant, tier, accent, colorMap) {
  const map = typeof variant === 'object' ? CUSTOM_PARTS.paint[variant.paint].map : colorMap;
  for (const side of [-1, 1]) {
    for (const part of ['outer', 'seeker']) {
      if (part === 'seeker' && tier < 4) continue;
      const [x, y] = shipPort(variant, part, side);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(side, 1);
      print(ctx, part === 'outer' ? outerFairing : winglet, map);
      ctx.fillStyle = part === 'outer' ? (tier >= 5 ? gold : accent) : map?.[vermilion] || amber;
      ctx.beginPath();
      ctx.moveTo(-1.15, 0);
      ctx.lineTo(1.15, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-1, 6);
      ctx.fill();
      ctx.fillStyle = '#fff7e4';
      ctx.fillRect(-.75, 0, 1.5, 1.3);
      ctx.restore();
    }
  }
}

export function drawBankedShip(ctx, variant = 'kestrel', roll = 0, tier = 1, accent = teal, skinId = 'standard') {
  const custom = resolveCustomBuild(variant);
  const colorMap = getSkin(skinId).map;
  const r = Math.max(-1, Math.min(1, roll));
  const absR = Math.abs(r);
  const scaleX = Math.cos(r * 0.72);
  const skewY = r * 0.24;

  ctx.save();
  ctx.transform(scaleX, skewY, 0, 1, 0, 0);

  // Draw hull ONLY (no baked-in canopy!)
  if (custom) drawCustomHull(ctx, custom, skinId);
  else drawHull(ctx, variant, colorMap);

  if (tier >= 2) drawPods(ctx, custom || variant, tier, accent, colorMap);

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
    if (custom) {
      ctx.fill((customWingPlates[custom.wings] || customWingPlates[1])[0][1]);
      ctx.fill((customNosePlates[custom.nose] || customNosePlates[1])[0][1]);
    } else ctx.fill((shipHulls[variant] || kestrelHull)[0][1]);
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
  const spec = SECTORS[Math.max(0, sectorIndex) % SECTORS.length];
  const dim = spec.dimension;
  const molten = e.molten || dim === 'caldera';
  const cryo = e.cryo || dim === 'cryo';
  const derelict = dim === 'derelict';
  const pyre = dim === 'pyreHulk';

  if (derelict || pyre) {
    // Torn hull plating wreckage chunk (cold steel in Titan Wreck, scorched molten-edge reactor hull in Pyre Hulk!)
    ctx.fillStyle = e.flash > 0 ? '#e6dccd' : pyre ? '#331b16' : '#2b323d';
    ctx.strokeStyle = pyre ? '#ff7c3b' : '#090c12';
    ctx.lineWidth = pyre ? 0.13 : 0.11;
    ctx.beginPath();
    e.shape.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (e.flash <= 0) {
      ctx.fillStyle = pyre ? '#4f291e' : '#3f4957';
      ctx.beginPath();
      ctx.moveTo(-0.55, -0.45);
      ctx.lineTo(0.42, -0.36);
      ctx.lineTo(0.32, 0.34);
      ctx.lineTo(-0.48, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pyre ? 'rgba(255, 168, 68, 0.78)' : 'rgba(218, 146, 54, 0.65)';
      ctx.fillRect(-0.42, -0.1, 0.72, 0.18);
      ctx.fillStyle = '#181d26';
      ctx.fillRect(-0.24, -0.1, 0.14, 0.18);
      ctx.fillRect(0.06, -0.1, 0.14, 0.18);
      if (pyre || (e.maxHp > 1 && e.hp < e.maxHp)) {
        ctx.strokeStyle = pyre ? '#ffd26b' : '#ff7b4a';
        ctx.lineWidth = 0.085;
        ctx.beginPath();
        ctx.moveTo(-0.32, -0.25);
        ctx.lineTo(0.06, 0.05);
        ctx.lineTo(0.36, -0.18);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  const shades = e.flash > 0
    ? Array(10).fill('#e6dccd')
    : molten
      ? ['#57312e', '#472526', '#331c21', '#26141a', '#4f2b28', '#733e34', '#944f3c', '#6e3b31', '#8a4c3b', '#63332d']
      : cryo
        ? ['#6ea8c9', '#5082a8', '#396285', '#284563', '#5f96bd', '#8ac4e3', '#bceaff', '#85bee0', '#a8ddf7', '#6da6c9']
        : dim === 'aurora'
          ? ['#6e678f', '#57507a', '#443e66', '#312d4f', '#5b537d', '#887ea8', '#a89ac7', '#867ca8', '#9e92bd', '#7c739e']
          : dim === 'rift'
            ? ['#2d6b6d', '#224f57', '#1a3c45', '#122b33', '#2a5f63', '#3d8b8c', '#63c4bd', '#3a8485', '#4fa8a6', '#2d6c70']
            : dim === 'graveyard'
              ? ['#6b5643', '#544336', '#3d3129', '#2b221e', '#594738', '#876b50', '#ab8964', '#80644a', '#997a5c', '#6e5844']
              : dim === 'singularity'
                ? ['#4a2a38', '#38202c', '#26151f', '#1a0d16', '#3f2431', '#693647', '#944a5c', '#5e3040', '#7a3d4e', '#472734']
                : dim === 'corona'
                  ? ['#61534a', '#4c403a', '#38302c', '#292321', '#4d413b', '#7a6859', '#99826c', '#776557', '#8f7965', '#6e5d50']
                  : ['#6f7182', '#55576c', '#41475d', '#30384d', '#535568', '#89858d', '#aba099', '#888592', '#a59f9f', '#848292'];
  // An irregular top facet and alternating cuts give the rotating rocks depth.
  ctx.beginPath();
  for (const [x, y] of e.shape) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = shades[3];
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.12;
  ctx.stroke();
  ctx.fillStyle = shades[8];
  ctx.beginPath();
  for (const [x, y] of e.shape) ctx.lineTo(x * 0.53 - 0.1, y * 0.55 - 0.14);
  ctx.fill();
  e.shape.forEach(([x, y], i) => {
    const [nx, ny] = e.shape[(i + 1) % e.shape.length];
    ctx.fillStyle = shades[i];
    ctx.beginPath();
    ctx.moveTo(x * 0.53 - 0.1, y * 0.55 - 0.14);
    ctx.lineTo(x, y);
    ctx.lineTo(nx, ny);
    ctx.lineTo(nx * 0.53 - 0.1, ny * 0.55 - 0.14);
    ctx.fill();
  });
  if (!cryo && !e.flash) {
    ctx.fillStyle = '#0a0c2666';
    ctx.beginPath();
    ctx.ellipse(-0.21, -0.27, 0.2, 0.15, -0.5, 0, TAU);
    ctx.moveTo(0.27, 0.04);
    ctx.arc(0.18, 0.04, 0.09, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffe6ce9a';
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.ellipse(-0.21, -0.27, 0.2, 0.15, -0.5, 0.2, 2.7);
    ctx.stroke();
  }
  ctx.strokeStyle = molten ? '#ff9c63' : dim === 'aurora' ? '#d6c8ff' : '#d3c5b8';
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
  if (p.kind === 'shard' || p.kind === 'coin') {
    const warm = p.kind === 'coin' || p.nova;
    const glow = warm
      ? getGlowSprite('gold', '#ffdf8bbf', '#ff9a354d', '#ff752800')
      : getGlowSprite('aqua', '#9effffaf', '#35ffd04a', '#02bfff00');
    const size = p.r * 3;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glow, -size, -size, size * 2, size * 2);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (p.kind === 'shard') {
    ctx.rotate(p.age * 3.4 + p.seed);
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

export const SECTORS = [
  {
    name: 'PELAGIC RIM',
    skyTop: '#050d1c',
    starTint: '#d8f4ff',
    starAccent: '#ffe2c2',
    warpColor: '#9af5ec',
    lane: 0.74,
    width: 1.12,
    world: 'pelagic',
    dimension: 'shipyard',
  },
  {
    name: 'TITAN WRECK',
    skyTop: '#050608',
    starTint: '#b9c6d4',
    starAccent: '#ff7d57',
    warpColor: '#ff8f68',
    dimension: 'derelict',
  },
  {
    name: 'CALDERA BELT',
    skyTop: '#16070c',
    starTint: '#ffe8d6',
    starAccent: '#ffaa6b',
    warpColor: '#ffbe82',
    lane: 0.22,
    width: 0.74,
    world: 'caldera',
    dimension: 'caldera',
  },
  {
    name: 'PYRE HULK',
    skyTop: '#0b0504',
    starTint: '#ffe2c2',
    starAccent: '#ff9248',
    warpColor: '#ffaa54',
    dimension: 'pyreHulk',
  },
  {
    name: 'OPAL EXPANSE',
    skyTop: '#0b071c',
    starTint: '#ece2ff',
    starAccent: '#ffb8df',
    warpColor: '#d2b8ff',
    lane: 0.7,
    width: 1.12,
    world: 'opal',
    dimension: 'aurora',
  },
  {
    name: 'ECLIPSE CORONA',
    skyTop: '#0a080d',
    starTint: '#fff2d8',
    starAccent: '#ff9c70',
    warpColor: '#ffe099',
    lane: 0.28,
    width: 0.72,
    world: 'corona',
    dimension: 'corona',
  },
  {
    name: 'ASTRAL RIFT',
    skyTop: '#050c14',
    starTint: '#c8fff5',
    starAccent: '#d6a8ff',
    warpColor: '#76ffe8',
    lane: 0.78,
    width: 1.05,
    world: 'rift',
    dimension: 'rift',
  },
  {
    name: 'CRYO NEBULA',
    skyTop: '#07111e',
    starTint: '#e6f8ff',
    starAccent: '#99dcff',
    warpColor: '#b8ecff',
    lane: 0.24,
    width: 1.02,
    world: 'cryo',
    dimension: 'cryo',
  },
  {
    name: 'IRON GRAVEYARD',
    skyTop: '#100c0b',
    starTint: '#f5e4cc',
    starAccent: '#ffaa66',
    warpColor: '#ffca85',
    lane: 0.72,
    width: 0.82,
    world: 'iron',
    dimension: 'graveyard',
  },
  {
    name: 'EVENT HORIZON',
    skyTop: '#050409',
    starTint: '#ffe8f0',
    starAccent: '#ffb870',
    warpColor: '#ff7a98',
    lane: 0.5,
    width: 1.15,
    world: 'horizon',
    dimension: 'singularity',
  },
];

export function getSector(index) {
  return SECTORS[Math.max(0, index) % SECTORS.length];
}

export function getSectorHazard(index) {
  const dim = getSector(index).dimension;
  const map = {
    shipyard: 'ORBITAL SHIPYARD // BOOST GATES',
    derelict: 'BROKEN DREADNOUGHT // WALL TURRETS & ARC COILS',
    caldera: 'MAGMA METEORS // VOLCANIC FORGE',
    pyreHulk: 'MELTDOWN REACTOR SHIP // MORTARS & CORE CELLS',
    aurora: 'ION DRIFT // PRISM BOOST GATES',
    corona: 'METEOR STORM // SOLAR ECLIPSE',
    rift: 'GRAVITY ANOMALY // +NOVA RIFT',
    cryo: 'SUB-ZERO +40% COOL // CRYO SHATTER',
    graveyard: 'EMP BARRIERS // VOLATILE CORES',
    singularity: 'EVENT HORIZON // +25% SCORE',
  };
  return map[dim] || 'DEEP ORBITAL SECTOR';
}

export function getSectorName(index) {
  return getSector(index).name;
}

// Only keep the current sky and the incoming sector decoded. The surface and
// its atmosphere share a transparent plate, so parallax costs one draw per body.
const worlds = new Map();

export function loadWorld(index, redraw) {
  const { world } = getSector(index);
  if (!world) return;
  if (worlds.has(world)) {
    const active = worlds.get(world);
    worlds.delete(world);
    worlds.set(world, active);
    return;
  }
  if (worlds.size === 2) worlds.delete(worlds.keys().next().value);
  const layers = {};
  worlds.set(world, layers);
  for (const layer of ['sky', 'planet']) {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      layers[layer] = image;
      redraw?.();
    };
    image.src = new URL('./worlds/' + world + (layer === 'sky' ? '-sky' : '') + '.webp', import.meta.url);
  }
}

export function drawSpaceBackdrop(ctx, w, h, travel, pan, sectorIndex, warpFactor = 0, intro = false) {
  const spec = getSector(sectorIndex);
  const sky = worlds.get(spec.world)?.sky;
  ctx.fillStyle = spec.skyTop;
  ctx.fillRect(0, 0, w, h);
  if (!sky) return;

  // The texture repeats vertically. Use the same scale on both axes even in portrait.
  const size = Math.ceil(Math.max(w * 1.08, h * 1.06));
  const x = (w - size) / 2 - pan * w * 0.07;
  const y = (travel * 0.045 + size * 0.85) % size - size;
  ctx.save();
  ctx.globalAlpha = (intro ? 0.97 : 0.68) * (1 - 0.48 * warpFactor);
  ctx.drawImage(sky, x, y, size, size);
  if (y + size < h) ctx.drawImage(sky, x, y + size, size, size);
  ctx.restore();
}

export function drawPlanets(ctx, w, h, distance, pan, intro, sectorIndex = 0) {
  const spec = getSector(sectorIndex);
  const planet = worlds.get(spec.world)?.planet;
  if (!planet) return;
  const portrait = w < h;
  const width = intro ? Math.min(w * 1.48, h * 1.26) : Math.min(w, h) * spec.width;
  const height = width * planet.height / planet.width;
  const x = w * (intro ? (portrait ? 0.76 : 0.92) : spec.lane) - pan * width * 0.045;
  // Wrap outside the viewport, including the outermost rings and atmosphere.
  const span = h + height;
  const y = intro
    ? h * (portrait ? 0.18 : 0.36)
    : (distance * 0.082 + height / 2 + h * 0.24) % span - height / 2;
  ctx.save();
  if (!intro) ctx.globalAlpha *= spec.dimension === 'singularity' ? 0.57 : 0.73;
  ctx.drawImage(planet, x - width / 2, y - height / 2, width, height);
  ctx.restore();
}

function derelictHash(n) {
  let x = (Math.imul(n | 0, 374761393) + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177) | 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// Pre-baked radial glow sprites for zero per-frame createRadialGradient cost inside TITAN WRECK!
const glowSpriteCache = {};
function getGlowSprite(name, inner, mid, outer) {
  if (glowSpriteCache[name]) return glowSpriteCache[name];
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const gc = c.getContext('2d');
  const g = gc.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, outer);
  gc.fillStyle = g;
  gc.fillRect(0, 0, s, s);
  glowSpriteCache[name] = c;
  return c;
}

// Recessed service bays, light strips and trunk lines move with the torn deck.
// Bake at double resolution once per material, then clip through hull breaches.
const deckTiles = new Map();
function drawDeck(ctx, x, scroll, w, h, bayHeight, molten) {
  let tile = deckTiles.get(molten);
  if (!tile) {
    tile = document.createElement('canvas');
    tile.width = 640;
    tile.height = bayHeight * 2;
    const c = tile.getContext('2d');
    c.scale(2, 2);
    const edge = molten ? '#ea8144' : '#649cc6';
    const light = molten ? '#ff863a' : '#6fdfff';
    const metal = c.createLinearGradient(0, 0, 140, 40);
    metal.addColorStop(0, edge + '24');
    metal.addColorStop(0.36, edge + '0b');
    metal.addColorStop(1, '#00040e50');
    for (const side of [-1, 1]) {
      c.save();
      c.translate(160, 0);
      c.scale(side, 1);
      for (let row = 0; row < 3; row++) {
        const bh = bayHeight / 3;
        c.save();
        c.translate(0, row * bh);
        c.beginPath();
        c.moveTo(5, 3);
        c.lineTo(112, 3);
        c.lineTo(134, 25);
        c.lineTo(134, bh - 20);
        c.lineTo(117, bh - 3);
        c.lineTo(5, bh - 3);
        c.closePath();
        c.fillStyle = metal;
        c.fill();
        c.strokeStyle = '#040811bb';
        c.lineWidth = 3;
        c.stroke();
        c.strokeStyle = edge + '38';
        c.lineWidth = 0.8;
        c.translate(0, 1.5);
        c.stroke();
        c.fillStyle = '#01051670';
        c.fillRect(17, 15, 30, 14);
        c.fillStyle = edge + '4c';
        for (let i = 0; i < 6; i++) c.fillRect(20 + i * 4.3, 17, 2, 10);
        for (const px of [12, 105]) {
          for (const py of [8, bh - 11]) c.fillRect(px, py, 2, 2);
        }
        c.fillStyle = edge + '24';
        c.fillRect(82, 12, 1, bh - 26);
        c.fillRect(8, bh - 22, 74, 1);
        c.restore();
      }
      c.fillStyle = '#0407139c';
      c.fillRect(139, 0, 21, bayHeight);
      for (const px of [141, 153]) {
        c.fillStyle = edge + '44';
        c.fillRect(px, 0, 2, bayHeight);
        c.fillStyle = edge + '18';
        c.fillRect(px + 2, 0, 3, bayHeight);
      }
      for (let y = 12; y < bayHeight; y += 42) {
        c.fillStyle = '#070a12';
        c.fillRect(136, y, 24, 7);
        c.fillStyle = edge + '54';
        c.fillRect(136, y, 24, 1);
      }
      c.shadowColor = light;
      c.shadowBlur = 22;
      c.fillStyle = light + 'af';
      c.fillRect(147, 67, 2, 23);
      c.fillRect(147, 94, 2, 5);
      c.restore();
    }
    deckTiles.set(molten, tile);
  }
  const startX = x - Math.ceil(x / 320) * 320;
  for (let bx = startX; bx < w; bx += 320) {
    for (let by = scroll % bayHeight - bayHeight; by < h; by += bayHeight) {
      ctx.drawImage(tile, bx, by, 320, bayHeight);
    }
  }
}

let derelictGradW = 0;
let derelictDeckGrad = null;
let derelictLvGrad = null;
let derelictRvGrad = null;

// World-space locked, ZERO-teleport interior of a colossal broken dreadnought (rendered ABOVE stars so stars shine through torn hull breaches!)
export function drawDerelictHull(ctx, w, h, travel, pan, warpFactor = 0) {
  if (warpFactor >= 0.96) return;
  const visAlpha = Math.max(0, 1 - warpFactor * 1.15);
  ctx.save();
  ctx.globalAlpha = visAlpha;

  const wallW = Math.min(118, Math.max(44, w * 0.098));
  if (derelictGradW !== (w | 0) || !derelictDeckGrad) {
    derelictGradW = w | 0;
    const dg = ctx.createLinearGradient(0, 0, w, 0);
    dg.addColorStop(0, '#070a0f');
    dg.addColorStop(0.18, '#10151f');
    dg.addColorStop(0.5, '#151b26');
    dg.addColorStop(0.82, '#10151f');
    dg.addColorStop(1, '#070a0f');
    derelictDeckGrad = dg;
    const lv = ctx.createLinearGradient(0, 0, wallW * 1.85, 0);
    lv.addColorStop(0, 'rgba(2, 3, 6, 0.72)');
    lv.addColorStop(1, 'rgba(2, 3, 6, 0)');
    derelictLvGrad = lv;
    const rv = ctx.createLinearGradient(w, 0, w - wallW * 1.85, 0);
    rv.addColorStop(0, 'rgba(2, 3, 6, 0.72)');
    rv.addColorStop(1, 'rgba(2, 3, 6, 0)');
    derelictRvGrad = rv;
  }
  const orangeGlow = getGlowSprite('orange', 'rgba(255, 118, 58, 0.9)', 'rgba(196, 48, 34, 0.36)', 'rgba(196, 48, 34, 0)');
  const redGlow = getGlowSprite('red', 'rgba(255, 118, 82, 0.95)', 'rgba(218, 42, 32, 0.38)', 'rgba(180, 24, 24, 0)');
  const cyanGlow = getGlowSprite('cyan', 'rgba(235, 252, 255, 0.96)', 'rgba(92, 214, 255, 0.45)', 'rgba(92, 214, 255, 0)');

  // --- LAYER 1 (Deepest): Solid shattered steel hangar floor with REAL evenodd hull-breach holes showing deep space & stars underneath! ---
  const bayH = 340;
  const scroll1 = travel * 0.28;
  const deckX = w * 0.5 - pan * 14;
  const deckW = Math.min(w * 0.94, 1120);
  const deckLeft = deckX - deckW * 0.5;
  const minBay = Math.floor((scroll1 - h - bayH) / bayH);
  const maxBay = Math.floor((scroll1 + bayH) / bayH);

  // Build world-space breach polygons once per visible bay (fixed forever to bayId -> ZERO teleporting!)
  const bayData = [];
  for (let id = minBay; id <= maxBay; id++) {
    const y = scroll1 - id * bayH; // Smoothly increases top -> bottom as travel grows!
    if (y > h + bayH || y + bayH < -bayH) continue;
    const h0 = derelictHash(id * 17 + 3);
    const h1 = derelictHash(id * 31 + 11);
    const h2 = derelictHash(id * 47 + 29);
    const hasBreach = h0 > 0.26;
    const side = h1 < 0.5 ? -1 : 1;
    let breach = null;
    if (hasBreach) {
      const bx = deckX + side * deckW * (0.17 + h2 * 0.12);
      const by = y + bayH * (0.28 + h0 * 0.34);
      const rx = deckW * (0.11 + h1 * 0.065);
      const ry = bayH * (0.18 + h2 * 0.11);
      const pts = [];
      const verts = 9;
      for (let k = 0; k < verts; k++) {
        const a = (k / verts) * TAU;
        const jag = 0.72 + derelictHash(id * 97 + k * 13) * 0.44;
        pts.push([bx + Math.cos(a) * rx * jag, by + Math.sin(a) * ry * jag]);
      }
      breach = { bx, by, rx, ry, pts };
    }
    bayData.push({ id, y, h0, h1, h2, side, breach });
  }

  // Clip out the jagged hull-breach holes via evenodd so stars & deep space shine cleanly through!
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  for (const bay of bayData) {
    if (!bay.breach) continue;
    const pts = bay.breach.pts;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
  }
  ctx.clip('evenodd');

  // Dark weathered armored hull plating fill (cached gradient!)
  ctx.fillStyle = derelictDeckGrad;
  ctx.fillRect(0, 0, w, h);
  drawDeck(ctx, deckX, scroll1, w, h, bayH, false);

  // Longitudinal armored floor plate seams + recessed spine trench
  ctx.fillStyle = '#090d14';
  ctx.fillRect(deckX - 28, 0, 56, h);
  ctx.strokeStyle = 'rgba(72, 86, 108, 0.24)';
  ctx.lineWidth = 1.2;
  for (const frac of [-0.42, -0.26, -0.1, 0.1, 0.26, 0.42]) {
    const lx = deckX + deckW * frac;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, h);
    ctx.stroke();
  }
  // Twin dark coolant pipes running along the central reactor spine
  ctx.strokeStyle = 'rgba(54, 66, 84, 0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(deckX - 15, 0); ctx.lineTo(deckX - 15, h);
  ctx.moveTo(deckX + 15, 0); ctx.lineTo(deckX + 15, h);
  ctx.stroke();

  // Per-bay architectural details inside the clipped solid deck
  for (const bay of bayData) {
    const { id, y, h0, h1, h2, side } = bay;
    // Heavy horizontal expansion seam + bolted corner brackets
    ctx.strokeStyle = 'rgba(84, 98, 120, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    // Central spine grates & smoldering cracked reactor core glow
    for (let gy = y + 24; gy < y + bayH - 20; gy += 48) {
      ctx.fillStyle = 'rgba(18, 24, 34, 0.85)';
      ctx.fillRect(deckX - 10, gy, 20, 26);
      ctx.strokeStyle = 'rgba(76, 92, 114, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(deckX - 10, gy, 20, 26);
    }
    if (h0 < 0.52) {
      // Cracked leaking reactor conduit glowing dim crimson-orange in the central trench (pre-baked glow sprite!)
      const ry = y + bayH * (0.35 + h1 * 0.3);
      const glow = 0.55 + 0.45 * Math.sin(travel * 0.04 + id * 1.9);
      ctx.save();
      ctx.globalAlpha = visAlpha * 0.36 * glow;
      ctx.drawImage(orangeGlow, deckX - 58, ry - 58, 116, 116);
      ctx.restore();
      ctx.fillStyle = `rgba(255, 168, 92, ${0.42 * glow})`;
      ctx.fillRect(deckX - 7, ry - 14, 14, 28);
    }

    // Recessed armored deck panels + cracked interior observation room windows!
    const roomX = deckX - side * deckW * 0.27;
    const roomY = y + 52 + h2 * 120;
    ctx.fillStyle = '#0c1018';
    ctx.strokeStyle = 'rgba(82, 96, 118, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(roomX - 44, roomY, 88, 54);
    ctx.strokeRect(roomX - 44, roomY, 88, 54);
    // 3 small shuttered/cracked viewport panes (one dimly flickering dead-station green/red!)
    for (let p = 0; p < 3; p++) {
      const px = roomX - 34 + p * 24;
      const lit = (p === 1 && h1 > 0.45) || (p === 2 && h0 < 0.32);
      const flick = lit ? (Math.sin(travel * 0.11 + id * 3 + p) > -0.35 ? 1 : 0.25) : 0;
      ctx.fillStyle = lit
        ? (h2 > 0.5 ? `rgba(104, 212, 186, ${0.16 * flick})` : `rgba(232, 78, 58, ${0.22 * flick})`)
        : '#06080d';
      ctx.fillRect(px, roomY + 12, 18, 28);
      ctx.strokeStyle = 'rgba(74, 88, 108, 0.4)';
      ctx.strokeRect(px, roomY + 12, 18, 28);
    }

    // Occasional crashed derelict starfighter silhouette embedded in the hangar deck (massive sense of scale!)
    if (h2 > 0.64) {
      const wx = deckX + side * deckW * 0.14;
      const wy = y + bayH * 0.74;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate((h0 - 0.5) * 1.4);
      ctx.fillStyle = '#1b222e';
      ctx.strokeStyle = 'rgba(92, 108, 130, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(18, 12);
      ctx.lineTo(6, 16);
      ctx.lineTo(0, 6);
      ctx.lineTo(-15, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Scorch streak behind crashed hull
      ctx.fillStyle = 'rgba(5, 7, 10, 0.6)';
      ctx.fillRect(-7, 12, 14, 28);
      ctx.restore();
    }
  }
  ctx.restore(); // end evenodd breach clip!

  // Draw charred torn-metal rims, bent rebar & hot blast embers around each hull-breach hole!
  for (const bay of bayData) {
    if (!bay.breach) continue;
    const { pts, bx, by } = bay.breach;
    ctx.save();
    // Outer scorched blast ring
    ctx.strokeStyle = 'rgba(6, 8, 12, 0.82)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
    ctx.stroke();
    // Bright torn steel edge
    ctx.strokeStyle = 'rgba(126, 142, 166, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Bent steel girders/pipes protruding into the dark space void
    ctx.strokeStyle = 'rgba(104, 120, 142, 0.52)';
    ctx.lineWidth = 1.8;
    for (let k = 0; k < pts.length; k += 2) {
      const [px, py] = pts[k];
      const dx = (bx - px) * 0.24;
      const dy = (by - py) * 0.24;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx, py + dy);
      ctx.stroke();
    }
    // Faint smoldering blast ember on one jagged corner (pre-baked sprite!)
    if (bay.h1 > 0.35) {
      const [ex, ey] = pts[2];
      ctx.globalAlpha = visAlpha * 0.5;
      ctx.drawImage(orangeGlow, ex - 22, ey - 22, 44, 44);
    }
    ctx.restore();
  }

  // --- LAYER 2 (Mid-Parallax): Broken overhead cross-catwalks & snapped steel I-beams with dangling sparking cables! ---
  const gSpan = 420;
  const scroll2 = travel * 0.42;
  const minG = Math.floor((scroll2 - h - gSpan) / gSpan);
  const maxG = Math.floor((scroll2 + gSpan) / gSpan);
  for (let gid = minG; gid <= maxG; gid++) {
    const gy = scroll2 - gid * gSpan;
    if (gy > h + 90 || gy < -120) continue;
    const gh0 = derelictHash(gid * 53 + 7);
    const gh1 = derelictHash(gid * 71 + 19);
    const leftLen = w * (0.2 + gh0 * 0.2);
    const rightLen = w * (0.2 + gh1 * 0.2);

    ctx.save();
    // Drop shadow cast onto the lower deck
    ctx.fillStyle = 'rgba(2, 3, 6, 0.52)';
    ctx.fillRect(0, gy + 20, leftLen, 22);
    ctx.fillRect(w - rightLen, gy + 26, rightLen, 22);

    // Left snapped catwalk / I-beam girder
    ctx.fillStyle = '#141a24';
    ctx.strokeStyle = 'rgba(104, 120, 144, 0.44)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, gy);
    ctx.lineTo(leftLen, gy + 6);
    ctx.lineTo(leftLen - 16, gy + 18);
    ctx.lineTo(leftLen + 7, gy + 30);
    ctx.lineTo(-6, gy + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right snapped catwalk / I-beam girder
    ctx.beginPath();
    ctx.moveTo(w + 6, gy + 10);
    ctx.lineTo(w - rightLen, gy + 4);
    ctx.lineTo(w - rightLen + 15, gy + 19);
    ctx.lineTo(w - rightLen - 8, gy + 32);
    ctx.lineTo(w + 6, gy + 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Catwalk truss webbing + safety rails
    ctx.strokeStyle = 'rgba(84, 98, 120, 0.34)';
    ctx.lineWidth = 1.1;
    for (let x = 20; x < leftLen - 18; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 3);
      ctx.lineTo(x + 12, gy + 23);
      ctx.stroke();
    }
    for (let x = w - 20; x > w - rightLen + 18; x -= 24) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 10);
      ctx.lineTo(x - 12, gy + 31);
      ctx.stroke();
    }

    // Dangling severed power cable from the snapped end + intermittent crisp electric sparks!
    const onLeft = gid % 2 === 0;
    const tipX = onLeft ? leftLen - 4 : w - rightLen + 4;
    const tipY = onLeft ? gy + 22 : gy + 26;
    const sway = Math.sin(travel * 0.04 + gid * 1.9) * 8;
    ctx.strokeStyle = 'rgba(98, 114, 136, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(tipX + sway * 0.5, tipY + 22, tipX + sway, tipY + 42);
    ctx.stroke();
    const spark = Math.sin(travel * 0.21 + gid * 3.7) * Math.sin(travel * 0.53 + gid);
    if (spark > 0.62) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sx = tipX + sway;
      const sy = tipY + 42;
      ctx.drawImage(cyanGlow, sx - 22, sy - 22, 44, 44);
      ctx.strokeStyle = '#e8fbff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(travel * 0.8 + gid) * 14, sy + Math.sin(travel * 1.1) * 12);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - Math.sin(travel * 1.2 + gid) * 12, sy + 11);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // --- LAYER 3 (Foreground Framing — synced to wall turret speed travel * 0.56!): Colossal shattered LEFT & RIGHT bulkhead walls! ---
  const ribSpan = 220;
  const scroll3 = travel * 0.56;
  const minR = Math.floor((scroll3 - h - ribSpan) / ribSpan);
  const maxR = Math.floor((scroll3 + ribSpan) / ribSpan);
  const deckTags = ['DECK-01', 'BAY-04', 'HULL-07', 'SEC-09', 'ENG-12', 'DOCK-03'];

  for (const side of [-1, 1]) {
    const edgeX = side < 0 ? 0 : w;
    const dir = side < 0 ? 1 : -1;

    // Continuous armored bulkhead wall backing
    ctx.fillStyle = '#090c13';
    ctx.fillRect(side < 0 ? 0 : w - wallW * 0.56, 0, wallW * 0.56, h);
    // Vertical heavy conduit pipes embedded along the bulkhead wall
    ctx.strokeStyle = 'rgba(74, 88, 110, 0.46)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(edgeX + dir * (wallW * 0.24), 0);
    ctx.lineTo(edgeX + dir * (wallW * 0.24), h);
    ctx.moveTo(edgeX + dir * (wallW * 0.42), 0);
    ctx.lineTo(edgeX + dir * (wallW * 0.42), h);
    ctx.stroke();

    for (let rid = minR; rid <= maxR; rid++) {
      const ry = scroll3 - rid * ribSpan;
      if (ry > h + ribSpan || ry + ribSpan < -ribSpan) continue;
      const rh = derelictHash(rid * 83 + (side < 0 ? 5 : 41));
      const torn = rh < 0.34;
      const reach = wallW * (torn ? 0.78 : 1.04);

      // Massive armored structural rib buttress
      ctx.fillStyle = '#151b26';
      ctx.strokeStyle = 'rgba(108, 124, 150, 0.48)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(edgeX, ry + 14);
      ctx.lineTo(edgeX + dir * (reach * 0.85), ry + 24);
      ctx.lineTo(edgeX + dir * reach, ry + 42);
      if (torn) {
        // Jagged explosion bite out of the bulkhead rib!
        ctx.lineTo(edgeX + dir * (reach * 0.56), ry + 72);
        ctx.lineTo(edgeX + dir * (reach * 0.9), ry + 104);
      } else {
        ctx.lineTo(edgeX + dir * reach, ry + 106);
      }
      ctx.lineTo(edgeX + dir * (wallW * 0.56), ry + 132);
      ctx.lineTo(edgeX, ry + 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner recessed armor bay door / escape pod hatch or stencil deck label
      if (!torn) {
        const px = side < 0 ? edgeX + wallW * 0.46 : edgeX - wallW * 0.46 - 28;
        ctx.fillStyle = '#0e131c';
        ctx.strokeStyle = 'rgba(92, 108, 130, 0.4)';
        ctx.lineWidth = 1.1;
        ctx.fillRect(px, ry + 44, 28, 48);
        ctx.strokeRect(px, ry + 44, 28, 48);
        // Faded caution stripes on the rib header
        ctx.fillStyle = 'rgba(218, 146, 52, 0.42)';
        ctx.fillRect(px + 2, ry + 46, 24, 9);
        ctx.fillStyle = '#0c1017';
        ctx.fillRect(px + 7, ry + 46, 5, 9);
        ctx.fillRect(px + 17, ry + 46, 5, 9);
        // Subtle hull stencil text on wide screens
        if (wallW >= 82) {
          ctx.fillStyle = 'rgba(164, 180, 202, 0.36)';
          ctx.font = '700 8px ui-monospace, monospace';
          ctx.textAlign = side < 0 ? 'left' : 'right';
          ctx.fillText(deckTags[Math.abs(rid) % deckTags.length], edgeX + dir * 10, ry + 124);
        }
      } else {
        // Venting gray smoke puff drifting out of the torn bulkhead breach
        const smPhase = (travel * 0.012 + rid * 0.37) % 1;
        ctx.fillStyle = `rgba(110, 122, 140, ${(1 - smPhase) * 0.16})`;
        ctx.beginPath();
        ctx.arc(edgeX + dir * (reach * 0.72 + smPhase * 28), ry + 76 - smPhase * 18, 10 + smPhase * 18, 0, TAU);
        ctx.fill();
      }

      // Rotating crimson-amber emergency beacon casting sweeping warning cone onto the bulkhead!
      if ((Math.abs(rid) + (side < 0 ? 0 : 1)) % 2 === 0) {
        const bx = edgeX + dir * (reach * 0.86);
        const by = ry + 76;
        const rot = travel * 0.035 + rid * 1.9;
        const blink = 0.3 + 0.7 * Math.max(0, Math.sin(rot));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Sweeping emergency spotlight cone
        ctx.translate(bx, by);
        ctx.rotate(side < 0 ? Math.sin(rot) * 0.65 : Math.PI + Math.sin(rot) * 0.65);
        const cone = ctx.createLinearGradient(0, 0, 105, 0);
        cone.addColorStop(0, `rgba(255, 76, 48, ${0.28 * blink})`);
        cone.addColorStop(1, 'rgba(255, 52, 36, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(105, -28);
        ctx.lineTo(105, 28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rGlow = 38 * (0.75 + blink * 0.35);
        ctx.globalAlpha = visAlpha * 0.78 * blink;
        ctx.drawImage(redGlow, bx - rGlow, by - rGlow, rGlow * 2, rGlow * 2);
        ctx.globalAlpha = visAlpha;
        ctx.fillStyle = `rgba(255, 214, 178, ${0.55 + 0.45 * blink})`;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Heavy moody side-shadow vignette (cached gradients — zero per-frame allocation!)
  ctx.fillStyle = derelictLvGrad;
  ctx.fillRect(0, 0, wallW * 1.85, h);
  ctx.fillStyle = derelictRvGrad;
  ctx.fillRect(w - wallW * 1.85, 0, wallW * 1.85, h);

  ctx.restore();
}

let pyreGradW = 0;
let pyreDeckGrad = null;
let pyreLvGrad = null;
let pyreRvGrad = null;

// SECTOR 04 // PYRE HULK — Completely distinct second broken spaceship interior:
// A split-open molten-bronze reactor dreadnought mid-meltdown (giant broken cooling turbines, glowing magma cracks, angled trusses, furnace bulkheads — 100% world-space locked, ZERO teleporting!)
export function drawPyreHulk(ctx, w, h, travel, pan, warpFactor = 0) {
  if (warpFactor >= 0.96) return;
  const visAlpha = Math.max(0, 1 - warpFactor * 1.15);
  ctx.save();
  ctx.globalAlpha = visAlpha;

  const wallW = Math.min(126, Math.max(46, w * 0.104));
  if (pyreGradW !== (w | 0) || !pyreDeckGrad) {
    pyreGradW = w | 0;
    const dg = ctx.createLinearGradient(0, 0, w, 0);
    dg.addColorStop(0, '#0c0605');
    dg.addColorStop(0.2, '#1a0d0a');
    dg.addColorStop(0.5, '#24120d');
    dg.addColorStop(0.8, '#1a0d0a');
    dg.addColorStop(1, '#0c0605');
    pyreDeckGrad = dg;
    const lv = ctx.createLinearGradient(0, 0, wallW * 1.9, 0);
    lv.addColorStop(0, 'rgba(6, 2, 2, 0.78)');
    lv.addColorStop(1, 'rgba(6, 2, 2, 0)');
    pyreLvGrad = lv;
    const rv = ctx.createLinearGradient(w, 0, w - wallW * 1.9, 0);
    rv.addColorStop(0, 'rgba(6, 2, 2, 0.78)');
    rv.addColorStop(1, 'rgba(6, 2, 2, 0)');
    pyreRvGrad = rv;
  }
  const magmaGlow = getGlowSprite('magma', 'rgba(255, 178, 72, 0.95)', 'rgba(235, 76, 30, 0.42)', 'rgba(180, 30, 14, 0)');
  const furnaceGlow = getGlowSprite('furnace', 'rgba(255, 212, 118, 0.92)', 'rgba(255, 110, 42, 0.36)', 'rgba(200, 46, 20, 0)');

  // --- LAYER 1: Scorched molten reactor deck with giant spinning/jammed turbines & evenodd molten-rimmed space tears! ---
  const bayH = 380;
  const scroll1 = travel * 0.27;
  const deckX = w * 0.5 - pan * 14;
  const deckW = Math.min(w * 0.94, 1140);
  const minBay = Math.floor((scroll1 - h - bayH) / bayH);
  const maxBay = Math.floor((scroll1 + bayH) / bayH);

  const bays = [];
  for (let id = minBay; id <= maxBay; id++) {
    const y = scroll1 - id * bayH;
    if (y > h + bayH || y + bayH < -bayH) continue;
    const h0 = derelictHash(id * 23 + 9);
    const h1 = derelictHash(id * 41 + 17);
    const h2 = derelictHash(id * 67 + 31);
    const side = h1 < 0.5 ? -1 : 1;
    let breach = null;
    if (h0 > 0.32) {
      const bx = deckX + side * deckW * (0.2 + h2 * 0.1);
      const by = y + bayH * (0.28 + h0 * 0.32);
      const rx = deckW * (0.1 + h1 * 0.06);
      const ry = bayH * (0.16 + h2 * 0.1);
      const pts = [];
      const verts = 8;
      for (let k = 0; k < verts; k++) {
        const a = (k / verts) * TAU;
        const jag = 0.74 + derelictHash(id * 103 + k * 17) * 0.42;
        pts.push([bx + Math.cos(a) * rx * jag, by + Math.sin(a) * ry * jag]);
      }
      breach = { bx, by, pts };
    }
    bays.push({ id, y, h0, h1, h2, side, breach });
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  for (const bay of bays) {
    if (!bay.breach) continue;
    const pts = bay.breach.pts;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
  }
  ctx.clip('evenodd');

  ctx.fillStyle = pyreDeckGrad;
  ctx.fillRect(0, 0, w, h);
  drawDeck(ctx, deckX, scroll1, w, h, bayH, true);

  // Twin glowing molten plasma conduits flanking the reactor shaft!
  for (const fx of [-0.31, 0.31]) {
    const cx = deckX + deckW * fx;
    ctx.fillStyle = '#0d0605';
    ctx.fillRect(cx - 12, 0, 24, h);
    ctx.strokeStyle = 'rgba(255, 126, 48, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();
  }

  for (const bay of bays) {
    const { id, y, h0, h1, h2, side } = bay;
    // Heavy octagonal reactor chamber bay divider
    ctx.strokeStyle = 'rgba(136, 78, 52, 0.28)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();

    // GIANT REACTOR COOLING TURBINE recessed in the center/off-center shaft (some slowly spinning, some jammed & cracked!)
    const tx = deckX - side * deckW * 0.06;
    const ty = y + bayH * 0.5;
    const tr = Math.min(112, deckW * 0.14);
    const jammed = h2 < 0.38;
    const spin = jammed ? h0 * TAU : travel * 0.0085 * (id % 2 === 0 ? 1 : -1) + h0 * TAU;

    // Deep dark turbine pit + molten underglow
    ctx.fillStyle = '#070303';
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = visAlpha * (0.78 + 0.14 * Math.sin(travel * 0.04 + id));
    ctx.drawImage(magmaGlow, tx - tr * 1.1, ty - tr * 1.1, tr * 2.2, tr * 2.2);
    ctx.restore();

    // 6 heavy turbine fan blades (one blade snapped off on jammed turbines!)
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(spin);
    for (let b = 0; b < 6; b++) {
      ctx.rotate(TAU / 6);
      if (jammed && b === 2) continue;
      ctx.fillStyle = '#261410';
      ctx.strokeStyle = 'rgba(168, 98, 62, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, -10);
      ctx.quadraticCurveTo(tr * 0.7, -tr * 0.45, tr - 10, -tr * 0.3);
      ctx.lineTo(tr - 4, -2);
      ctx.lineTo(12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#ff8e4380';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, tr - 5, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // Central turbine hub cap
    ctx.fillStyle = '#180c09';
    ctx.strokeStyle = 'rgba(255, 148, 68, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Turbine outer bolted casing ring
    ctx.strokeStyle = 'rgba(148, 86, 56, 0.46)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, TAU);
    ctx.stroke();

    // Glowing molten magma cracks branching across the scorched steel floor!
    const fx = deckX + side * deckW * 0.24;
    const fy = y + bayH * (0.7 + h1 * 0.18);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 120, 42, 0.48)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(fx - 46, fy - 18);
    ctx.lineTo(fx - 12, fy + 4);
    ctx.lineTo(fx + 38, fy - 8);
    ctx.moveTo(fx - 12, fy + 4);
    ctx.lineTo(fx + 10, fy + 34);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 224, 138, 0.65)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore(); // end evenodd breach clip

  // Molten glowing-orange torn rims around each space hull breach!
  for (const bay of bays) {
    if (!bay.breach) continue;
    const { pts, bx, by } = bay.breach;
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 4, 3, 0.86)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 136, 56, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Glowing molten metal corners
    for (let k = 0; k < pts.length; k += 3) {
      const [px, py] = pts[k];
      ctx.globalAlpha = visAlpha * 0.56;
      ctx.drawImage(magmaGlow, px - 24, py - 24, 48, 48);
      ctx.globalAlpha = visAlpha;
      ctx.strokeStyle = 'rgba(182, 108, 68, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + (bx - px) * 0.24, py + (by - py) * 0.24);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- LAYER 2 (Mid-Parallax): ANGLED snapped furnace trusses & ruptured plasma pipes (±14° tilt — visually distinct from Titan Wreck!) ---
  const gSpan = 440;
  const scroll2 = travel * 0.43;
  const minG = Math.floor((scroll2 - h - gSpan) / gSpan);
  const maxG = Math.floor((scroll2 + gSpan) / gSpan);
  for (let gid = minG; gid <= maxG; gid++) {
    const gy = scroll2 - gid * gSpan;
    if (gy > h + 110 || gy < -130) continue;
    const gh0 = derelictHash(gid * 59 + 11);
    const gh1 = derelictHash(gid * 79 + 23);
    const leftLen = w * (0.18 + gh0 * 0.2);
    const rightLen = w * (0.18 + gh1 * 0.2);
    const slope = gid % 2 === 0 ? 34 : -28;

    ctx.save();
    ctx.fillStyle = '#24130f';
    ctx.strokeStyle = 'rgba(186, 106, 62, 0.46)';
    ctx.lineWidth = 1.8;
    // Left angled snapped truss
    ctx.beginPath();
    ctx.moveTo(-8, gy);
    ctx.lineTo(leftLen, gy + slope);
    ctx.lineTo(leftLen - 16, gy + slope + 16);
    ctx.lineTo(leftLen + 6, gy + slope + 28);
    ctx.lineTo(-8, gy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right angled snapped truss
    ctx.beginPath();
    ctx.moveTo(w + 8, gy + 24);
    ctx.lineTo(w - rightLen, gy + 24 - slope);
    ctx.lineTo(w - rightLen + 14, gy + 40 - slope);
    ctx.lineTo(w - rightLen - 8, gy + 52 - slope);
    ctx.lineTo(w + 8, gy + 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Molten plasma flare venting from the ruptured beam tip!
    const fx = gid % 2 === 0 ? leftLen - 4 : w - rightLen + 4;
    const fy = gid % 2 === 0 ? gy + slope + 18 : gy + 40 - slope;
    const fl = 0.55 + 0.45 * Math.sin(travel * 0.13 + gid * 2.3);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = visAlpha * 0.65 * fl;
    ctx.drawImage(furnaceGlow, fx - 26, fy - 26, 52, 52);
    ctx.restore();
  }

  // --- LAYER 3 (Foreground Framing — synced to travel * 0.56!): Massive bronze-iron furnace bulkhead walls with glowing grates! ---
  const ribSpan = 230;
  const scroll3 = travel * 0.56;
  const minR = Math.floor((scroll3 - h - ribSpan) / ribSpan);
  const maxR = Math.floor((scroll3 + ribSpan) / ribSpan);
  const coreTags = ['CORE-A', 'PYRE-3', 'FURN-8', 'MELT-2', 'VENT-5', 'SLAG-9'];

  for (const side of [-1, 1]) {
    const edgeX = side < 0 ? 0 : w;
    const dir = side < 0 ? 1 : -1;
    ctx.fillStyle = '#120806';
    ctx.fillRect(side < 0 ? 0 : w - wallW * 0.58, 0, wallW * 0.58, h);

    // Heavy glowing copper-orange thermal pipe along bulkhead spine
    ctx.strokeStyle = 'rgba(218, 108, 48, 0.36)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(edgeX + dir * (wallW * 0.3), 0);
    ctx.lineTo(edgeX + dir * (wallW * 0.3), h);
    ctx.stroke();

    for (let rid = minR; rid <= maxR; rid++) {
      const ry = scroll3 - rid * ribSpan;
      if (ry > h + ribSpan || ry + ribSpan < -ribSpan) continue;
      const rh = derelictHash(rid * 89 + (side < 0 ? 7 : 37));
      const cracked = rh < 0.35;
      const reach = wallW * (cracked ? 0.8 : 1.06);

      // Slanted industrial boiler-hull buttress
      ctx.fillStyle = '#24120e';
      ctx.strokeStyle = 'rgba(182, 104, 62, 0.5)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(edgeX, ry + 10);
      ctx.lineTo(edgeX + dir * reach, ry + 34);
      if (cracked) {
        ctx.lineTo(edgeX + dir * (reach * 0.58), ry + 78);
        ctx.lineTo(edgeX + dir * (reach * 0.92), ry + 114);
      } else {
        ctx.lineTo(edgeX + dir * reach, ry + 118);
      }
      ctx.lineTo(edgeX + dir * (wallW * 0.58), ry + 148);
      ctx.lineTo(edgeX, ry + 158);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing open furnace vent grate recessed inside each intact boiler rib!
      if (!cracked) {
        const gx = side < 0 ? edgeX + wallW * 0.44 : edgeX - wallW * 0.44 - 30;
        const pulse = 0.55 + 0.45 * Math.sin(travel * 0.065 + rid * 2.1 + side);
        ctx.fillStyle = `rgba(255, 134, 48, ${0.32 * pulse})`;
        ctx.fillRect(gx, ry + 50, 30, 50);
        ctx.strokeStyle = '#120806';
        ctx.lineWidth = 2.4;
        for (let sl = 0; sl < 5; sl++) {
          ctx.beginPath();
          ctx.moveTo(gx, ry + 58 + sl * 9);
          ctx.lineTo(gx + 30, ry + 58 + sl * 9);
          ctx.stroke();
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = visAlpha * 0.55 * pulse;
        ctx.drawImage(furnaceGlow, gx + 15 - 38, ry + 75 - 38, 76, 76);
        ctx.restore();
        if (wallW >= 84) {
          ctx.fillStyle = 'rgba(255, 188, 118, 0.4)';
          ctx.font = '700 8px ui-monospace, monospace';
          ctx.textAlign = side < 0 ? 'left' : 'right';
          ctx.fillText(coreTags[Math.abs(rid) % coreTags.length], edgeX + dir * 10, ry + 136);
        }
      } else {
        // Rising smoke & molten embers out of cracked reactor wall
        const sm = (travel * 0.015 + rid * 0.41) % 1;
        ctx.fillStyle = `rgba(116, 78, 66, ${(1 - sm) * 0.2})`;
        ctx.beginPath();
        ctx.arc(edgeX + dir * (reach * 0.72 + sm * 26), ry + 84 - sm * 22, 11 + sm * 18, 0, TAU);
        ctx.fill();
      }
    }
  }

  // Rising glowing furnace embers drifting upward across the meltdown hull!
  ctx.fillStyle = 'rgba(255, 186, 96, 0.46)';
  for (let i = 0; i < 20; i++) {
    const ex = (((i * 0.179 + Math.sin(travel * 0.012 + i) * 0.05) % 1) + 1) % 1 * w;
    const ey = ((h - ((travel * (0.42 + (i % 4) * 0.11) + i * 79) % h)) + h) % h;
    ctx.fillRect(ex, ey, 2.5, 2.5);
  }

  ctx.fillStyle = pyreLvGrad;
  ctx.fillRect(0, 0, wallW * 1.9, h);
  ctx.fillStyle = pyreRvGrad;
  ctx.fillRect(w - wallW * 1.9, 0, wallW * 1.9, h);
  ctx.restore();
}
