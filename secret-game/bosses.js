// Full procedural multi-chassis flagship generator:
// 12 dramatically distinct aerospace flagship archetypes, shuffled randomly every run,
// paired with 12 enamel palettes, 9 mechanical subsystems, movement, volleys, and escalating specials.
import { createEnemy } from './encounters.js';
import { renderBoss } from './boss-art.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const BOSS_PALETTES = [
  { highlight: '#e69076', armor: '#c86652', secondary: '#7a3946', trim: '#292236', light: '#ffd494', bullet: '#ff8a5c' },
  { highlight: '#9ab7cf', armor: '#6d8ca8', secondary: '#3d5674', trim: '#1f2b3f', light: '#99f5ea', bullet: '#7ee6ff' },
  { highlight: '#cfa0c5', armor: '#b37aa8', secondary: '#673d6c', trim: '#2d203e', light: '#ffd4be', bullet: '#e0b3ff' },
  { highlight: '#e3b86d', armor: '#cc984d', secondary: '#7d5328', trim: '#34251d', light: '#fff0ad', bullet: '#ffca6b' },
  { highlight: '#85c4a9', armor: '#5e9e84', secondary: '#315e55', trim: '#1a3133', light: '#b5ffdf', bullet: '#7ef2c2' },
  { highlight: '#e68499', armor: '#cf5a74', secondary: '#7d2c46', trim: '#341a2a', light: '#ffd0da', bullet: '#ff7fa3' },
  { highlight: '#aca2e6', armor: '#8478cc', secondary: '#483f8a', trim: '#211e42', light: '#d6d4ff', bullet: '#b0abff' },
  { highlight: '#e8a172', armor: '#d47e4c', secondary: '#804131', trim: '#322020', light: '#ffe7a6', bullet: '#ffa863' },
  { highlight: '#ebdca0', armor: '#d9c27a', secondary: '#856634', trim: '#28211b', light: '#fff8d4', bullet: '#ffe18c' },
  { highlight: '#76c4c0', armor: '#4c9e9b', secondary: '#21525e', trim: '#132432', light: '#9effef', bullet: '#6ef5e8' },
  { highlight: '#d8dee8', armor: '#99a8bd', secondary: '#4d5e78', trim: '#1d2536', light: '#ffbe78', bullet: '#ff9668' },
  { highlight: '#e06c64', armor: '#b83f46', secondary: '#662030', trim: '#241320', light: '#9bf3f7', bullet: '#ff6e7a' },
];

// 12 genuinely distinct flagship chassis archetypes — concise 2-word classes (3 words max with callsign!)
const CHASSIS_TYPES = [
  {
    id: 'catamaran',
    label: 'TWIN DREADNOUGHT',
    defaultRole: 'turret',
    phases: 3,
    signature: 'beam',
    r: 42,
  },
  {
    id: 'citadel',
    label: 'RING CITADEL',
    defaultRole: 'prism',
    phases: 3,
    signature: 'ringburst',
    r: 40,
  },
  {
    id: 'monolith',
    label: 'PRISM MONOLITH',
    defaultRole: 'lance',
    phases: 2,
    signature: 'blink',
    r: 38,
  },
  {
    id: 'carrier',
    label: 'SIEGE CARRIER',
    defaultRole: 'bay',
    phases: 3,
    signature: 'escortWave',
    r: 44,
  },
  {
    id: 'scythe',
    label: 'BLADE HUNTER',
    defaultRole: 'lance',
    phases: 2,
    signature: 'dive',
    r: 37,
  },
  {
    id: 'leviathan',
    label: 'VOID LEVIATHAN',
    defaultRole: 'tesla',
    phases: 3,
    signature: 'waveCurtain',
    r: 41,
  },
  {
    id: 'hive',
    label: 'SWARM MOTHER',
    defaultRole: 'prism',
    phases: 3,
    signature: 'swarmSurge',
    r: 39,
  },
  {
    id: 'eclipse',
    label: 'SOLAR ECLIPSE',
    defaultRole: 'pylon',
    phases: 2,
    signature: 'gravity',
    r: 40,
  },
  {
    id: 'seraph',
    label: 'HALO CRUISER',
    defaultRole: 'repair',
    phases: 4,
    signature: 'crossBeam',
    r: 43,
  },
  {
    id: 'kraken',
    label: 'ABYSSAL TITAN',
    defaultRole: 'mortar',
    phases: 4,
    signature: 'clusterRain',
    r: 44,
  },
  {
    id: 'bastion',
    label: 'AEGIS FORTRESS',
    defaultRole: 'flak',
    phases: 3,
    signature: 'fortressWall',
    r: 44,
  },
  {
    id: 'valkyrie',
    label: 'TEMPEST ACE',
    defaultRole: 'lance',
    phases: 3,
    signature: 'razorCross',
    r: 40,
  },
];

const CALLSIGNS = [
  'SCYTHE', 'BASTION', 'VESPER', 'VALKYRIE', 'HYPERION', 'CERBERUS',
  'OBSIDIAN', 'SOLSTICE', 'TEMPEST', 'NEMEAN', 'DRACO', 'AEON',
  'KRAKEN', 'SOVEREIGN', 'PHANTOM', 'GOLIATH', 'HYDRA', 'ORION',
  'TITAN', 'MANTIS', 'REVENANT', 'ZENITH',
];

function makeRng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s >>> 0) / 4294967296;
  };
}

// Deterministic per-run shuffle so every run gets a completely different boss order with zero immediate repeats
function pickShuffledIndex(rank, runSeed, length) {
  const cycle = Math.floor((rank - 1) / length);
  const pos = (rank - 1) % length;
  const order = Array.from({ length }, (_, i) => i);
  const rng = makeRng(runSeed * 7919 + cycle * 104729 + 13);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order[pos];
}

function buildPartsForChassis(chassis, rank, rng) {
  const partHp = Math.round(24 + rank * 12);
  const parts = [];
  const role = chassis.defaultRole;

  if (chassis.id === 'seraph') {
    // 4 angelic wing emitters: 2 outer shield pylons + 2 inner nano-repair nodes!
    for (const side of [-1, 1]) {
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-WING-PYLON`,
        role: 'pylon',
        side,
        ox: side * 52,
        oy: 4,
        x: 0,
        y: 0,
        r: 14,
        hp: partHp + 2,
        maxHp: partHp + 2,
        flash: 0,
        dead: false,
      });
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-REPAIR`,
        role: 'repair',
        side,
        ox: side * 28,
        oy: 26,
        x: 0,
        y: 0,
        r: 13,
        hp: Math.round(partHp * 0.85),
        maxHp: Math.round(partHp * 0.85),
        flash: 0,
        dead: false,
      });
    }
    return parts;
  }

  if (chassis.id === 'kraken') {
    // 4 articulated swaying tentacle-arm pods (2 outer Cluster Mortars + 2 inner Rail-Lance tips!)
    const arms = [
      { side: -1, armIndex: 0, baseOx: -38, baseOy: 18, len: 28, role: 'mortar' },
      { side: 1, armIndex: 1, baseOx: 38, baseOy: 18, len: 28, role: 'mortar' },
      { side: -1, armIndex: 2, baseOx: -20, baseOy: 26, len: 26, role: 'lance' },
      { side: 1, armIndex: 3, baseOx: 20, baseOy: 26, len: 26, role: 'lance' },
    ];
    arms.forEach((a, i) => {
      parts.push({
        id: `ARM-${i + 1}`,
        role: a.role,
        side: a.side,
        tentacle: true,
        armIndex: a.armIndex,
        baseOx: a.baseOx,
        baseOy: a.baseOy,
        armLen: a.len,
        ox: a.baseOx,
        oy: a.baseOy + a.len,
        x: 0,
        y: 0,
        r: 14,
        hp: Math.round(partHp * 0.92),
        maxHp: Math.round(partHp * 0.92),
        aimLock: 0,
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
    });
    return parts;
  }

  if (chassis.id === 'citadel' || chassis.id === 'hive') {
    const count = Math.min(6, 4 + Math.floor(rank / 3));
    const orbitR = chassis.id === 'citadel' ? 58 : 52;
    for (let i = 0; i < count; i++) {
      parts.push({
        id: `NODE-${i + 1}`,
        role: chassis.id === 'hive' && i % 2 === 0 ? 'bay' : 'prism',
        orbitIndex: i,
        orbitCount: count,
        orbitRadius: orbitR,
        orbiting: true,
        x: 0,
        y: 0,
        r: 13,
        hp: Math.round(partHp * 0.8),
        maxHp: Math.round(partHp * 0.8),
        flash: 0,
        dead: false,
      });
    }
    return parts;
  }

  if (chassis.id === 'monolith') {
    // 3 triangular corner emitters: 2 outer wing rail-lances + 1 apex cluster mortar (all cleanly targetable!)
    const offsets = [
      [0, 36, 'mortar'],
      [-44, 4, 'lance'],
      [44, 4, 'lance'],
    ];
    offsets.forEach(([ox, oy, pRole], i) => {
      parts.push({
        id: `EMITTER-${i + 1}`,
        role: pRole,
        side: ox < 0 ? -1 : ox > 0 ? 1 : 0,
        ox,
        oy,
        x: 0,
        y: 0,
        r: 14,
        hp: Math.round(partHp * 0.85),
        maxHp: Math.round(partHp * 0.85),
        aimLock: 0,
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
    });
    return parts;
  }

  if (chassis.id === 'bastion') {
    // 2 outer rotary flak batteries + 2 inner forward Tesla arc-coil spires (100% forward-hittable!)
    for (const side of [-1, 1]) {
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-FLAK`,
        role: 'flak',
        side,
        ox: side * 50,
        oy: 12,
        x: 0,
        y: 0,
        r: 15,
        hp: partHp + 3,
        maxHp: partHp + 3,
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-TESLA`,
        role: 'tesla',
        side,
        ox: side * 26,
        oy: 28,
        x: 0,
        y: 0,
        r: 14,
        hp: Math.round(partHp * 0.85),
        maxHp: Math.round(partHp * 0.85),
        flash: 0,
        dead: false,
      });
    }
    return parts;
  }

  if (chassis.id === 'valkyrie') {
    // 2 outer wing Rail-Lances + 2 inner forward Rotary Flak Gatlings (100% forward-hittable!)
    for (const side of [-1, 1]) {
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-LANCE`,
        role: 'lance',
        side,
        ox: side * 48,
        oy: 14,
        x: 0,
        y: 0,
        r: 15,
        hp: partHp + 1,
        maxHp: partHp + 1,
        aimLock: 0,
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-FLAK`,
        role: 'flak',
        side,
        ox: side * 24,
        oy: 24,
        x: 0,
        y: 0,
        r: 13,
        hp: Math.round(partHp * 0.82),
        maxHp: Math.round(partHp * 0.82),
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
    }
    return parts;
  }

  if (chassis.id === 'catamaran' || chassis.id === 'carrier') {
    // Twin heavy outer hulls + forward-mounted inner mortar/repair pods (all cleanly breakable from below!)
    for (const side of [-1, 1]) {
      parts.push({
        id: `${side < 0 ? 'L' : 'R'}-POD`,
        role,
        side,
        ox: side * 48,
        oy: chassis.id === 'catamaran' ? 20 : 12,
        x: 0,
        y: 0,
        r: 16,
        hp: partHp + 3,
        maxHp: partHp + 3,
        aimAngle: 0,
        flash: 0,
        dead: false,
      });
    }
    if (rank >= 2 || chassis.id === 'catamaran') {
      for (const side of [-1, 1]) {
        parts.push({
          id: `${side < 0 ? 'L' : 'R'}-WING`,
          role: chassis.id === 'carrier' ? 'repair' : 'mortar',
          side,
          ox: side * 24,
          oy: chassis.id === 'carrier' ? 24 : 26,
          x: 0,
          y: 0,
          r: 13,
          hp: Math.round(partHp * 0.72),
          maxHp: Math.round(partHp * 0.72),
          flash: 0,
          dead: false,
        });
      }
    }
    return parts;
  }

  // Scythe / Leviathan / Eclipse: symmetric wing mounts + orbiting/repair escorts
  for (const side of [-1, 1]) {
    parts.push({
      id: `${side < 0 ? 'L' : 'R'}-MOUNT`,
      role,
      side,
      ox: side * (chassis.id === 'eclipse' ? 46 : 39),
      oy: chassis.id === 'leviathan' ? 14 : 5,
      x: 0,
      y: 0,
      r: 15,
      hp: partHp + (role === 'pylon' ? 4 : 0),
      maxHp: partHp + (role === 'pylon' ? 4 : 0),
      aimLock: 0,
      aimAngle: 0,
      flash: 0,
      dead: false,
    });
  }
  if (rank >= 2 || chassis.id === 'eclipse') {
    const orbitCount = rank >= 5 ? 3 : 2;
    for (let i = 0; i < orbitCount; i++) {
      parts.push({
        id: `ORB-${i + 1}`,
        role: chassis.id === 'leviathan' && i === 0 ? 'repair' : 'prism',
        orbitIndex: i,
        orbitCount,
        orbitRadius: 62,
        orbiting: true,
        x: 0,
        y: 0,
        r: 12,
        hp: Math.round(partHp * 0.7),
        maxHp: Math.round(partHp * 0.7),
        flash: 0,
        dead: false,
      });
    }
  }
  return parts;
}

export function createBoss(rank, w, runSeed = 1, overclock = false) {
  const rng = makeRng(rank * 1301 + runSeed * 53 + 7);
  // 100% procedural order from Rank 1 onward!
  const chassisIdx = pickShuffledIndex(rank, runSeed, CHASSIS_TYPES.length);
  const chassis = CHASSIS_TYPES[chassisIdx];
  const palIdx = pickShuffledIndex(rank, runSeed + 17, BOSS_PALETTES.length);
  const nameIdx = pickShuffledIndex(rank, runSeed + 41, CALLSIGNS.length);

  const moveStyles = ['figure8', 'stalker', 'pendulum', 'weave', 'orbit'];
  const volleyStyles = ['aimed', 'fan', 'spiral', 'helix', 'cross', 'burst', 'wave'];
  const specialPool = ['dive', 'minefield', 'beam', 'ringburst', 'barrage', 'clusterRain', 'waveCurtain'];

  const moveStyle = {
    catamaran: 'pendulum',
    citadel: 'center',
    monolith: 'weave',
    carrier: 'pendulum',
    scythe: 'stalker',
    leviathan: 'figure8',
    hive: 'orbit',
    eclipse: 'center',
    seraph: 'figure8',
    kraken: 'weave',
    bastion: 'pendulum',
    valkyrie: 'stalker',
  }[chassis.id] || moveStyles[Math.floor(rng() * moveStyles.length)];
  const volleyStyle = chassis.id;
  // Every boss owns a full 3-move special arsenal (primary, secondary, and enrage)!
  const primarySpecial = chassis.id === 'carrier' ? 'carpetBomb' : chassis.signature;
  const secondarySpecial = {
    catamaran: 'orbitalSlicer',
    citadel: 'novaRingLaser',
    monolith: 'mirrorWall',
    carrier: 'meteorStorm',
    scythe: 'plasmaSawBoomerang',
    leviathan: 'chainLightningWeb',
    hive: 'missileSalvo',
    eclipse: 'blackHoleVortex',
    seraph: 'novaRingLaser',
    kraken: 'meteorStorm',
    bastion: 'teslaStorm',
    valkyrie: 'plasmaSawBoomerang',
  }[chassis.id] || specialPool[0];
  const enrageSpecial = {
    catamaran: 'barrage',
    citadel: 'mirrorWall',
    monolith: 'mirage',
    carrier: 'missileSalvo',
    scythe: 'razorCross',
    leviathan: 'blackHoleVortex',
    hive: 'honeycomb',
    eclipse: 'coronaBeam',
    seraph: 'orbitalSlicer',
    kraken: 'chainLightningWeb',
    bastion: 'orbitalSlicer',
    valkyrie: 'missileSalvo',
  }[chassis.id] || 'orbitalSlicer';

  const palette = BOSS_PALETTES[palIdx];
  const maxPhases = chassis.phases;
  // Tougher, more substantial boss durability so players experience all phases & signature moves!
  const phaseHpFactor = maxPhases === 2 ? 1.0 : maxPhases === 4 ? 1.24 : 1.08;
  const maxHp = Math.round(3.55 * (48 + rank * 25) * phaseHpFactor * (overclock ? 1.22 : 1));
  const scale = 1 + Math.min(0.24, (rank - 1) * 0.04);

  const boss = {
    kind: 'boss',
    overclock,
    rank,
    seed: rank * 1301 + runSeed * 53,
    chassis: chassis.id,
    palette,
    moveStyle,
    volleyStyle,
    primarySpecial,
    secondarySpecial,
    enrageSpecial,
    name: CALLSIGNS[nameIdx],
    designation: chassis.label,
    scale,
    r: Math.round(chassis.r * scale),
    x: w / 2,
    y: -96,
    hp: maxHp,
    maxHp,
    points: 520 + rank * 280 + (maxPhases === 4 ? 180 : 0),
    phase: 1,
    maxPhases,
    isFinalPhase: false,
    entering: 1.5,
    dying: 0,
    deathTick: 0,
    parts: buildPartsForChassis(chassis, rank, rng),
    launchIn: chassis.id === 'carrier' ? 2.1 : 3.2,
    sortie: 0,
    courseTime: 0,
    exposedFor: 0,
    dive: null,
    diveChain: 0,
    diveWakeTick: 0,
    blink: null,
    blinkChain: 0,
    gravityActive: 0,
    gravityWarn: 0,
    beamWarn: 0,
    beamActive: 0,
    beamAngle: 0,
    beamSweep: 0,
    twinBeam: false,
    crossBeam: false,
    coronaBeam: false,
    beamReverseAt: 0,
    mirages: [],
    carpetLanes: null,
    razorCross: null,
    teslaWarn: null,
    slicerGrid: null,
    vortex: null,
    meteorTargets: [],
    meteorBursts: [],
    mirrorWalls: null,
    teslaNodes: [],
    pulseRings: [],
    phaseShock: 0,
    activeBeams: [],
    megaShake: 0,
    overheated: 0,
    ringQueue: 0,
    ringTimer: 0,
    age: 0,
    fireIn: 1.25,
    volley: 0,
    specialCount: 0,
    aim: 0,
    flash: 0,
  };
  syncBossParts(boss);
  return boss;
}

export function getBossPhaseTitle(b) {
  if (!b) return 'ARMOR BAR BROKEN';
  const map = {
    catamaran: b.isFinalPhase ? 'REACTOR MELTDOWN' : 'TWIN SCISSOR BEAMS',
    scythe: 'TRIPLE BLADE FRENZY',
    citadel: b.isFinalPhase ? 'CENTRIFUGE VORTEX' : 'ROTATING LASER CAGE',
    monolith: 'MIRAGE SPLIT',
    carrier: b.isFinalPhase ? 'CARPET BOMBING' : 'LASER GATE DEPLOY',
    eclipse: 'SOLAR CORONA BEAMS',
    kraken: b.isFinalPhase ? 'ABYSSAL FRENZY' : b.phase === 3 ? 'CLUSTER DELUGE' : 'TENTACLE LASH',
    seraph: b.isFinalPhase ? 'REVERSING HALO' : b.phase === 3 ? 'SERAPHIC FEATHERSTORM' : 'X-HALO CATHEDRAL',
    leviathan: b.isFinalPhase ? 'ABYSSAL SURGE' : 'TIDAL SLALOM',
    hive: b.isFinalPhase ? 'BROOD OVERLOAD' : 'HONEYCOMB BARRAGE',
    bastion: b.isFinalPhase ? 'OVERLOAD TESLA GRID' : 'FORTRESS WALL',
    valkyrie: b.isFinalPhase ? 'AFTERBURNER OVERDRIVE' : 'RAZOR CROSSFIRE',
  };
  return map[b.chassis] || (b.isFinalPhase ? 'FINAL BAR — ENRAGED!' : 'ARMOR BAR BROKEN');
}

export function syncBossParts(b) {
  for (const p of b.parts) {
    if (p.dead) continue;
    if (p.orbiting || p.role === 'prism') {
      const dir = b.chassis === 'hive' ? -1 : 1;
      const speedMult = b.isFinalPhase ? 1.48 : 1 + (b.phase - 1) * 0.22;
      const a = dir * b.age * (0.95 * speedMult + b.rank * 0.05) + (p.orbitIndex * TAU) / p.orbitCount;
      p.x = b.x + Math.cos(a) * p.orbitRadius * b.scale;
      p.y = b.y + Math.sin(a) * (p.orbitRadius * (b.chassis === 'citadel' ? 0.85 : 0.72)) * b.scale;
    } else if (p.tentacle) {
      // Articulated swaying Kraken tentacle arms!
      const sway = Math.sin(b.age * (2.2 + (b.isFinalPhase ? 1.1 : 0)) + p.armIndex * 1.45) * 18;
      const reach = Math.cos(b.age * 1.7 + p.armIndex) * 7;
      p.midX = b.x + (p.baseOx + sway * 0.45) * b.scale;
      p.midY = b.y + (p.baseOy + p.armLen * 0.5) * b.scale;
      p.x = b.x + (p.baseOx + sway) * b.scale;
      p.y = b.y + (p.baseOy + p.armLen + reach) * b.scale;
    } else {
      const spread = (b.phase - 1) * 3;
      p.x = b.x + (p.ox + (p.side || 0) * spread) * b.scale;
      p.y = b.y + p.oy * b.scale;
    }
  }
}

// Returns live laser tether segments owned by the boss (Wing Pod tether + Citadel rotating Laser Cage!)
export function getBossLaserTethers(b) {
  if (!b || b.dead || b.entering > 0 || b.dying > 0) return [];
  const live = aliveBossParts(b);
  const segs = [];
  if (b.chassis === 'citadel' && b.phase >= 2) {
    const orbs = live.filter((p) => p.orbiting).sort((a, c) => a.orbitIndex - c.orbitIndex);
    if (orbs.length >= 2) {
      for (let i = 0; i < orbs.length; i++) {
        const a = orbs[i];
        const c = orbs[(i + 1) % orbs.length];
        if (orbs.length === 2 && i === 1) continue;
        segs.push({ x1: a.x, y1: a.y, x2: c.x, y2: c.y, color: '#9bf3f7' });
      }
    }
    return segs;
  }
  const leftPod = live.find((p) => p.side === -1 && (p.ox || 0) < -20 && !p.tentacle);
  const rightPod = live.find((p) => p.side === 1 && (p.ox || 0) > 20 && !p.tentacle);
  if (b.phase >= 2 && leftPod && rightPod) {
    segs.push({ x1: leftPod.x, y1: leftPod.y, x2: rightPod.x, y2: rightPod.y, color: '#ff5c94' });
  }
  return segs;
}

function escortPosition(e, w, h, t) {
  const sideX = (x) => (e.side === 1 ? x : 1 - x) * w;
  const sweep = Math.sin(Math.PI * t);
  if (e.route === 'gate') return { x: w * e.lane, y: -20 + t * (h + 48) };
  if (e.route === 'helix') {
    return {
      x: sideX(-0.1 + 1.2 * t + 0.115 * Math.sin(t * TAU)),
      y: h * (e.lane + t * 0.38 + sweep * Math.cos(t * TAU) * 0.19),
    };
  }
  const depth = e.route === 'ace' ? 0.42 : 0.17;
  return { x: sideX(-0.12 + 1.24 * t), y: h * (e.lane + sweep * depth + 0.15 * t) };
}

function launchWing(b, enemies, w, h) {
  if (enemies.some((e) => e.escort && !e.dead)) return false;
  const sequence = b.sortie++;
  const side = sequence % 2 ? -1 : 1;
  const routes = ['crosscut', 'gate', 'helix', 'ace'];
  const route = routes[(b.seed + sequence) % routes.length];
  const lanes = Math.max(5, Math.min(10, Math.floor(w / 92)));
  const gap = 1 + ((sequence + b.phase) % (lanes - 2));
  const count = route === 'gate' ? lanes : route === 'ace' ? Math.min(2, 1 + Math.floor(b.rank / 3)) : 2 + b.phase;
  const escortKinds = ['lancer', 'gunship', 'kite', 'raider'];
  const craftKind = escortKinds[(b.seed + sequence) % escortKinds.length];

  for (let i = 0; i < count; i++) {
    if (route === 'gate' && i === gap) continue;
    const gate = route === 'gate';
    const e = {
      kind: craftKind,
      escort: true,
      route,
      side: route === 'helix' && i % 2 ? -side : side,
      lane: gate ? (i + 0.5) / lanes : 0.16 + (i % 3) * 0.085,
      age: -0.9 - (gate ? 0 : i * 0.28),
      duration: gate ? 6.2 : route === 'ace' ? 3.8 : 5.2,
      r: route === 'ace' ? 14 : 11,
      hp: (route === 'ace' ? 4 : gate ? 2 : 1) + Math.floor((b.rank - 1) / 3),
      maxHp: (route === 'ace' ? 4 : gate ? 2 : 1) + Math.floor((b.rank - 1) / 3),
      points: route === 'ace' ? 75 : 30,
      shards: 2,
      flash: 0,
      fireIn: Math.max(0.95, 1.85 - b.rank * 0.08),
      bursts: route === 'ace' ? 3 : b.phase === 3 ? 2 : 1,
    };
    Object.assign(e, escortPosition(e, w, h, 0));
    enemies.push(e);
  }
  b.fireIn = Math.max(b.fireIn, 1.35);
  return true;
}

export function drawEntry(ctx, e, w) {
  const gate = e.route === 'gate';
  ctx.save();
  ctx.translate(gate ? e.x : e.side === 1 ? 10 : w - 10, gate ? 12 : e.y);
  ctx.rotate(gate ? Math.PI / 2 : e.side === 1 ? 0 : Math.PI);
  ctx.strokeStyle = '#ffc29a';
  ctx.globalAlpha = Math.max(0.35, 1 - Math.abs(e.age) * 0.38);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-3, -4.5);
  ctx.lineTo(2.5, 0);
  ctx.lineTo(-3, 4.5);
  ctx.moveTo(4.5, -4.5);
  ctx.lineTo(10, 0);
  ctx.lineTo(4.5, 4.5);
  ctx.stroke();
  ctx.restore();
}

export function flyEscort(e, dt, w, h, player, shots, sound) {
  e.age += dt;
  const t = Math.max(0, e.age / e.duration);
  const pos = escortPosition(e, w, h, t);
  e.x = pos.x;
  e.y = pos.y;
  if (t >= 1) {
    e.dead = true;
    return;
  }
  if (e.age < 0) return;
  const ahead = escortPosition(e, w, h, t + 0.002);
  e.tilt = -Math.atan2(ahead.x - e.x, ahead.y - e.y);
  e.flash = Math.max(0, e.flash - dt);
  e.fireIn -= dt;
  if (e.fireIn > 0 || e.x < 12 || e.x > w - 12 || e.y > player.y - 50) return;
  const aim = e.route === 'gate' ? 0 : Math.atan2(player.x - e.x, player.y - e.y);
  shots.push({
    x: e.x,
    y: e.y + 8,
    r: 4,
    vx: Math.sin(aim) * 168,
    vy: Math.cos(aim) * 168,
    hostile: true,
  });
  if (e.route === 'ace') sound.effect('raider');
  e.fireIn = --e.bursts > 0 ? (e.route === 'ace' ? 0.4 : 1.45) : Infinity;
}

export function advanceArmor(b) {
  const total = b.maxPhases || 3;
  const phase = Math.min(total, 1 + Math.floor((b.maxHp - b.hp) / (b.maxHp / total)));
  if (b.hp <= 0 || phase === b.phase) return false;
  b.phase = phase;
  b.isFinalPhase = phase === total;
  b.dive = null;
  b.diveChain = 0;
  b.blink = null;
  b.blinkChain = 0;
  b.gravityWarn = 0;
  b.gravityActive = 0;
  b.beamWarn = 0;
  b.beamActive = 0;
  b.crossBeam = false;
  b.coronaBeam = false;
  b.beamReverseAt = 0;
  b.mirages = [];
  b.carpetLanes = null;
  b.razorCross = null;
  b.teslaWarn = null;
  b.slicerGrid = null;
  b.vortex = null;
  b.meteorTargets = [];
  b.meteorBursts = [];
  b.mirrorWalls = null;
  b.teslaNodes = [];
  b.pulseRings = [];
  b.activeBeams = [];
  b.overheated = 0;
  b.ringQueue = 0;
  b.phaseShock = 0.65;
  b.megaShake = Math.max(b.megaShake || 0, 9);
  b.launchIn = 0.65;
  b.fireIn = 0.52;
  return true;
}

export function aliveBossParts(b) {
  return b.parts.filter((p) => !p.dead);
}

export function hasActivePylons(b) {
  return b.parts.some((p) => !p.dead && p.role === 'pylon');
}

export function flyBoss(b, dt, w, h, player, shots, sound, enemies) {
  b.age += dt;
  b.flash = Math.max(0, b.flash - dt);
  if (b.activeBeams && b.activeBeams.length > 0) {
    for (const bm of b.activeBeams) bm.life -= dt;
    b.activeBeams = b.activeBeams.filter((bm) => bm.life > 0);
  }
  for (const p of b.parts) p.flash = Math.max(0, p.flash - dt);

  if (b.dying > 0) {
    syncBossParts(b);
    return;
  }

  const baseY = w < h ? Math.max(128, h * 0.24) : Math.max(92, h * 0.2);
  if (b.entering > 0) {
    b.entering = Math.max(0, b.entering - dt);
    b.y += (baseY - b.y) * (1 - Math.exp(-dt * 3.4));
    b.x += (w / 2 - b.x) * (1 - Math.exp(-dt * 4));
    syncBossParts(b);
    return;
  }

  const pressure = b.phase - 1;
  // Dramatic Final-Phase Overdrive — especially strong on 2-phase berserkers!
  const finalBoost = b.isFinalPhase ? (b.maxPhases === 2 ? 1.38 : 1.24) : 1;
  const speed = (1 + 0.35 * (1 - Math.exp(-(b.rank - 1) * 0.25))) * (b.overclock ? 1.14 : 1) * finalBoost;
  const liveParts = aliveBossParts(b);
  b.courseTime += dt * speed * (1 + pressure * 0.08 + (liveParts.length === 0 ? 0.12 : 0));

  // Active Nano-Repair subsystems slowly regenerate boss core HP until sniped off!
  const repairNodes = liveParts.filter((p) => p.role === 'repair');
  if (repairNodes.length > 0 && b.hp < b.maxHp) {
    b.hp = Math.min(b.maxHp, b.hp + dt * repairNodes.length * b.maxHp * 0.011);
  }

  // Smoothly pivot turret, rotary flak minigun, and rail-lance barrels toward player!
  for (const p of liveParts) {
    if (p.role === 'turret' || (p.role === 'lance' && !(p.aimLock > 0))) {
      const desired = Math.max(-0.95, Math.min(0.95, Math.atan2(player.x - p.x, Math.max(70, player.y - p.y))));
      p.aimAngle = (p.aimAngle || 0) + (desired - (p.aimAngle || 0)) * (1 - Math.exp(-dt * 5.5));
    }
    if (p.role === 'flak') {
      // Autonomous Rotary Minigun: TRRRRRR rapid burst -> barrel heat builds -> OVERHEAT & steam cool -> TRRRRRR!
      if (!p.mgState) {
        p.mgState = 'idle';
        p.mgHeat = 0;
        p.mgSpin = 0;
        p.mgRestCd = p.side < 0 ? 0.95 : 2.1;
        p.mgShotCd = 0;
        p.mgMuzzleFlash = 0;
      }
      p.mgMuzzleFlash = Math.max(0, (p.mgMuzzleFlash || 0) - dt);
      const desired = Math.max(-0.92, Math.min(0.92, Math.atan2(player.x - p.x, Math.max(70, player.y - p.y))));
      const trackRate = p.mgState === 'firing' ? 2.1 : 5.2;
      p.aimAngle = (p.aimAngle || 0) + (desired - (p.aimAngle || 0)) * (1 - Math.exp(-dt * trackRate));

      if (p.mgState === 'idle') {
        p.mgSpin += dt * 7;
        p.mgHeat = Math.max(0, p.mgHeat - dt * 0.4);
        p.mgRestCd -= dt;
        if (p.mgRestCd <= 0 && !b.beamActive && !b.beamWarn && !b.razorCross && !b.dive) {
          p.mgState = 'firing';
          p.mgShotCd = 0.04;
        }
      } else if (p.mgState === 'firing') {
        p.mgSpin += dt * 36;
        p.mgHeat = Math.min(1, p.mgHeat + dt * (b.isFinalPhase ? 0.72 : 0.84));
        p.mgShotCd -= dt;
        if (p.mgShotCd <= 0) {
          p.mgShotCd = b.isFinalPhase ? 0.082 : 0.095;
          p.mgMuzzleFlash = 0.055;
          const jitter = (Math.random() - 0.5) * 0.14;
          const a = (p.aimAngle || 0) + jitter;
          const spd = Math.min(275, 210 + b.rank * 6);
          shots.push({
            x: p.x + Math.sin(a) * 14 + (Math.random() - 0.5) * 5,
            y: p.y + Math.cos(a) * 14,
            r: 3.6,
            vx: Math.sin(a) * spd,
            vy: Math.cos(a) * spd,
            hostile: true,
            color: p.mgHeat > 0.7 ? '#ff8b4d' : '#ffd87a',
          });
          sound.effect('minigun');
        }
        if (p.mgHeat >= 1) {
          p.mgState = 'overheated';
          p.mgCoolCd = b.isFinalPhase ? 1.45 : 1.85;
          sound.effect('minigunOverheat');
        }
      } else {
        // Overheated: barrels glow red-hot, coast down & vent steam before next TRRRRRR burst!
        p.mgSpin += dt * (4 + p.mgHeat * 8);
        p.mgCoolCd -= dt;
        p.mgHeat = Math.max(0, p.mgCoolCd / (b.isFinalPhase ? 1.45 : 1.85));
        if (p.mgCoolCd <= 0) {
          p.mgState = 'idle';
          p.mgHeat = 0;
          p.mgRestCd = b.isFinalPhase ? 0.35 : 0.65;
        }
      }
    }
    if (p.role === 'lance' && p.aimLock > 0) {
      if (p.aimLock > 0.28) {
        const desired = Math.max(-0.9, Math.min(0.9, Math.atan2(player.x - p.x, Math.max(70, player.y - p.y))));
        p.aimAngle = (p.aimAngle || 0) + (desired - (p.aimAngle || 0)) * (1 - Math.exp(-dt * 7));
      }
      p.aimLock -= dt;
      if (p.aimLock <= 0) {
        const a = p.aimAngle || 0;
        const reach = Math.hypot(w, h) + 120;
        b.activeBeams.push({
          x1: p.x + Math.sin(a) * 14,
          y1: p.y + Math.cos(a) * 14,
          x2: p.x + Math.sin(a) * reach,
          y2: p.y + Math.cos(a) * reach,
          hw: 6.5,
          kind: 'laser',
          color: '#ff4f64',
          life: 0.26,
          maxLife: 0.26,
        });
        sound.effect('railLaser');
      }
    }
    if (p.role === 'tesla' && p.zapLock > 0) {
      p.zapLock -= dt;
      if (p.zapLock <= 0 && p.zapAngles) {
        const reach = 520;
        for (const a of p.zapAngles) {
          b.activeBeams.push({
            x1: p.x,
            y1: p.y + 8,
            x2: p.x + Math.sin(a) * reach,
            y2: p.y + 8 + Math.cos(a) * reach,
            hw: 6,
            kind: 'zap',
            color: '#8cf5ff',
            life: 0.3,
            maxLife: 0.3,
          });
        }
        p.zapAngles = null;
        sound.effect('zap');
      }
    }
  }
  const t = b.courseTime;
  const amplitude = Math.max(0, Math.min(w * 0.31, w / 2 - 72));

  let goalX, goalY;
  if (b.moveStyle === 'center') {
    const centerY = b.phase >= 2 ? Math.max(142, h * 0.27) : baseY;
    goalX = w / 2 + Math.sin(t * 0.62) * amplitude * 0.45;
    goalY = centerY + Math.cos(t * 0.9) * 14;
  } else if (b.moveStyle === 'figure8') {
    goalX = w / 2 + Math.sin(t * 0.85) * amplitude * 1.05;
    goalY = baseY + Math.cos(t * 1.7) * h * 0.075;
  } else if (b.moveStyle === 'stalker') {
    const track = Math.max(w * 0.16, Math.min(w * 0.84, player.x));
    goalX = track * 0.68 + (w / 2 + Math.sin(t * 0.8) * amplitude * 0.5) * 0.32;
    goalY = baseY + Math.sin(t * 1.4) * 24;
  } else if (b.moveStyle === 'pendulum') {
    goalX = w / 2 + Math.tanh(2.4 * Math.sin(t * 0.46)) * amplitude * 0.8;
    goalY = baseY + Math.sin(t * 0.9) * 12;
  } else if (b.moveStyle === 'orbit') {
    goalX = w / 2 + Math.cos(t * 0.9) * amplitude * 0.82;
    goalY = baseY + Math.sin(t * 0.9) * h * 0.085;
  } else {
    goalX = w / 2 + Math.sin(t * 0.92) * amplitude * 0.88;
    goalY = baseY + Math.sin(t * 1.84) * h * 0.072;
  }

  b.exposedFor = Math.max(0, b.exposedFor - dt);

  // Scythe Exhaustion / Overheat Stun Window after Triple-Slash!
  if (b.overheated > 0) {
    b.overheated = Math.max(0, b.overheated - dt);
    b.exposedFor = Math.max(b.exposedFor, 0.15);
    b.x += (w * 0.5 - b.x) * (1 - Math.exp(-dt * 1.4));
    b.y += (baseY - b.y) * (1 - Math.exp(-dt * 1.6));
    syncBossParts(b);
    return;
  }

  // Monolith Holographic Mirage Clones (telegraph converging violet prism lasers, then fire REAL beams!)
  if (b.mirages && b.mirages.length > 0) {
    for (const m of b.mirages) {
      m.t += dt;
      if (!m.fired && m.t < 0.65) {
        m.aim = Math.atan2(player.x - m.x, Math.max(60, player.y - m.y));
      }
      if (!m.fired && m.t >= 0.95) {
        m.fired = true;
        const a = m.aim ?? 0;
        const reach = Math.hypot(w, h) + 120;
        b.activeBeams.push({
          x1: m.x,
          y1: m.y + 16,
          x2: m.x + Math.sin(a) * reach,
          y2: m.y + 16 + Math.cos(a) * reach,
          hw: 7.5,
          kind: 'laser',
          color: '#d4a6ff',
          life: 0.32,
          maxLife: 0.32,
        });
        sound.effect('railLaser');
      }
    }
    b.mirages = b.mirages.filter((m) => m.t < 1.35);
  }

  // Carrier Orbital MEGA-LASER Columns (telegraphs blazing orange lanes with 2 wide safe corridors, then fires MASSIVE MEGA-LASERS!)
  if (b.carpetLanes) {
    const cl = b.carpetLanes;
    cl.t += dt;
    if (cl.t >= cl.warn && !cl.dropped) {
      cl.dropped = true;
      cl.activeDur = 0.82;
      b.megaShake = 13;
      sound.effect('megaLaser');
      const colW = w / cl.cols;
      const beamHalfW = Math.max(16, colW * 0.42);
      for (let i = 0; i < cl.cols; i++) {
        if (cl.safeCols.includes(i)) continue;
        const lx = (i + 0.5) * colW;
        b.activeBeams.push({
          x1: lx,
          y1: 0,
          x2: lx,
          y2: h + 40,
          hw: beamHalfW,
          kind: 'mega',
          color: '#ff9638',
          life: cl.activeDur,
          maxLife: cl.activeDur,
        });
      }
    }
    if (cl.t >= cl.warn + (cl.activeDur || 0.82)) b.carpetLanes = null;
  }

  // Bastion Tesla Storm crackling lightning lattice telegraph -> real forked lightning zap!
  if (b.teslaWarn) {
    const tw = b.teslaWarn;
    tw.t += dt;
    if (tw.t >= tw.warn) {
      b.teslaWarn = null;
      for (const seg of tw.lines) {
        b.activeBeams.push({
          x1: seg.x1,
          y1: seg.y1,
          x2: seg.x2,
          y2: seg.y2,
          hw: 6.5,
          kind: 'zap',
          color: '#8cf5ff',
          life: 0.34,
          maxLife: 0.34,
        });
      }
      sound.effect('zap');
    }
  }

  // Valkyrie Razor-Cross converging diagonal PLASMA LASER BEAMS (replaces plain dots!)
  if (b.razorCross) {
    const rc = b.razorCross;
    rc.t += dt;
    if (rc.t >= rc.warn && !rc.fired) {
      rc.fired = true;
      sound.effect('railLaser');
      for (const line of rc.lines) {
        b.activeBeams.push({
          x1: line.x1,
          y1: line.y1,
          x2: line.x2,
          y2: line.y2,
          hw: 8.5,
          kind: 'laser',
          color: '#7ef5ff',
          life: 0.38,
          maxLife: 0.38,
        });
      }
    }
    if (rc.t >= rc.warn + 0.42) b.razorCross = null;
  }

  // Phase Transition Shockwave timer
  if (b.phaseShock > 0) b.phaseShock = Math.max(0, b.phaseShock - dt);

  // 1. Orbital Slicer Grid (Crosshair Horizontal + Vertical Laser Grid with clean safe squares!)
  if (b.slicerGrid) {
    const sg = b.slicerGrid;
    sg.t += dt;
    if (sg.t >= sg.warn && !sg.fired) {
      sg.fired = true;
      b.megaShake = Math.max(b.megaShake || 0, 7.5);
      sound.effect('railLaser');
      for (const hy of sg.hLines) {
        b.activeBeams.push({
          x1: -20,
          y1: hy,
          x2: w + 20,
          y2: hy,
          hw: 9.5,
          kind: 'laser',
          color: '#ff708c',
          life: 0.44,
          maxLife: 0.44,
        });
      }
      for (const vx of sg.vLines) {
        b.activeBeams.push({
          x1: vx,
          y1: -20,
          x2: vx,
          y2: h + 20,
          hw: 9.5,
          kind: 'laser',
          color: '#7ef5ff',
          life: 0.44,
          maxLife: 0.44,
        });
      }
    }
    if (sg.t >= sg.warn + 0.46) b.slicerGrid = null;
  }

  // 2. Boss Black-Hole Vortex (pulls player gently + spins out plasma spiral arms!)
  if (b.vortex) {
    const vx = b.vortex;
    vx.t += dt;
    if (vx.t >= vx.warn) {
      if (!vx.started) {
        vx.started = true;
        sound.effect('vortex');
      }
      vx.fireTick = (vx.fireTick || 0) - dt;
      if (vx.fireTick <= 0) {
        vx.fireTick = b.isFinalPhase ? 0.24 : 0.31;
        const arms = b.isFinalPhase ? 4 : 3;
        const spd = Math.min(225, 162 + b.rank * 6);
        for (let i = 0; i < arms; i++) {
          const a = vx.t * 2.9 + (i * TAU) / arms;
          shots.push({
            x: vx.x + Math.sin(a) * 18,
            y: vx.y + Math.cos(a) * 18,
            r: 4.4,
            vx: Math.sin(a) * spd,
            vy: Math.cos(a) * spd,
            hostile: true,
            color: i % 2 === 0 ? '#d88cff' : '#ff9866',
          });
        }
      }
    }
    if (vx.t >= vx.warn + vx.dur) b.vortex = null;
  }

  // 3. Orbital Meteor Mortar Strikes (tracking red target reticles -> explosive ring + 6 shrapnel!)
  if (b.meteorTargets && b.meteorTargets.length > 0) {
    for (const mt of b.meteorTargets) {
      mt.t += dt;
      if (mt.t >= mt.warn && !mt.exploded) {
        mt.exploded = true;
        b.megaShake = Math.max(b.megaShake || 0, 6.5);
        sound.effect('mortarImpact');
        b.meteorBursts.push({ x: mt.x, y: mt.y, r: mt.r, life: 0.38, maxLife: 0.38 });
        const frags = b.isFinalPhase ? 8 : 6;
        const fSpd = Math.min(220, 155 + b.rank * 5);
        for (let i = 0; i < frags; i++) {
          const a = (i / frags) * TAU + mt.x * 0.01;
          shots.push({
            x: mt.x,
            y: mt.y,
            r: 4.1,
            vx: Math.sin(a) * fSpd,
            vy: Math.cos(a) * fSpd,
            hostile: true,
            color: '#ff9654',
          });
        }
      }
    }
    b.meteorTargets = b.meteorTargets.filter((mt) => !mt.exploded);
  }
  if (b.meteorBursts && b.meteorBursts.length > 0) {
    for (const mb of b.meteorBursts) mb.life -= dt;
    b.meteorBursts = b.meteorBursts.filter((mb) => mb.life > 0);
  }

  // 4. Mirror Laser Guillotine Walls (closing vertical plasma walls from screen edges!)
  if (b.mirrorWalls) {
    const mw = b.mirrorWalls;
    mw.t += dt;
    if (mw.t >= mw.warn) {
      if (!mw.active) {
        mw.active = true;
        sound.effect('beam');
      }
      const prog = Math.min(1, (mw.t - mw.warn) / (mw.dur * 0.65));
      const maxInset = Math.max(48, (w - mw.targetGap) * 0.5);
      mw.leftX = 12 + maxInset * prog;
      mw.rightX = w - 12 - maxInset * prog;
      // Fire occasional center rail needle so player has to dodge inside the narrowing corridor!
      mw.lanceTick = (mw.lanceTick || 0.45) - dt;
      if (mw.lanceTick <= 0) {
        mw.lanceTick = b.isFinalPhase ? 0.62 : 0.78;
        const a = Math.atan2(player.x - b.x, Math.max(70, player.y - b.y));
        const reach = Math.hypot(w, h);
        b.activeBeams.push({
          x1: b.x,
          y1: b.y + 22,
          x2: b.x + Math.sin(a) * reach,
          y2: b.y + 22 + Math.cos(a) * reach,
          hw: 6.5,
          kind: 'laser',
          color: '#d4a6ff',
          life: 0.26,
          maxLife: 0.26,
        });
        sound.effect('railLaser');
      }
    }
    if (mw.t >= mw.warn + mw.dur) b.mirrorWalls = null;
  }

  // 5. Chain Lightning Web Nodes (floating Tesla orbs linked by live crackling electric arcs!)
  if (b.teslaNodes && b.teslaNodes.length > 0) {
    for (const nd of b.teslaNodes) {
      nd.t += dt;
      nd.x += nd.vx * dt;
      nd.y += nd.vy * dt;
      if (nd.x < 46 || nd.x > w - 46) nd.vx = -nd.vx;
    }
    const head = b.teslaNodes[0];
    if (head && head.t >= head.warn) {
      head.zapTick = (head.zapTick || 0) - dt;
      if (head.zapTick <= 0) {
        head.zapTick = 0.22;
        if (!head.zappedOnce) {
          head.zappedOnce = true;
          sound.effect('zap');
        }
        for (let i = 0; i < b.teslaNodes.length; i++) {
          const n1 = b.teslaNodes[i];
          const n2 = b.teslaNodes[(i + 1) % b.teslaNodes.length];
          b.activeBeams.push({
            x1: n1.x,
            y1: n1.y,
            x2: n2.x,
            y2: n2.y,
            hw: 6.5,
            kind: 'zap',
            color: '#8cf5ff',
            life: 0.23,
            maxLife: 0.23,
          });
        }
      }
    }
    b.teslaNodes = b.teslaNodes.filter((nd) => nd.t < nd.warn + nd.dur && nd.y < h + 40);
  }

  // 6. Nova Expanding Pulse Shock-Rings (expanding luminous ring with a clear passable gap!)
  if (b.pulseRings && b.pulseRings.length > 0) {
    for (const pr of b.pulseRings) {
      pr.r += pr.speed * dt;
      pr.life -= dt;
    }
    b.pulseRings = b.pulseRings.filter((pr) => pr.life > 0 && pr.r < pr.maxR);
  }

  if (b.ringQueue > 0) {
    b.ringTimer -= dt;
    if (b.ringTimer <= 0) {
      b.ringTimer = 0.32;
      const petals = Math.min(15, 10 + pressure * 2 + Math.min(2, Math.floor(b.rank / 3)));
      const opening = Math.sin((b.volley + b.ringQueue) * 0.85) * 0.72;
      const spd = Math.min(225, 152 + b.rank * 6 + pressure * 10);
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals - 0.5) * TAU + b.ringQueue * 0.16;
        if (Math.abs(angle - opening) > 0.42) {
          shots.push({
            x: b.x,
            y: b.y + 14,
            r: 4.3,
            vx: Math.sin(angle) * spd,
            vy: Math.cos(angle) * spd,
            hostile: true,
            color: b.palette.bullet,
          });
        }
      }
      sound.effect('volley');
      b.ringQueue--;
    }
  }

  // Monolith Phase-Blink Teleport Special (double-chain in Final Phase!)
  if (b.blink) {
    b.blink.time += dt;
    if (b.blink.time >= 0.62) {
      b.x = b.blink.toX;
      b.y = b.blink.toY;
      b.blink = null;
      sound.effect('blink');
      // Materialization prism nova burst!
      const petals = b.isFinalPhase ? 14 : 10;
      const spd = Math.min(230, 162 + b.rank * 6);
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * TAU + b.age;
        shots.push({
          x: b.x,
          y: b.y,
          r: 4.3,
          vx: Math.sin(a) * spd,
          vy: Math.cos(a) * spd,
          hostile: true,
          color: b.palette.light,
        });
      }
      if (b.blinkChain > 0) {
        b.blinkChain--;
        b.blink = {
          time: 0,
          toX: w * (b.x < w * 0.5 ? 0.72 + Math.random() * 0.14 : 0.14 + Math.random() * 0.14),
          toY: Math.max(96, h * (0.18 + Math.random() * 0.16)),
        };
      }
    }
    syncBossParts(b);
    return;
  }

  // Eclipse Singularity Gravity Well Special!
  if (b.gravityWarn > 0) {
    b.gravityWarn -= dt;
    b.x += (w / 2 - b.x) * (1 - Math.exp(-dt * 3));
    syncBossParts(b);
    if (b.gravityWarn <= 0) {
      b.gravityActive = b.isFinalPhase ? 3.2 : 2.5;
      sound.effect('gravity');
    }
    return;
  }
  if (b.gravityActive > 0) {
    b.gravityActive = Math.max(0, b.gravityActive - dt);
    b.ringTimer -= dt;
    if (b.ringTimer <= 0) {
      b.ringTimer = b.isFinalPhase ? 0.28 : 0.38;
      const arms = b.isFinalPhase ? 6 : 4;
      const spd = Math.min(210, 148 + b.rank * 6);
      for (let i = 0; i < arms; i++) {
        const a = b.age * 2.2 + (i * TAU) / arms;
        shots.push({
          x: b.x,
          y: b.y,
          r: 4.4,
          vx: Math.sin(a) * spd,
          vy: Math.cos(a) * spd,
          hostile: true,
          color: '#ffb07a',
        });
      }
    }
    if (b.gravityActive <= 0 && b.isFinalPhase) {
      // Phase-2 Finale: Explosive Repulsion Nova ring!
      const petals = 14;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * TAU;
        shots.push({
          x: b.x,
          y: b.y,
          r: 4.6,
          vx: Math.sin(a) * 195,
          vy: Math.cos(a) * 195,
          hostile: true,
          color: '#fff0ad',
        });
      }
      sound.effect('volley');
    }
    syncBossParts(b);
    return;
  }

  if (b.beamActive > 0) {
    b.beamActive = Math.max(0, b.beamActive - dt);
    if (b.beamReverseAt > 0 && b.beamActive <= b.beamReverseAt) {
      b.beamReverseAt = 0;
      b.beamSweep = -(b.beamSweep || 0.8);
      sound.effect('warning');
    }
    if (b.crossBeam || b.coronaBeam) {
      // Seraph 4-way X-Halo OR Eclipse 3-spoke Solar Corona beams!
      b.beamAngle = (b.beamAngle || 0) + (b.beamSweep || 0.72) * dt;
    } else if (b.twinBeam) {
      // Counter-rotating twin scissor beams opening/closing all the way to horizontal!
      b.beamSpread = Math.max(0.14, Math.min(Math.PI * 0.48, (b.beamSpread || 0.35) + (b.beamSweep || 0) * dt));
    } else {
      // Full horizontal-to-horizontal sweeping laser (-86 deg to +86 deg!)
      b.beamAngle = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, (b.beamAngle || 0) + (b.beamSweep || 0) * dt));
    }
    b.x += (goalX - b.x) * (1 - Math.exp(-dt * 0.85));
    syncBossParts(b);
    return;
  }
  if (b.beamWarn > 0) {
    b.beamWarn -= dt;
    b.x += (goalX - b.x) * (1 - Math.exp(-dt * 1.2));
    syncBossParts(b);
    if (b.beamWarn <= 0) {
      b.beamActive = b.crossBeam ? 2.4 : b.coronaBeam ? 2.2 : b.twinBeam ? 1.55 : 1.75;
      if (b.crossBeam && b.isFinalPhase) b.beamReverseAt = 1.15;
      sound.effect('beam');
    }
    return;
  }

  if (b.dive) {
    const dive = b.dive;
    dive.time += dt;
    const telegraph = b.isFinalPhase ? 0.56 : 0.74;
    const progress = Math.min(1, Math.max(0, (dive.time - telegraph) / (b.isFinalPhase ? 0.48 : 0.64)));
    const eased = progress * progress * (3 - 2 * progress);
    b.x = w * (dive.fromX + (dive.toX - dive.fromX) * eased);
    b.y = h * (dive.fromY + (dive.toY - dive.fromY) * eased);
    // Scythe signature: leaves glowing plasma wake bullets along its apex slash!
    if (progress > 0.08 && progress < 0.94 && b.chassis === 'scythe') {
      b.diveWakeTick -= dt;
      if (b.diveWakeTick <= 0) {
        b.diveWakeTick = 0.1;
        for (const side of [-1, 1]) {
          shots.push({
            x: b.x,
            y: b.y,
            r: 4,
            vx: side * 84,
            vy: 122,
            hostile: true,
            color: '#7ef2e6',
          });
        }
      }
    }
    syncBossParts(b);
    if (progress === 1) {
      if (b.diveChain > 0) {
        b.diveChain--;
        b.dive = {
          time: 0,
          fromX: b.x / w,
          fromY: b.y / h,
          toX: Math.max(0.14, Math.min(0.86, b.x < w * 0.5 ? 0.76 + Math.random() * 0.1 : 0.14 + Math.random() * 0.1)),
          toY: Math.max(0.2, Math.min(0.64, b.y > h * 0.42 ? 0.22 : Math.min(0.64, player.y / h))),
        };
        sound.effect('dash');
      } else {
        b.dive = null;
        if (b.chassis === 'scythe' && b.isFinalPhase) {
          // Reward surviving Scythe's Triple-Slash with a crisp Overheat Punish Window!
          b.overheated = 1.65;
          b.exposedFor = 1.65;
        }
      }
    }
    return;
  }

  // Only Carrier (while Hangar Bays are alive!) launches generic escort wings — every other boss uses its OWN unique kit!
  if (b.chassis === 'carrier' && liveParts.some((p) => p.role === 'bay')) {
    b.launchIn -= dt;
    const activeMines = enemies.filter((m) => m.kind === 'mine' && !m.dead).length;
    if (b.launchIn <= 0 && activeMines <= 1) {
      b.launchIn = launchWing(b, enemies, w, h) ? Math.max(5.5, 8.2 - pressure * 0.7) : 0.9;
    }
  }
  const activeMines = enemies.filter((m) => m.kind === 'mine' && !m.dead).length;

  b.x += (goalX - b.x) * (1 - Math.exp(-dt * 2.1));
  b.y += (goalY - b.y) * (1 - Math.exp(-dt * 1.9));
  syncBossParts(b);

  b.fireIn -= dt;
  if (b.fireIn > 0.42) b.aim = Math.atan2(player.x - b.x, Math.max(45, player.y - b.y));
  if (b.fireIn > 0) return;

  // Dynamic 3-move special rotation: specials trigger every 2nd volley so every boss feels intense & distinctive!
  const specialCycle = 2;
  if ((b.volley + 1) % specialCycle === 0) {
    b.volley++;
    b.specialCount = (b.specialCount || 0) + 1;
    let spec = b.primarySpecial;
    if (b.isFinalPhase && b.enrageSpecial && b.specialCount % 3 === 0) {
      spec = b.enrageSpecial;
    } else if (b.secondarySpecial && (b.phase >= 2 ? b.specialCount % 2 === 0 : b.specialCount % 3 === 0)) {
      spec = b.secondarySpecial;
    }

    if (spec === 'orbitalSlicer') {
      // Crosshair Laser Grid: 2 horizontal + 2 vertical lasers leaving clean safe squares!
      const hCount = b.isFinalPhase ? 3 : 2;
      const vCount = b.isFinalPhase ? 3 : 2;
      const hLines = [];
      const vLines = [];
      for (let i = 0; i < hCount; i++) {
        hLines.push(clamp(h * (0.34 + (i + 0.5) * (0.56 / hCount)) + (Math.random() - 0.5) * 44, h * 0.3, h * 0.88));
      }
      for (let i = 0; i < vCount; i++) {
        vLines.push(clamp(w * (0.16 + (i + 0.5) * (0.68 / vCount)) + (Math.random() - 0.5) * 52, w * 0.14, w * 0.86));
      }
      b.slicerGrid = { t: 0, warn: b.isFinalPhase ? 0.88 : 1.0, fired: false, hLines, vLines };
      sound.effect('warning');
      b.fireIn = 1.75;
      return;
    }
    if (spec === 'blackHoleVortex') {
      // Gravitational Singularity dropped into mid-arena: pulls player + spirals plasma!
      b.vortex = {
        x: clamp(player.x * 0.45 + w * 0.275, w * 0.24, w * 0.76),
        y: clamp(h * 0.48, 220, h * 0.58),
        r: b.isFinalPhase ? 46 : 40,
        t: 0,
        warn: 0.82,
        dur: b.isFinalPhase ? 2.8 : 2.3,
        started: false,
        fireTick: 0.15,
      };
      sound.effect('warning');
      b.fireIn = 2.15;
      return;
    }
    if (spec === 'plasmaSawBoomerang') {
      // Returning Giant Spinning Plasma Chakrams: fly out, hover with sparks, boomerang back!
      const count = b.isFinalPhase ? 4 : 3;
      const spd = Math.min(320, 245 + b.rank * 8);
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * 0.36;
        const a = b.aim * 0.55 + off;
        shots.push({
          x: b.x + Math.sin(off) * 30,
          y: b.y + 20,
          r: 12,
          vx: Math.sin(a) * spd,
          vy: Math.cos(a) * spd,
          hostile: true,
          sawBoomerang: true,
          sawPhase: 'out',
          sawTimer: 0.88,
          sawSpeed: spd * 1.15,
          sawSpin: i * 1.1,
          color: '#ff6e9c',
        });
      }
      sound.effect('sawLaunch');
      b.fireIn = 1.48;
      return;
    }
    if (spec === 'meteorStorm') {
      // Tracking Orbital Mortar Strikes: pulsing target reticles -> explosive blast + shrapnel!
      const count = b.isFinalPhase ? 6 : 4;
      b.meteorTargets = [];
      // First reticle tracks player's current position directly
      b.meteorTargets.push({ x: clamp(player.x, 56, w - 56), y: clamp(player.y, h * 0.36, h - 60), r: 38, t: 0, warn: 0.96, exploded: false });
      for (let i = 1; i < count; i++) {
        b.meteorTargets.push({
          x: clamp(w * (0.14 + Math.random() * 0.72), 56, w - 56),
          y: clamp(h * (0.36 + Math.random() * 0.52), h * 0.34, h - 64),
          r: 36,
          t: -i * 0.14,
          warn: 0.96,
          exploded: false,
        });
      }
      sound.effect('warning');
      b.fireIn = 1.85;
      return;
    }
    if (spec === 'mirrorWall') {
      // Pinching Vertical Laser Guillotine Walls from both edges + central rail pressure!
      b.mirrorWalls = {
        t: 0,
        warn: 0.88,
        dur: b.isFinalPhase ? 2.6 : 2.2,
        active: false,
        leftX: 12,
        rightX: w - 12,
        targetGap: Math.max(195, Math.min(280, w * 0.32)),
        lanceTick: 0.45,
      };
      sound.effect('warning');
      b.fireIn = 2.4;
      return;
    }
    if (spec === 'chainLightningWeb') {
      // Floating Tesla Nodes linked by crackling live electric arcs drifting down the arena!
      const count = b.isFinalPhase ? 4 : 3;
      const spread = Math.min(w * 0.52, 320);
      b.teslaNodes = [];
      for (let i = 0; i < count; i++) {
        const frac = (i / Math.max(1, count - 1)) - 0.5;
        b.teslaNodes.push({
          x: clamp(b.x + frac * spread, 64, w - 64),
          y: b.y + 52 + (i % 2) * 44,
          vx: (i % 2 === 0 ? 1 : -1) * (42 + b.rank * 3),
          vy: 56 + b.rank * 3,
          t: 0,
          warn: 0.82,
          dur: 2.55,
          zapTick: 0,
          zappedOnce: false,
        });
      }
      sound.effect('sniperLock');
      b.fireIn = 2.15;
      return;
    }
    if (spec === 'missileSalvo') {
      // Homing Micro-Swarm Missiles with smoke trails (limited turn rate — out-maneuver or Dash!)
      const count = b.isFinalPhase ? 8 : 6;
      const spd = Math.min(245, 178 + b.rank * 6);
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const idx = Math.floor(i / 2);
        const launchA = side * (0.55 + idx * 0.28);
        shots.push({
          x: b.x + side * (22 + idx * 10),
          y: b.y + 12,
          r: 5.5,
          vx: Math.sin(launchA) * spd,
          vy: Math.cos(launchA) * spd,
          hostile: true,
          bossMissile: true,
          homingLife: 1.55,
          turnRate: b.isFinalPhase ? 2.15 : 1.78,
          smokeTick: 0,
          color: '#ff8a5c',
        });
      }
      sound.effect('missile');
      b.fireIn = 1.55;
      return;
    }
    if (spec === 'novaRingLaser') {
      // Expanding Energy Shock-Rings with a clear passable safe gap (or Phase-Dash through!)
      const rings = b.isFinalPhase ? 3 : 2;
      for (let i = 0; i < rings; i++) {
        const gapAngle = Math.atan2(player.x - b.x, Math.max(40, player.y - b.y)) + (i % 2 === 0 ? 0.45 : -0.45);
        b.pulseRings.push({
          x: b.x,
          y: b.y,
          r: 22 - i * 48,
          maxR: Math.hypot(w, h) * 0.92,
          speed: 255 + b.rank * 8,
          gapAngle,
          gapWidth: b.isFinalPhase ? 0.92 : 1.08,
          color: i % 2 === 0 ? '#7ef5ff' : '#ffbe78',
          life: 3.4,
        });
      }
      sound.effect('pulseRing');
      b.fireIn = 1.75;
      return;
    }

    if (spec === 'fortressWall') {
      // Bastion Signature: Twin armored plasma flank curtains with a clean shifting safe gap + center siege mortar!
      const spd = Math.min(205, 145 + b.rank * 5);
      const gapCenter = Math.sin(b.volley * 1.1) * 0.36;
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.14;
        if (Math.abs(a - gapCenter) < 0.24) continue;
        shots.push({
          x: b.x + Math.sin(a) * 38,
          y: b.y + 24,
          r: 4.7,
          vx: Math.sin(a) * spd,
          vy: Math.cos(a) * spd,
          hostile: true,
          color: '#ffbe78',
        });
      }
      shots.push({
        x: b.x,
        y: b.y + 26,
        r: 7.2,
        vx: Math.sin(b.aim * 0.5) * 145,
        vy: Math.cos(b.aim * 0.5) * 145,
        hostile: true,
        cluster: true,
        clusterFuse: 1.2,
        clusterMaxFuse: 1.2,
        clusterAngle: b.aim * 0.5,
        clusterCount: b.isFinalPhase ? 7 : 6,
        color: '#ff9654',
      });
      sound.effect('cluster');
      b.fireIn = 1.65;
      return;
    }
    if (spec === 'teslaStorm') {
      // Bastion Phase 2+: Telegraphed high-voltage forked lightning storm from flanks & core!
      const origins = [-44, 0, 44];
      const lines = [];
      const reach = Math.hypot(w, h) * 0.72;
      for (const ox of origins) {
        const sx = b.x + ox;
        const sy = b.y + 22;
        const aim = Math.atan2(player.x - sx, Math.max(70, player.y - sy));
        for (const off of [-0.26, 0.26]) {
          lines.push({ x1: sx, y1: sy, x2: sx + Math.sin(aim + off) * reach, y2: sy + Math.cos(aim + off) * reach });
        }
      }
      b.teslaWarn = { t: 0, warn: 0.62, lines };
      sound.effect('sniperLock');
      b.fireIn = 1.65;
      return;
    }
    if (spec === 'razorCross') {
      // Valkyrie Signature: Locks 2 (or 3 in final phase) converging diagonal razor laser beams onto player!
      const px = Math.max(40, Math.min(w - 40, player.x));
      const py = Math.max(b.y + 120, Math.min(h - 40, player.y));
      const origins = b.isFinalPhase ? [-52, 0, 52] : [-48, 48];
      const lines = origins.map((ox) => {
        const sx = b.x + ox;
        const sy = b.y + 18;
        const ang = Math.atan2(px - sx, Math.max(60, py - sy));
        return { x1: sx, y1: sy, x2: sx + Math.sin(ang) * 1200, y2: sy + Math.cos(ang) * 1200 };
      });
      b.razorCross = { t: 0, warn: b.isFinalPhase ? 0.72 : 0.88, fired: false, lines, focusX: px, focusY: py };
      sound.effect('sniperLock');
      b.fireIn = 1.75;
      return;
    }
    if (spec === 'afterburnSweep') {
      // Valkyrie Phase 2+: Rapid curving afterburner flare cascade + central ace lance!
      const spd = Math.min(220, 160 + b.rank * 6);
      for (const side of [-1, 1]) {
        for (let i = 0; i < (b.isFinalPhase ? 4 : 3); i++) {
          const a = side * (0.2 + i * 0.18);
          shots.push({
            x: b.x + side * 24,
            y: b.y + 16,
            r: 4.4,
            vx: Math.sin(a) * spd,
            vy: Math.cos(a) * spd,
            curveRate: -side * 0.44,
            hostile: true,
            color: i % 2 === 0 ? '#ff9668' : '#9bf3f7',
          });
        }
      }
      sound.effect('volley');
      b.fireIn = 1.45;
      return;
    }
    if (spec === 'mirage') {
      // Monolith Phase 2: Mirage Split — boss blinks & spawns 2 holographic decoy projections firing converging rails!
      const lanes = [0.2, 0.5, 0.8];
      const realIdx = Math.floor(Math.random() * 3);
      b.x = w * lanes[realIdx];
      b.y = Math.max(96, h * 0.22);
      b.mirages = lanes
        .filter((_, i) => i !== realIdx)
        .map((lx) => ({ x: w * lx, y: b.y + 12, t: 0, fired: false }));
      sound.effect('blink');
      b.fireIn = 1.65;
      return;
    }
    if (spec === 'carpetBomb') {
      // Carrier Phase 3: Orbital MEGA-LASER Columns with 2 wide safe corridors!
      const cols = w < 520 ? 5 : 7;
      const safe1 = Math.floor(Math.random() * cols);
      const safe2 = (safe1 + Math.max(2, Math.floor(cols / 2))) % cols;
      b.carpetLanes = { t: 0, warn: 1.15, activeDur: 0.82, dropped: false, cols, safeCols: [safe1, safe2] };
      sound.effect('warning');
      b.fireIn = 2.35;
      return;
    }
    if (spec === 'coronaBeam') {
      // Eclipse Phase 2: 3-Spoke Rotating Golden Solar Corona Beams!
      b.coronaBeam = true;
      b.crossBeam = false;
      b.twinBeam = false;
      b.beamAngle = b.age * 0.7;
      b.beamSweep = (b.volley % 2 ? 1 : -1) * (b.isFinalPhase ? 0.92 : 0.68);
      b.beamWarn = 1.05;
      b.fireIn = 1.95;
      return;
    }
    if (spec === 'honeycomb') {
      // Hive Signature: Expanding Hexagonal Honeycomb Bullet Grid (clean geometric walls with corner gaps!)
      const spd = Math.min(195, 138 + b.rank * 5);
      const rot = b.volley * 0.35;
      for (let sideIdx = 0; sideIdx < 6; sideIdx++) {
        const a0 = rot + (sideIdx * TAU) / 6;
        const a1 = rot + ((sideIdx + 1) * TAU) / 6;
        const steps = b.isFinalPhase ? 3 : 2;
        for (let k = 0; k < steps; k++) {
          const frac = (k + 0.5) / steps;
          const vx = (Math.sin(a0) * (1 - frac) + Math.sin(a1) * frac) * spd;
          const vy = (Math.cos(a0) * (1 - frac) + Math.cos(a1) * frac) * spd;
          shots.push({
            x: b.x + vx * 0.08,
            y: b.y + vy * 0.08,
            r: 4.3,
            vx,
            vy,
            hostile: true,
            color: '#9effc8',
          });
        }
      }
      sound.effect('volley');
      b.fireIn = 1.45;
      return;
    }

    if (spec === 'blink') {
      b.blink = {
        time: 0,
        toX: w * (b.x < w * 0.5 ? 0.72 + Math.random() * 0.14 : 0.14 + Math.random() * 0.14),
        toY: Math.max(96, h * (0.18 + Math.random() * 0.16)),
      };
      b.blinkChain = b.isFinalPhase ? 1 : 0;
      b.fireIn = 1.65;
      return;
    }
    if (spec === 'gravity') {
      b.gravityWarn = 0.85;
      b.ringTimer = 0.1;
      b.fireIn = 1.9;
      return;
    }
    if (spec === 'crossBeam') {
      b.crossBeam = true;
      b.twinBeam = false;
      b.beamAngle = Math.PI / 4;
      b.beamSweep = (b.volley % 2 ? 1 : -1) * (b.isFinalPhase ? 0.92 : 0.65);
      b.beamWarn = 1.05;
      b.fireIn = 1.95;
      return;
    }
    if (spec === 'clusterRain') {
      const shells = b.isFinalPhase ? 4 : 3;
      const spd = Math.min(185, 136 + b.rank * 5);
      for (let i = 0; i < shells; i++) {
        const a = ((i - (shells - 1) / 2) / Math.max(1, shells - 1)) * 0.72;
        const vx = Math.sin(a) * spd;
        const vy = Math.cos(a) * spd;
        const fuse = 1.2 + (i % 2) * 0.24;
        shots.push({
          x: b.x + Math.sin(a) * 28,
          y: b.y + 20,
          r: 7.4,
          vx,
          vy,
          hostile: true,
          cluster: true,
          clusterFuse: fuse,
          clusterMaxFuse: fuse,
          clusterAngle: Math.atan2(vx, vy),
          clusterCount: b.isFinalPhase ? 7 : 6,
          color: '#ffaa54',
        });
      }
      sound.effect('cluster');
      b.fireIn = 1.65;
      return;
    }
    if (spec === 'waveCurtain') {
      const cols = b.isFinalPhase ? 7 : 5;
      const spd = Math.min(205, 148 + b.rank * 5);
      for (let i = 0; i < cols; i++) {
        const off = (i - (cols - 1) / 2) * 0.24;
        shots.push({
          x: b.x + off * 90,
          y: b.y + 18,
          r: 4.5,
          vx: Math.sin(off) * spd * 0.4,
          vy: spd,
          waveAmp: 82,
          waveFreq: 5.2,
          wavePhase: i * 0.85,
          age: 0,
          hostile: true,
          color: '#7ef2e6',
        });
      }
      sound.effect('volley');
      b.fireIn = 1.4;
      return;
    }
    if (spec === 'swarmSurge') {
      const count = b.isFinalPhase ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const ang = ((i - (count - 1) / 2) / Math.max(1, count - 1)) * 0.85;
        enemies.push(
          createEnemy('swarmer', b.x + Math.sin(ang) * 32, b.y + 24, b.rank + 1, {
            dir: i % 2 ? 1 : -1,
            vx: Math.sin(ang) * 145,
            vy: 155,
          }),
        );
      }
      sound.effect('volley');
      b.fireIn = 1.55;
      return;
    }
    if (spec === 'escortWave') {
      // Carrier deploys a synchronized laser-tethered pair or sniper wing!
      const p1 = createEnemy('prism', w * 0.26, b.y + 26, b.rank + 1, {
        tethered: true,
        tetherWarmup: 0.9,
        cruise: 74,
        fireIn: 99,
      });
      const p2 = createEnemy('prism', w * 0.74, b.y + 26, b.rank + 1, {
        tethered: true,
        tetherWarmup: 0.9,
        cruise: 74,
        fireIn: 99,
      });
      p1.linkPartner = p2;
      p2.linkedBy = p1;
      enemies.push(p1, p2);
      sound.effect('volley');
      b.fireIn = 1.75;
      return;
    }
    if (spec === 'dive') {
      b.dive = {
        time: 0,
        fromX: b.x / w,
        fromY: b.y / h,
        toX: Math.max(0.14, Math.min(0.86, player.x / w)),
        toY: Math.max(0.42, Math.min(0.68, player.y / h)),
      };
      // Scythe Phase 2 unleashes a fierce 3-hit Zig-Zag Blade Frenzy!
      b.diveChain = b.chassis === 'scythe' && b.isFinalPhase ? 2 : b.isFinalPhase ? 1 : 0;
      b.diveWakeTick = 0.08;
      b.fireIn = 1.55;
      sound.effect('dash');
      return;
    }
    if (spec === 'beam') {
      b.crossBeam = false;
      b.coronaBeam = false;
      const hasBothPods = liveParts.filter((p) => p.role === 'turret').length >= 2;
      b.twinBeam = b.phase >= 2 && (hasBothPods || b.isFinalPhase);
      if (b.twinBeam) {
        // Twin scissor beams: either sweep inward from full horizontal flanks or outward to horizontal!
        const inward = b.volley % 2 === 0;
        b.beamAngle = 0;
        b.beamSpread = inward ? Math.PI * 0.47 : 0.24;
        b.beamSweep = inward ? -0.82 : 0.82;
      } else {
        // Dramatic single full-horizon sweep (-84 deg -> +84 deg or reverse!)
        const leftToRight = b.volley % 2 === 0;
        b.beamAngle = leftToRight ? -Math.PI * 0.47 : Math.PI * 0.47;
        b.beamSweep = leftToRight ? 1.66 : -1.66;
      }
      b.beamWarn = 1.05;
      b.fireIn = 1.8;
      return;
    }
    if (spec === 'minefield') {
      const mines = Math.min(4, Math.max(0, 4 - activeMines));
      for (let i = 0; i < mines; i++) {
        const mx = w * (0.18 + (i / Math.max(1, mines - 1)) * 0.64);
        enemies.push(
          createEnemy('mine', mx, b.y + 34 + (i % 2) * 20, b.rank + 1, {
            threat: 1 + Math.min(0.35, b.rank * 0.06),
            fuse: 3.8 + (i % 2) * 0.5,
          }),
        );
      }
      b.fireIn = 1.5;
      sound.effect('volley');
      return;
    }
    if (spec === 'barrage') {
      const spd = Math.min(230, 160 + b.rank * 6);
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3 + Math.min(1, pressure); k++) {
          const a = b.aim + side * (0.16 + k * 0.13);
          shots.push({
            x: b.x + side * 24,
            y: b.y + 18,
            r: 4.3,
            vx: Math.sin(a) * (spd * (0.86 + k * 0.06)),
            vy: Math.cos(a) * (spd * (0.86 + k * 0.06)),
            hostile: true,
            color: b.palette.light,
          });
        }
      }
      b.fireIn = 1.45;
      sound.effect('volley');
      return;
    }
    if (spec === 'ringburst') {
      b.ringQueue = 2 + Math.min(1, pressure);
      b.ringTimer = 0.05;
      b.fireIn = 1.85;
      return;
    }
  }

  const velocity = Math.min(235, 152 + Math.min(45, b.rank * 7) + pressure * 12);
  const bulletColor = b.palette.bullet;
  function fire(x, y, angle, spd = velocity, color = bulletColor) {
    shots.push({
      x,
      y,
      r: 4.3,
      vx: Math.sin(angle) * spd,
      vy: Math.cos(angle) * spd,
      hostile: true,
      color,
    });
  }

  // 10 Bespoke Archetype Primary Volleys (color-coded: cyan/teal = geometric fixed pattern, crimson/gold = aimed threat!)
  if (b.chassis === 'catamaran') {
    // Fortress broadside: alternating twin pontoon plasma walls + central aimed lance
    for (const side of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        fire(b.x + side * 34, b.y + 22, k * 0.22 + side * 0.06, velocity * 0.9, '#7ef2e6');
      }
    }
    fire(b.x, b.y + 14, b.aim, velocity * 1.15, '#ff8a5c');
  } else if (b.chassis === 'scythe') {
    // Aggressive dogfighter: fast aimed V-saber burst + flanking wing darts
    for (const off of [-0.28, -0.1, 0.1, 0.28]) {
      fire(b.x, b.y + 18, b.aim + off, velocity * (Math.abs(off) < 0.15 ? 1.16 : 0.96), '#ff6e7a');
    }
  } else if (b.chassis === 'citadel') {
    // Geometric Danmaku: counter-rotating dual-color flower spiral + aimed center pulse
    const petals = Math.min(16, 10 + pressure * 2);
    const dir = b.volley % 2 === 0 ? 1 : -1;
    const opening = Math.sin(b.volley * 0.72) * 0.82 * dir;
    for (let i = 0; i < petals; i++) {
      const angle = (i / petals - 0.5) * TAU + dir * b.volley * 0.14;
      if (Math.abs(angle - opening) > 0.42) fire(b.x, b.y + 10, angle, velocity * 0.88, '#7ef2e6');
    }
    fire(b.x, b.y + 14, b.aim, velocity * 1.12, '#ffbe78');
  } else if (b.chassis === 'monolith') {
    // Precision geometric prism triangulations: fast 3-shot aimed burst + side prism splits
    for (const k of [0.92, 1.08]) {
      fire(b.x, b.y + 24, b.aim - 0.18, velocity * k, '#cfa6ff');
      fire(b.x, b.y + 24, b.aim, velocity * (k + 0.08), '#fff0c2');
      fire(b.x, b.y + 24, b.aim + 0.18, velocity * k, '#cfa6ff');
    }
  } else if (b.chassis === 'carrier') {
    // Rolling flak broadside across flight deck
    const cols = 5 + Math.min(2, pressure);
    for (let i = 0; i < cols; i++) {
      const lx = b.x + ((i / (cols - 1)) - 0.5) * 94;
      fire(lx, b.y + 22, ((i / (cols - 1)) - 0.5) * 0.34, velocity * (0.82 + (i % 2) * 0.14), '#ffca6b');
    }
  } else if (b.chassis === 'eclipse') {
    // Collapsing Star-Ring: bullets fly out, pause briefly mid-air, then surge toward player!
    const count = 8 + pressure * 2;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + b.volley * 0.25;
      shots.push({
        x: b.x + Math.sin(a) * 18,
        y: b.y + Math.cos(a) * 18,
        r: 4.5,
        vx: Math.sin(a) * 115,
        vy: Math.cos(a) * 115,
        starPause: 0.55,
        starHold: 0.42,
        starSpeed: velocity * 1.05,
        hostile: true,
        color: '#ffe18c',
      });
    }
  } else if (b.chassis === 'kraken') {
    // Whipping tentacle cross-stream from live tentacles + core ink spray
    const liveArms = liveParts.filter((p) => p.tentacle);
    for (const arm of liveArms) {
      const a = Math.atan2(player.x - arm.x, Math.max(70, player.y - arm.y));
      fire(arm.x, arm.y + 8, a, velocity * 0.96, '#ff9866');
    }
    for (const off of [-0.36, 0, 0.36]) fire(b.x, b.y + 22, off, velocity * 0.88, '#7ef2e6');
  } else if (b.chassis === 'seraph') {
    // Graceful curving angelic feather arcs from both wings!
    const feathers = 4 + Math.min(2, pressure);
    for (const side of [-1, 1]) {
      for (let i = 0; i < feathers; i++) {
        const a = side * (0.28 + i * 0.16);
        shots.push({
          x: b.x + side * 26,
          y: b.y + 8,
          r: 4.2,
          vx: Math.sin(a) * velocity * 0.88,
          vy: Math.cos(a) * velocity * 0.88,
          curveRate: -side * 0.52,
          hostile: true,
          color: i % 2 === 0 ? '#ffe89c' : '#9effef',
        });
      }
    }
  } else if (b.chassis === 'leviathan') {
    // Dual opposing undulating sine-wave ocean currents!
    const count = 5 + (b.isFinalPhase ? 2 : 0);
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 0.25;
      shots.push({
        x: b.x + off * 78,
        y: b.y + 18,
        r: 4.4,
        vx: Math.sin(off) * velocity * 0.32,
        vy: velocity * 0.9,
        waveAmp: 74,
        waveFreq: 5.0,
        wavePhase: i * 1.05 + b.volley,
        age: 0,
        hostile: true,
        color: i % 2 === 0 ? '#7ef2e6' : '#c8a6ff',
      });
    }
  } else if (b.chassis === 'bastion') {
    // Aegis Fortress: disciplined twin heavy broadsides + staggered center flak
    for (const side of [-1, 1]) {
      for (const off of [-0.14, 0, 0.14]) {
        fire(b.x + side * 38, b.y + 24, off + side * 0.12, velocity * 0.9, '#ffbe78');
      }
    }
    fire(b.x, b.y + 22, b.aim, velocity * 1.12, '#8cf5ff');
  } else if (b.chassis === 'valkyrie') {
    // Tempest Ace: high-precision twin ace burst + flanking plasma needles
    for (const off of [-0.08, 0.08]) fire(b.x, b.y + 26, b.aim + off, velocity * 1.18, '#9bf3f7');
    for (const side of [-1, 1]) fire(b.x + side * 34, b.y + 16, b.aim + side * 0.24, velocity * 0.98, '#ff8a66');
  } else {
    // Hive Brood: alternating bio-cluster fan + swarm pod hatchlings
    for (let i = -2; i <= 2; i++) fire(b.x, b.y + 18, i * 0.26 + Math.sin(b.volley) * 0.1, velocity * 0.92, '#9effc8');
    fire(b.x, b.y + 20, b.aim, velocity * 1.1, '#ffb06b');
  }

  // Subsystems fire dynamically (1 subsystem in Phase 1, up to 2 simultaneous subsystems in Phase 2+!)
  if (liveParts.length > 0) {
    const subBudget = b.phase >= 2 ? Math.min(2, liveParts.length) : 1;
    for (let si = 0; si < subBudget; si++) {
      const activeSub = liveParts[(b.volley + si) % liveParts.length];
      if (!activeSub || activeSub.role === 'flak') continue;
      const pAim = Math.atan2(player.x - activeSub.x, Math.max(60, player.y - activeSub.y));
      if (activeSub.role === 'turret') fire(activeSub.x, activeSub.y + 12, pAim, velocity * 1.08);
      else if (activeSub.role === 'pylon') fire(activeSub.x, activeSub.y + 10, pAim, velocity * 0.94, '#ffd287');
      else if (activeSub.role === 'prism') {
        fire(activeSub.x, activeSub.y, pAim - 0.12, velocity * 1.02, b.palette.light);
        fire(activeSub.x, activeSub.y, pAim + 0.12, velocity * 1.02, b.palette.light);
      } else if (activeSub.role === 'tesla' && !(activeSub.zapLock > 0)) {
        activeSub.zapAngles = [pAim - 0.26, pAim, pAim + 0.26];
        activeSub.zapLock = 0.48;
        sound.effect('sniperLock');
      } else if (activeSub.role === 'mortar') {
        const vx = Math.sin(pAim * 0.65) * 158;
        const vy = Math.cos(pAim * 0.65) * 158;
        shots.push({
          x: activeSub.x,
          y: activeSub.y + 12,
          r: 6.8,
          vx,
          vy,
          hostile: true,
          cluster: true,
          clusterFuse: 1.15,
          clusterMaxFuse: 1.15,
          clusterAngle: Math.atan2(vx, vy),
          clusterCount: b.isFinalPhase ? 8 : 6,
          color: '#ffb05c',
        });
        sound.effect('cluster');
      } else if (activeSub.role === 'lance' && !(activeSub.aimLock > 0)) {
        activeSub.aimAngle = Math.max(-0.9, Math.min(0.9, pAim));
        activeSub.aimLock = 0.5;
        sound.effect('sniperLock');
      } else if (activeSub.role === 'bay' && activeMines < 3 && b.volley % 2 === 0) {
        enemies.push(createEnemy('mine', activeSub.x, activeSub.y + 14, b.rank, { threat: 1.1, fuse: 3.6 }));
      }
    }
  }

  b.volley++;
  const baseInterval = Math.max(0.82, 1.24 - Math.min(0.36, b.rank * 0.04));
  const finalRate = b.isFinalPhase ? (b.maxPhases === 2 ? 0.74 : 0.8) : 1;
  b.fireIn = (0.42 + (baseInterval - 0.3) / (1 + pressure * 0.14)) * finalRate;
  sound.effect('volley');
}

export function drawBoss(ctx, b, w, h) {
  renderBoss(ctx, b, w, h, { aliveBossParts, hasActivePylons, getBossLaserTethers });
}
