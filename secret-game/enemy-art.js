const TAU = Math.PI * 2;
const INK = '#0b1220';
const PAPER = '#f6eedc';

const SECTOR_ACCENTS = [
  null,
  { hi: '#d8dfe8', mid: '#8490a3', lo: '#38404d' }, // Titan Wreck (Derelict Interior)
  { hi: '#f28b63', mid: '#d95b3b', lo: '#752928' }, // Caldera
  { hi: '#ffb870', mid: '#d46632', lo: '#572016' }, // Pyre Hulk (Meltdown Ship Interior)
  { hi: '#d6a6eb', mid: '#a869c9', lo: '#4e2f70' }, // Opal
  { hi: '#f0b975', mid: '#cc7f3e', lo: '#6b3b24' }, // Eclipse
  { hi: '#8cf0e0', mid: '#44b5a9', lo: '#1d545c' }, // Astral Rift
  { hi: '#a8dfff', mid: '#639fd1', lo: '#2b4f78' }, // Cryo
  { hi: '#dfb278', mid: '#b07b42', lo: '#573a24' }, // Graveyard
  { hi: '#ff8a96', mid: '#d4445c', lo: '#631d32' }, // Event Horizon
];

function poly(ctx, pts, fill, stroke = INK, lw = 2.0) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

// Reusable high-voltage jagged lightning bolt renderer (used by Tesla Orb, Boss Tesla coils & Bastion Tesla Storm!)
export function drawElectricBolt(ctx, x1, y1, x2, y2, width = 4, alpha = 1, seed = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const segs = Math.max(6, Math.min(22, Math.floor(len / 34)));

  const pts = [[x1, y1]];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const jitter = Math.sin(seed * 41 + i * 12.7) * Math.cos(seed * 23 + i * 7.3) * (12 + width * 1.4);
    pts.push([x1 + dx * t + nx * jitter, y1 + dy * t + ny * jitter]);
  }
  pts.push([x2, y2]);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer electric cyan plasma halo
  ctx.strokeStyle = `rgba(92, 224, 255, ${0.42 * alpha})`;
  ctx.lineWidth = width * 3.4;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();

  // Mid bright electric blue-cyan core
  ctx.strokeStyle = `rgba(168, 246, 255, ${0.86 * alpha})`;
  ctx.lineWidth = width * 1.45;
  ctx.stroke();

  // Blinding white lightning filament
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.lineWidth = Math.max(1.4, width * 0.55);
  ctx.stroke();

  // Branching miniature high-voltage side forks!
  ctx.strokeStyle = `rgba(176, 248, 255, ${0.72 * alpha})`;
  ctx.lineWidth = Math.max(1, width * 0.42);
  for (let i = 2; i < pts.length - 1; i += 3) {
    const [bx, by] = pts[i];
    const side = i % 2 === 0 ? 1 : -1;
    const blen = 18 + ((i * 13) % 20);
    const ex = bx + (dx / len) * blen * 0.65 + nx * side * blen * 0.75;
    const ey = by + (dy / len) * blen * 0.65 + ny * side * blen * 0.75;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo((bx + ex) * 0.5 + nx * side * 6, (by + ey) * 0.5 + ny * side * 6);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }
  ctx.restore();
}

// Reusable crisp energy laser beam renderer (for Sniper, Railgunner, Boss Rail-Lance, Valkyrie Razor Cross, Monolith Mirages!)
export function drawEnergyBeam(ctx, x1, y1, x2, y2, hw = 7, color = '#ff5468', alpha = 1) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);
  ctx.globalCompositeOperation = 'lighter';

  // Outer bloom
  ctx.globalAlpha = 0.34 * alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, -hw * 2.1, len, hw * 4.2);

  // Mid plasma sheath
  ctx.globalAlpha = 0.82 * alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, -hw * 0.95, len, hw * 1.9);

  // Blinding white-hot core
  ctx.globalAlpha = 0.98 * alpha;
  ctx.fillStyle = '#fffef8';
  ctx.fillRect(0, -Math.max(1.8, hw * 0.42), len, Math.max(3.6, hw * 0.84));

  // Crisp muzzle flare star at beam origin
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, hw * 2.8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, hw * 2.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

const gradCacheByCtx = new WeakMap();
function grad(ctx, hi, mid, lo, exhaust = false) {
  let map = gradCacheByCtx.get(ctx);
  if (!map) {
    map = new Map();
    gradCacheByCtx.set(ctx, map);
  }
  const key = `${hi}|${mid}|${lo}|${exhaust}`;
  let g = map.get(key);
  if (!g) {
    g = exhaust ? ctx.createLinearGradient(0, 0, 0, -1) : ctx.createLinearGradient(-18, -18, 18, 18);
    g.addColorStop(0, hi);
    if (exhaust) {
      g.addColorStop(0.36, mid);
    } else {
      g.addColorStop(0.31, mid);
      g.addColorStop(0.39, hi);
      g.addColorStop(0.41, mid);
      g.addColorStop(0.62, mid);
      g.addColorStop(0.65, lo);
      g.addColorStop(0.84, mid);
    }
    g.addColorStop(1, lo);
    map.set(key, g);
  }
  return g;
}

function flame(ctx, x, y, w, len, col, age) {
  const f = 0.8 + 0.2 * Math.sin((age || 0) * 34 + x);
  const L = len * f * 1.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, L);
  ctx.fillStyle = grad(ctx, '#fffeed', col, col + '00', true);
  ctx.beginPath();
  ctx.moveTo(-0.55, 0.1);
  ctx.quadraticCurveTo(-0.32, -0.6, 0, -1);
  ctx.quadraticCurveTo(0.32, -0.6, 0.55, 0.1);
  ctx.fill();
  ctx.fillStyle = '#fff9e8';
  ctx.beginPath();
  ctx.moveTo(-0.26, 0);
  ctx.lineTo(0, -0.52);
  ctx.lineTo(0.26, 0);
  ctx.fill();
  ctx.restore();
}

function visor(ctx, x, y, w, h, col) {
  poly(
    ctx,
    [
      [x - w * 0.5, y - h * 0.35],
      [x, y - h * 0.65],
      [x + w * 0.5, y - h * 0.35],
      [x + w * 0.34, y + h * 0.55],
      [x - w * 0.34, y + h * 0.55],
    ],
    INK,
    null,
    0,
  );
  poly(
    ctx,
    [
      [x - w * 0.36, y - h * 0.2],
      [x, y - h * 0.42],
      [x + w * 0.36, y - h * 0.2],
      [x + w * 0.24, y + h * 0.34],
      [x - w * 0.24, y + h * 0.34],
    ],
    col,
    null,
    0,
  );
  ctx.fillStyle = '#fffcec';
  ctx.fillRect(x - w * 0.16, y - h * 0.16, w * 0.32, h * 0.29);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.22, y - h * 0.16);
  ctx.lineTo(x - w * 0.02, y - h * 0.24);
  ctx.lineTo(x - w * 0.12, y + h * 0.18);
  ctx.closePath();
  ctx.fill();
}

function hazard(ctx, x, y, w, h, col = '#f5be58') {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#151c29';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = col;
  for (let sx = x - h; sx < x + w + h; sx += 5.5) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + 2.8, y + h);
    ctx.lineTo(sx + 2.8 + h * 0.7, y);
    ctx.lineTo(sx + h * 0.7, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Mirror the cheek plates and wing inlays once when the module loads.
function pair(path) {
  const panel = new Path2D(path);
  const panels = new Path2D(panel);
  panels.addPath(panel, new DOMMatrix().scale(-1, 1));
  return panels;
}

const trim = {
  raider: [
    ['#5a2034', pair('M4 -9 9 -4 18 -8 13 4 7 10 4 7Z')],
    ['#ffcdbc', pair('M8 -5 19 -11 15 -4 10 0Z')],
    ['#8c3750', pair('M19 -10 21 -12 18 5 12 9 16 1Z')],
    ['#ffeec7', pair('M20 -10 21 -11 18 2 17 3Z M5 -9 8 -7 8 -4 4 -6Z')],
  ],
  kite: [
    ['#582243', pair('M4 -3 12 -13 15 -4 11 7 5 10Z')],
    ['#ffe0ee', pair('M7 -6 12 -16 13 -10 9 -3Z M16 -6 19 0 15 4Z')],
    ['#ff75aa', pair('M10 0 13 -5 12 2 8 6Z')],
  ],
  lancer: [
    [INK, pair('M4 -10 8 -14 12 -7 8 9 5 16Z')],
    [PAPER, pair('M8 -10 14 -16 11 -4 8 4Z M5 7 7 4 4 16Z')],
    ['#ff973a', pair('M6 -9 8 -10 7 -2 5 1Z')],
  ],
  gunship: [
    [INK, pair('M9 -8 15 -16 22 -9 23 10 15 17 10 8Z')],
    ['#773747', pair('M12 -6 16 -12 20 -8 20 3 13 5Z')],
    ['#ffc292', pair('M11 -6 15 -14 22 -9 17 -9 13 -3Z')],
    [PAPER, pair('M15 -12 20 -10 16 -5 14 -5Z')],
    ['#ff9850', pair('M15 11 20 9 18 13 16 14Z')],
  ],
};

function flightTrim(ctx, kind) {
  for (const [color, path] of trim[kind]) {
    ctx.fillStyle = color;
    ctx.fill(path);
  }
}

function drawFoeBody(ctx, e, sectorIndex, flashPass = false) {
  const sec = SECTOR_ACCENTS[sectorIndex % SECTOR_ACCENTS.length];
  const age = e.age || 0;
  const charge = e.fireIn < 0.6 && e.fireIn >= 0 && e.kind !== 'courier' ? 1 - e.fireIn / 0.6 : 0;

  // When flashPass is true, paint ONLY the exact ship silhouette in crisp cream-white (no ugly circle!)
  const fPoly = (pts, fill, stroke = INK, lw = 2) => {
    if (flashPass) return poly(ctx, pts, '#fff5de', '#fff5de', Math.max(0.8, lw * 0.5));
    // Dark outer keyline against bright worlds, with a thin lip of reflected light.
    poly(ctx, pts, fill, stroke, lw + 0.5);
    ctx.lineWidth = 0.65;
    ctx.strokeStyle = '#fff0d856';
    ctx.stroke();
  };
  const fGrad = (hi, mid, lo, useSec = true) =>
    flashPass ? '#fff5de' : useSec && sec ? grad(ctx, sec.hi, sec.mid, sec.lo) : grad(ctx, hi, mid, lo);

  if (e.kind === 'raider') {
    if (!flashPass) {
      flame(ctx, -6, -10, 5, 12, '#ff7649', age);
      flame(ctx, 6, -10, 5, 12, '#ff7649', age);
    }
    fPoly([[-23,-15],[-11,-8],[-7,-13],[0,-10],[7,-13],[11,-8],[23,-15],
      [20,5],[12,13],[9,6],[5,11],[0,21],[-5,11],[-9,6],[-12,13],[-20,5]],
      fGrad('#ffb674', '#fa5344', '#811738'));
    if (flashPass) return;
    flightTrim(ctx, e.kind);
    poly(ctx, [[0,-8],[6,1],[0,15],[-6,1]], '#451831', INK, 1);
    visor(ctx, 0, 2, 13, 8, charge > 0 ? '#fff5dc' : '#ffb553');
  } else if (e.kind === 'kite') {
    if (!flashPass) flame(ctx, 0, -14, 6, 14, '#ff779a', age);
    fPoly([[0,21],[-9,12],[-21,2],[-12,-19],[-6,-7],[0,-17],[6,-7],[12,-19],
      [21,2],[9,12]], fGrad('#ffbfce', '#fc669d', '#6d2859'));
    if (flashPass) return;
    flightTrim(ctx, e.kind);
    poly(ctx, [[0,-9],[6,1],[0,16],[-6,1]], '#68234d', INK, 1.3);
    visor(ctx, 0, 2, 9, 10, charge > 0 ? '#fff8e0' : '#ffcc88');
  } else if (e.kind === 'lancer') {
    const diving = e.locked && e.fireIn <= 0;
    if (!flashPass) {
      const jet = diving ? '#ffe6a8' : '#ff9a62';
      flame(ctx, -6, -10, 5, diving ? 26 : 14, jet, age);
      flame(ctx, 6, -10, 5, diving ? 26 : 14, jet, age);
    }
    fPoly([[0,27],[-7,12],[-16,-19],[-7,-11],[0,-21],[7,-11],[16,-19],[7,12]],
      fGrad('#ffc580', '#ff893c', '#9c2730'));
    if (flashPass) return;
    flightTrim(ctx, e.kind);
    poly(ctx, [[0,21],[-5,2],[0,-15],[5,2]], '#522039', INK, 1.1);
    visor(ctx, 0, 2, 8, 12, diving ? '#ffffff' : '#ffdf8a');
  } else if (e.kind === 'gunship') {
    if (!flashPass) {
      flame(ctx, -14, -15, 7, 14, '#ff8e59', age);
      flame(ctx, 14, -15, 7, 14, '#ff8e59', age);
    }
    fPoly([[-24,-10],[-15,-18],[-7,-12],[0,-17],[7,-12],[15,-18],[24,-10],
      [26,9],[16,19],[9,9],[5,12],[3,20],[-3,20],[-5,12],[-9,9],[-16,19],[-26,9]],
      fGrad('#ffb478', '#db6343', '#691f37'));
    if (flashPass) return;
    flightTrim(ctx, e.kind);
    hazard(ctx, -20, 5, 8, 3.5);
    hazard(ctx, 12, 5, 8, 3.5);
    poly(ctx, [[0,-12],[9,-5],[6,5],[0,15],[-6,5],[-9,-5]], '#50283b', INK, 1.25);
    visor(ctx, 0, -2, 15, 9, charge > 0 ? '#fff6dc' : '#ffad69');
    ctx.fillStyle = '#ffad62';
    ctx.fillRect(-2, 6, 4, 2);
  } else if (e.kind === 'prism') {
    if (!flashPass) {
      ctx.save();
      ctx.rotate(-age * 1.8);
      ctx.strokeStyle = 'rgba(218, 186, 255, 0.55)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.arc(0, 0, 22, -0.32, 0.32);
        ctx.stroke();
      }
      ctx.restore();
    }
    fPoly([[0, -21], [18, -7], [18, 7], [0, 21], [-18, 7], [-18, -7]], fGrad('#c9b4f5', '#8f76cc', '#3f3169', false), INK, 2.2);
    if (flashPass) return;
    poly(ctx, [[0, -21], [18, -7], [18, 7], [0, 21]], 'rgba(18, 14, 40, 0.28)', null, 0);
    poly(ctx, [[0, -14], [11, -5], [11, 5], [0, 14], [-11, 5], [-11, -5]], '#302454', INK, 1.4);
    poly(ctx, [[0, -16], [-11, -6], [-4, -4]], 'rgba(255,255,255,0.65)', null, 0);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 6);
      poly(ctx, [[0,-16],[4,-12],[0,-7],[-2,-12]], i % 2 ? '#b988ff' : '#f4dfff', null);
      ctx.restore();
    }
    ctx.fillStyle = charge > 0 ? '#ffffff' : '#e6d6ff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5 + charge * 3, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'minelayer') {
    if (!flashPass) {
      flame(ctx, -10, -16, 6, 10, '#ffbe78', age);
      flame(ctx, 10, -16, 6, 10, '#ffbe78', age);
    }
    fPoly([[-23, -8], [-11, -17], [11, -17], [23, -8], [21, 13], [9, 19], [-9, 19], [-21, 13]], fGrad('#a3b39c', '#768775', '#394542', false), INK, 2.3);
    if (flashPass) return;
    poly(ctx, [[-14, -5], [14, -5], [12, 11], [-12, 11]], '#2b3636', INK, 1.4);
    hazard(ctx, -11, 8, 22, 4, '#ffbe78');
    poly(ctx, [[-17, -4], [-12, -12], [-8, -10], [-14, -2]], PAPER, null, 0);
    poly(ctx, [[17, -4], [12, -12], [8, -10], [14, -2]], PAPER, null, 0);
    ctx.fillStyle = charge > 0 ? '#fff5cc' : '#ff8c47';
    ctx.beginPath();
    ctx.arc(0, 1, 4.8 + charge * 2.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'courier') {
    fPoly([[0, -20], [18, -10], [22, 4], [13, 17], [0, 21], [-13, 17], [-22, 4], [-18, -10]], fGrad('#fff0ad', '#e8bb54', '#7a5422', false), INK, 2.2);
    if (flashPass) return;
    poly(ctx, [[-12, -7], [12, -7], [13, 6], [0, 12], [-13, 6]], '#26424a', INK, 1.5);
    poly(ctx, [[-16, -8], [-8, -13], [-10, -5], [-16, -2]], PAPER, null, 0);
    poly(ctx, [[16, -8], [8, -13], [10, -5], [16, -2]], PAPER, null, 0);
    poly(ctx, [[0, -10], [7, 0], [0, 10], [-7, 0]], '#8cf5e8', INK, 1.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'vanguard') {
    if (!flashPass) {
      flame(ctx, -12, -18, 6, 11, '#79e3d5', age);
      flame(ctx, 12, -18, 6, 11, '#79e3d5', age);
    }
    fPoly([[-25, -8], [-15, -19], [15, -19], [25, -8], [23, 15], [11, 21], [-11, 21], [-23, 15]], fGrad('#84acc9', '#4d7396', '#21344d', false), INK, 2.4);
    if (flashPass) return;
    poly(ctx, [[-16, -6], [16, -6], [14, 12], [-14, 12]], '#1e2e45', INK, 1.5);
    poly(ctx, [[-20, -6], [-12, -14], [-6, -12], [-15, -3]], PAPER, null, 0);
    poly(ctx, [[20, -6], [12, -14], [6, -12], [15, -3]], PAPER, null, 0);
    poly(ctx, [[-19, 10], [-9, 16], [-11, 19], [-21, 13]], '#8cf5e8', INK, 1);
    poly(ctx, [[19, 10], [9, 16], [11, 19], [21, 13]], '#8cf5e8', INK, 1);
    poly(ctx, [[-14,3],[0,10],[14,3],[10,12],[0,17],[-10,12]], '#558fa8', INK, 1.2);
    poly(ctx, [[-10,7],[0,11],[10,7],[0,14]], '#92fff5', null);
    visor(ctx, 0, 0, 16, 9, '#8cf5ff');
  } else if (e.kind === 'swarmpod') {
    const pulse = 0.55 + 0.45 * Math.sin(age * 10);
    fPoly([[0, -22], [20, -11], [20, 11], [0, 22], [-20, 11], [-20, -11]], fGrad('#a87fb8', '#754f85', '#342145', false), INK, 2.3);
    if (flashPass) return;
    poly(ctx, [[0, -14], [12, -7], [12, 7], [0, 14], [-12, 7], [-12, -7]], '#261736', INK, 1.4);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + Math.PI / 4;
      ctx.fillStyle = `rgba(255, 148, 84, ${0.65 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 2.6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffb870';
    ctx.beginPath();
    ctx.arc(0, 0, 5 + pulse * 2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'swarmer') {
    if (!flashPass) flame(ctx, 0, -12, 4, 9, '#ff9866', age);
    fPoly([[0, 15], [-12, -4], [0, -14], [12, -4]], fGrad('#ffb88a', '#ff7a52', '#6b2638', false), INK, 1.8);
    if (flashPass) return;
    poly(ctx, [[0, 8], [-5, -2], [0, -7], [5, -2]], '#3d1929', null, 0);
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(0, 2, 2.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'sniper') {
    if (!flashPass) flame(ctx, 0, -20, 5, 12, '#ff6878', age);
    fPoly(
      [
        [0, 26],
        [-7, 13],
        [-19, -8],
        [-13, -19],
        [-4, -10],
        [0, -23],
        [4, -10],
        [13, -19],
        [19, -8],
        [7, 13],
      ],
      fGrad('#eb7885', '#c44154', '#4a1b2b', false),
      INK,
      2.2,
    );
    if (flashPass) return;
    poly(ctx, [[-6, 4], [-3, 4], [-2.5, 24], [-5.5, 22]], '#2c1724', INK, 1.1);
    poly(ctx, [[3, 4], [6, 4], [5.5, 22], [2.5, 24]], '#2c1724', INK, 1.1);
    poly(ctx, [[-15, -9], [-11, -15], [-9, -6], [-13, -4]], PAPER, null, 0);
    poly(ctx, [[15, -9], [11, -15], [9, -6], [13, -4]], PAPER, null, 0);
    const locked = (e.aimLock || 0) > 0;
    poly(ctx, [[0,-13],[8,-5],[5,4],[0,9],[-5,4],[-8,-5]], '#461229', INK, 1);
    ctx.fillStyle = '#ff8993';
    ctx.fillRect(-1, 7, 2, 13);
    ctx.fillStyle = locked ? '#ffffff' : '#ff5468';
    ctx.beginPath();
    ctx.arc(0, 2, locked ? 4.4 : 3.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'orbiter') {
    fPoly(
      [
        [0, -22],
        [7, -11],
        [16, -16],
        [11, -7],
        [22, 0],
        [11, 7],
        [16, 16],
        [7, 11],
        [0, 22],
        [-7, 11],
        [-16, 16],
        [-11, 7],
        [-22, 0],
        [-11, -7],
        [-16, -16],
        [-7, -11],
      ],
      fGrad('#8ef0ed', '#48adb2', '#1b3e4f', false),
      INK,
      2.1,
    );
    if (flashPass) return;
    ctx.fillStyle = '#182b3b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = charge > 0 ? '#ffffff' : '#ffbe78';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5 + charge * 2.5, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'bomber') {
    if (!flashPass) {
      flame(ctx, -16, -18, 7, 13, '#ffad54', age);
      flame(ctx, 16, -18, 7, 13, '#ffad54', age);
    }
    fPoly(
      [
        [-26, -14],
        [-13, -20],
        [-6, -10],
        [0, -17],
        [6, -10],
        [13, -20],
        [26, -14],
        [24, 16],
        [13, 20],
        [8, 12],
        [0, 19],
        [-8, 12],
        [-13, 20],
        [-24, 16],
      ],
      fGrad('#ebaa63', '#c47433', '#522c1d', false),
      INK,
      2.3,
    );
    if (flashPass) return;
    poly(ctx, [[-20, -10], [-12, -14], [-12, 12], [-20, 10]], '#3d2219', INK, 1.2);
    poly(ctx, [[20, -10], [12, -14], [12, 12], [20, 10]], '#3d2219', INK, 1.2);
    poly(ctx, [[-22, -11], [-14, -15], [-16, -7], [-22, -5]], PAPER, null, 0);
    poly(ctx, [[22, -11], [14, -15], [16, -7], [22, -5]], PAPER, null, 0);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 3, 7.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = charge > 0 ? '#fff2bd' : '#ff8c38';
    ctx.beginPath();
    ctx.arc(0, 3, 4.8 + charge * 2.4, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'phantom') {
    if (!flashPass) flame(ctx, 0, -19, 5, 13, '#c89eff', age);
    fPoly([[0, 25], [-8, 7], [-23, -14], [-9, -6], [0, -22], [9, -6], [23, -14], [8, 7]], fGrad('#b294f0', '#7054ba', '#231845', false), INK, 2.2);
    if (flashPass) return;
    poly(ctx, [[0, 15], [-5, 3], [0, -12], [5, 3]], '#1c1338', INK, 1.2);
    ctx.strokeStyle = '#e0c6ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, -11);
    ctx.lineTo(-8, 4);
    ctx.moveTo(20, -11);
    ctx.lineTo(8, 4);
    ctx.stroke();
    visor(ctx, 0, 2, 8, 7, '#e2c6ff');
  } else if (e.kind === 'healer') {
    ctx.save();
    ctx.rotate(age * 1.4);
    for (let i = 0; i < 3; i++) {
      ctx.rotate(TAU / 3);
      fPoly([[-5, -10], [5, -10], [8, -19], [0, -23], [-8, -19]], fGrad('#8ef0b8', '#46a374', '#1a4236', false), INK, 1.8);
    }
    ctx.restore();
    ctx.fillStyle = flashPass ? '#fff5de' : INK;
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, TAU);
    ctx.fill();
    if (flashPass) return;
    ctx.fillStyle = '#183d32';
    ctx.strokeStyle = '#8ef5b8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c8ffdf';
    ctx.fillRect(-2.6, -7.5, 5.2, 15);
    ctx.fillRect(-7.5, -2.6, 15, 5.2);
  } else if (e.kind === 'ace') {
    if (!flashPass) {
      flame(ctx, -9, -22, 6, 18, '#ffd56b', age);
      flame(ctx, 9, -22, 6, 18, '#ffd56b', age);
    }
    fPoly(
      [
        [0, 27],
        [9, 10],
        [27, 2],
        [23, -15],
        [11, -8],
        [7, -25],
        [0, -19],
        [-7, -25],
        [-11, -8],
        [-23, -15],
        [-27, 2],
        [-9, 10],
      ],
      fGrad('#ff7380', '#d13448', '#521426', false),
      INK,
      2.4,
    );
    if (flashPass) return;
    poly(ctx, [[-21, -9], [-10, -5], [-14, 4], [-23, 1]], '#ffd56b', INK, 1.2);
    poly(ctx, [[21, -9], [10, -5], [14, 4], [23, 1]], '#ffd56b', INK, 1.2);
    poly(ctx, [[0, 21], [-5, 4], [0, -13], [5, 4]], '#2b1020', INK, 1.2);
    poly(ctx, [[-19, -11], [-12, -8], [-15, -3], [-21, -6]], PAPER, null, 0);
    poly(ctx, [[19, -11], [12, -8], [15, -3], [21, -6]], PAPER, null, 0);
    visor(ctx, 0, 4, 9, 10, '#fff2b8');
  } else if (e.kind === 'dreadcourier') {
    if (!flashPass) {
      flame(ctx, -14, -21, 7, 13, '#79e3d5', age);
      flame(ctx, 14, -21, 7, 13, '#79e3d5', age);
    }
    fPoly([[-27, -14], [-14, -23], [14, -23], [27, -14], [27, 13], [14, 23], [-14, 23], [-27, 13]], fGrad('#fff0ad', '#e0ae3f', '#6b4719', false), INK, 2.5);
    if (flashPass) return;
    poly(ctx, [[-18, -9], [18, -9], [18, 11], [-18, 11]], '#2b3a42', INK, 1.6);
    poly(ctx, [[-22, -11], [-12, -18], [12, -18], [22, -11], [14, -12], [-14, -12]], PAPER, null, 0);
    hazard(ctx, -15, 13, 30, 4, '#ffe18c');
    poly(ctx, [[0, -8], [10, 1], [0, 10], [-10, 1]], '#79e3d5', INK, 1.4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 1, 3.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'volatile') {
    const pulse = 0.55 + 0.45 * Math.sin(age * 13);
    fPoly([[-16, -12], [-8, -19], [8, -19], [16, -12], [16, 12], [8, 19], [-8, 19], [-16, 12]], fGrad('#7d6458', '#4f3c36', '#261c1c', false), INK, 2.2);
    if (flashPass) return;
    hazard(ctx, -12, -13, 24, 4.5, '#ffbe5c');
    hazard(ctx, -12, 8.5, 24, 4.5, '#ffbe5c');
    ctx.fillStyle = INK;
    ctx.fillRect(-11, -6, 22, 12);
    ctx.fillStyle = `rgba(255, 128, 48, ${0.75 + pulse * 0.25})`;
    ctx.fillRect(-9, -4, 18, 8);
    ctx.fillStyle = '#fff5c8';
    ctx.fillRect(-5, -2, 10, 4);
  } else if (e.kind === 'shieldgen') {
    fPoly([[0, -22], [19, -11], [22, 0], [19, 11], [0, 22], [-19, 11], [-22, 0], [-19, -11]], fGrad('#58b4cc', '#2a6b82', '#122f3d', false), INK, 2.2);
    if (flashPass) return;
    for (const s of [-1, 1]) {
      poly(ctx, [[s * 6, -14], [s * 16, -7], [s * 16, 7], [s * 6, 14], [s * 10, 0]], '#163847', INK, 1.3);
    }
    poly(ctx, [[0, -10], [8, 0], [0, 10], [-8, 0]], '#8ef5ff', INK, 1.4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'gravmine') {
    ctx.save();
    ctx.rotate(age * 2.4);
    fPoly([[0, -19], [13, -13], [19, 0], [13, 13], [0, 19], [-13, 13], [-19, 0], [-13, -13]], fGrad('#8259ba', '#492e73', '#1c1033', false), INK, 2.2);
    ctx.restore();
    if (flashPass) return;
    ctx.fillStyle = '#090b16';
    ctx.strokeStyle = '#d89eff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0d4ff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.8 + 1.4 * Math.sin(age * 11), 0, TAU);
    ctx.fill();
  } else if (e.kind === 'turretbarge') {
    fPoly([[-27, -15], [27, -15], [29, 10], [19, 21], [-19, 21], [-29, 10]], fGrad('#94acc2', '#60758c', '#263447', false), INK, 2.4);
    if (flashPass) return;
    poly(ctx, [[-19, -9], [19, -9], [19, 12], [-19, 12]], '#263447', INK, 1.5);
    hazard(ctx, -22, -12, 44, 4, '#ffbe6b');
    poly(ctx, [[-24, -4], [-18, -4], [-18, 8], [-24, 8]], '#ffad6b', INK, 1.2);
    poly(ctx, [[18, -4], [24, -4], [24, 8], [18, 8]], '#ffad6b', INK, 1.2);
  } else if (e.kind === 'sawblade') {
    ctx.save();
    ctx.rotate(age * 9.5 * (e.dir || 1));
    const teeth = [];
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      const rad = i % 2 === 0 ? 23 : 13;
      teeth.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    fPoly(teeth, fGrad('#f5d2a4', '#d96b48', '#5e2330', false), INK, 2.0);
    if (!flashPass) {
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        ctx.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (flashPass) return;
    ctx.fillStyle = '#1b2234';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6870';
    ctx.beginPath();
    ctx.arc(0, 0, 4.6 + 1.2 * Math.sin(age * 16), 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'railgunner') {
    if (!flashPass) {
      flame(ctx, -11, -20, 6, 13, '#7ef2e6', age);
      flame(ctx, 11, -20, 6, 13, '#7ef2e6', age);
    }
    fPoly(
      [
        [-20, -19],
        [20, -19],
        [24, -4],
        [19, 25],
        [10, 25],
        [9, 6],
        [-9, 6],
        [-10, 25],
        [-19, 25],
        [-24, -4],
      ],
      fGrad('#9ec4d9', '#507d9c', '#21384f', false),
      INK,
      2.3,
    );
    if (flashPass) return;
    for (const s of [-1, 1]) {
      poly(ctx, [[s * 17, -14], [s * 20, -3], [s * 16, 22], [s * 13, 22]], PAPER, null, 0);
      ctx.fillStyle = (e.aimLock || 0) > 0 ? '#ffffff' : '#7ef2e6';
      ctx.fillRect(s > 0 ? 10 : -13, 2, 3, 20);
    }
    visor(ctx, 0, -7, 16, 8, (e.aimLock || 0) > 0 ? '#fff5c8' : '#7ef2e6');
  } else if (e.kind === 'teslaorb') {
    fPoly([[-17, -12], [17, -12], [20, 6], [11, 16], [-11, 16], [-20, 6]], fGrad('#73b2d9', '#35608a', '#172945', false), INK, 2.2);
    for (const s of [-1, 1]) {
      const cx = s * 11;
      if (flashPass) {
        ctx.fillStyle = '#fff5de';
        ctx.fillRect(cx - 4, -18, 8, 26);
        continue;
      }
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 4, -18, 8, 26);
      ctx.fillStyle = '#d99e52';
      ctx.fillRect(cx - 2.6, -15, 5.2, 21);
      ctx.fillStyle = '#9bf3f7';
      ctx.fillRect(cx - 4.5, -10, 9, 2.4);
      ctx.fillRect(cx - 4.5, -2, 9, 2.4);
      ctx.fillStyle = '#e4fcff';
      ctx.beginPath();
      ctx.arc(cx, -16, 4, 0, TAU);
      ctx.fill();
    }
    if (flashPass) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const j1 = Math.sin(age * 46 + e.x) * 4.5;
    const j2 = Math.cos(age * 52 + e.y) * 4.5;
    ctx.strokeStyle = 'rgba(116, 232, 255, 0.6)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-11, -16);
    ctx.lineTo(-3, -17 + j1);
    ctx.lineTo(4, -15 + j2);
    ctx.lineTo(11, -16);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = charge > 0 ? '#ffffff' : '#8cf5ff';
    ctx.beginPath();
    ctx.arc(0, 6, 4.2 + charge * 2.5, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'wallturret') {
    // TITAN WRECK Heavy Bulkhead Wall-Mounted Auto-Turret (bolted straight into left or right ship hull wall!)
    const side = e.wallSide || -1;
    const dir = side < 0 ? 1 : -1;
    // Heavy bolted steel wall bracket anchored into the bulkhead edge
    fPoly(
      [
        [-dir * 32, -22],
        [dir * 6, -18],
        [dir * 14, -10],
        [dir * 14, 10],
        [dir * 6, 18],
        [-dir * 32, 22],
      ],
      fGrad('#4f5c6e', '#2c3544', '#141923', false),
      INK,
      2.3,
    );
    if (flashPass) return;
    // Caution stripe plate + bolts on wall mount
    hazard(ctx, side < 0 ? -24 : 4, -16, 20, 5, '#e8a248');
    hazard(ctx, side < 0 ? -24 : 4, 11, 20, 5, '#e8a248');
    ctx.fillStyle = '#1b222e';
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rotating armored gun turret head pointing along e.turretAngle!
    ctx.save();
    ctx.rotate(e.turretAngle ?? (side < 0 ? 0.35 : Math.PI - 0.35));
    const isLaser = e.wallMode === 'laser';
    if (isLaser) {
      // Twin rail-laser emitter prongs + glowing crimson lens
      ctx.fillStyle = INK;
      ctx.fillRect(2, -7.5, 22, 5);
      ctx.fillRect(2, 2.5, 22, 5);
      ctx.fillStyle = '#9aa8ba';
      ctx.fillRect(4, -6.2, 18, 2.4);
      ctx.fillRect(4, 3.8, 18, 2.4);
      ctx.fillStyle = e.aimLock > 0 ? '#ffffff' : '#ff5e78';
      ctx.beginPath();
      ctx.arc(8, 0, 3.6, 0, TAU);
      ctx.fill();
    } else {
      // Twin heavy autocannon barrels
      ctx.fillStyle = INK;
      ctx.fillRect(2, -7, 23, 5.2);
      ctx.fillRect(2, 1.8, 23, 5.2);
      ctx.fillStyle = '#c2cedb';
      ctx.fillRect(4, -5.7, 19, 2.6);
      ctx.fillRect(4, 3.1, 19, 2.6);
    }
    // Turret dome cap + targeting sensor eye
    ctx.fillStyle = isLaser ? '#753345' : '#58667a';
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isLaser ? '#ff708c' : '#ffaa54';
    ctx.beginPath();
    ctx.arc(3.5, 0, 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (e.kind === 'arcpylon') {
    // TITAN WRECK Malfunctioning Wall-Mounted High-Voltage Arc-Coil!
    const side = e.wallSide || -1;
    const dir = side < 0 ? 1 : -1;
    fPoly(
      [
        [-dir * 30, -20],
        [dir * 6, -16],
        [dir * 16, -8],
        [dir * 16, 8],
        [dir * 6, 16],
        [-dir * 30, 20],
      ],
      fGrad('#4d5f73', '#2a3748', '#141c28', false),
      INK,
      2.3,
    );
    if (flashPass) return;
    // Copper-cyan Tesla insulator rings protruding out from the hull wall
    const charge = e.zapWarn > 0 ? Math.min(1, 1 - e.zapWarn / 0.56) : 0;
    for (const oy of [-9, 9]) {
      ctx.fillStyle = '#b8764a';
      ctx.fillRect(dir > 0 ? 2 : -18, oy - 3, 16, 6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(dir > 0 ? 2 : -18, oy - 3, 16, 6);
      ctx.fillStyle = charge > 0 ? '#ffffff' : '#8cf5ff';
      ctx.beginPath();
      ctx.arc(dir * 19, oy, 3.6 + charge * 1.6, 0, TAU);
      ctx.fill();
    }
    // Live crackling electric spark jumping between the two wall spires!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const j = Math.sin(age * 46 + e.y) * 4;
    ctx.strokeStyle = 'rgba(116, 232, 255, 0.65)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(dir * 19, -9);
    ctx.lineTo(dir * 20 + j, 0);
    ctx.lineTo(dir * 19, 9);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  } else if (e.kind === 'wallmortar') {
    // PYRE HULK Heavy Bronze Bulkhead Plasma Mortar Turret!
    const side = e.wallSide || -1;
    const dir = side < 0 ? 1 : -1;
    fPoly(
      [
        [-dir * 32, -23],
        [dir * 8, -19],
        [dir * 16, -10],
        [dir * 16, 10],
        [dir * 8, 19],
        [-dir * 32, 23],
      ],
      fGrad('#8f4c32', '#542619', '#24100b', false),
      INK,
      2.4,
    );
    if (flashPass) return;
    hazard(ctx, side < 0 ? -24 : 4, -17, 20, 5, '#ffaa48');
    hazard(ctx, side < 0 ? -24 : 4, 12, 20, 5, '#ffaa48');
    ctx.save();
    ctx.rotate(e.turretAngle ?? (side < 0 ? 0.25 : Math.PI - 0.25));
    // Wide flared plasma mortar launcher tube
    poly(ctx, [[0, -9], [22, -11], [24, -6], [24, 6], [22, 11], [0, 9]], '#6e3622', INK, 2);
    ctx.fillStyle = '#ff9848';
    ctx.fillRect(16, -6.5, 6, 13);
    ctx.fillStyle = '#381a12';
    ctx.beginPath();
    ctx.arc(0, 0, 10.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd26b';
    ctx.beginPath();
    ctx.arc(2.5, 0, 3.8, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (e.kind === 'wallreactor') {
    // PYRE HULK Unstable Glowing Wall Reactor Cell — shoot for massive AoE blast!
    const side = e.wallSide || -1;
    const dir = side < 0 ? 1 : -1;
    fPoly(
      [
        [-dir * 30, -24],
        [dir * 8, -20],
        [dir * 18, -10],
        [dir * 18, 10],
        [dir * 8, 20],
        [-dir * 30, 24],
      ],
      fGrad('#783a24', '#401c13', '#1c0b08', false),
      INK,
      2.3,
    );
    if (flashPass) return;
    const pulse = 0.72 + 0.28 * Math.sin(age * 11);
    ctx.fillStyle = `rgba(255, 168, 56, ${0.85 * pulse})`;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(dir * 3, 0, 11, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5d4';
    ctx.beginPath();
    ctx.arc(dir * 3, 0, 5.2 * pulse, 0, TAU);
    ctx.fill();
    // Cage containment bars over glowing core
    ctx.strokeStyle = '#24100b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dir * 3 - 9, -4); ctx.lineTo(dir * 3 + 9, -4);
    ctx.moveTo(dir * 3 - 9, 4); ctx.lineTo(dir * 3 + 9, 4);
    ctx.stroke();
  } else if (e.kind === 'fabricator') {
    if (!flashPass) {
      flame(ctx, -14, -18, 6, 12, '#ffbe78', age);
      flame(ctx, 14, -18, 6, 12, '#ffbe78', age);
    }
    fPoly([[-25, -16], [25, -16], [28, 8], [18, 20], [-18, 20], [-28, 8]], fGrad('#b8a894', '#7d6e63', '#362e30', false), INK, 2.4);
    if (flashPass) return;
    ctx.fillStyle = '#0e1522';
    ctx.fillRect(-10, -8, 20, 24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-10, -8, 20, 24);
    const step = Math.floor(age * 6) % 3;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === step ? '#ffe082' : 'rgba(255, 200, 108, 0.35)';
      ctx.fillRect(-5, -4 + i * 6.5, 10, 2.4);
    }
    hazard(ctx, -11, 15, 22, 4, '#ffd478');
    poly(ctx, [[12, -13], [22, -13], [22, 8], [12, 8]], '#4a4347', INK, 1.4);
    visor(ctx, 17, -3, 8, 6, '#8cf5ff');
    poly(ctx, [[-22, -13], [-13, -13], [-13, 6], [-22, 6]], PAPER, null, 0);
  } else {
    fPoly([[0, 18], [-16, -8], [0, -16], [16, -8]], fGrad('#f08a6c', '#d96450', '#6e3244'), INK, 2.2);
  }
}

export function renderFoe(ctx, e, sectorIndex = 0) {
  ctx.save();
  ctx.translate(e.x, e.y);

  // Wall Laser Turret & Wall Arc-Coil telegraphs!
  if (e.kind === 'wallturret' && e.wallMode === 'laser' && e.aimLock > 0) {
    const p = Math.min(1, 1 - e.aimLock / 0.64);
    const a = e.turretAngle || 0;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 92, 128, ${0.42 + p * 0.56})`;
    ctx.lineWidth = 1.4 + p * 1.6;
    if (p < 0.72) ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
    ctx.lineTo(Math.cos(a) * 1300, Math.sin(a) * 1300);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.kind === 'arcpylon' && e.zapWarn > 0) {
    const p = Math.min(1, 1 - e.zapWarn / 0.56);
    const a = e.zapDir ?? ((e.wallSide || -1) < 0 ? 0 : Math.PI);
    const side = e.wallSide || -1;
    ctx.save();
    ctx.strokeStyle = `rgba(128, 244, 255, ${0.35 + p * 0.62})`;
    ctx.lineWidth = 1.5 + p * 1.8;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(side < 0 ? 14 : -14, 0);
    ctx.lineTo(Math.cos(a) * 320, Math.sin(a) * 320);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Sniper / Railgunner laser lock-on telegraph
  if ((e.kind === 'sniper' || e.kind === 'railgunner') && (e.aimLock > 0 || e.fireIn < 1.15)) {
    ctx.save();
    ctx.rotate(-(e.aimAngle || 0));
    const locked = (e.aimLock || 0) > 0;
    const isRail = e.kind === 'railgunner';
    const maxLock = isRail ? 0.65 : 0.55;
    const p = locked ? 1 - e.aimLock / maxLock : 0.32;
    ctx.strokeStyle = isRail
      ? locked
        ? `rgba(128, 245, 255, ${0.55 + p * 0.45})`
        : 'rgba(128, 232, 245, 0.28)'
      : locked
        ? `rgba(255, 76, 86, ${0.55 + p * 0.45})`
        : 'rgba(255, 118, 108, 0.28)';
    ctx.lineWidth = locked ? 1.5 + p * 1.4 : 1;
    if (!locked) ctx.setLineDash([6, 8]);
    const offsets = isRail ? [-9, 9] : [0];
    for (const ox of offsets) {
      ctx.beginPath();
      ctx.moveTo(ox, 16);
      ctx.lineTo(ox, 1400);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (e.kind === 'lancer' && e.locked && e.fireIn > 0) {
    ctx.save();
    ctx.rotate(e.tilt || 0);
    const charge = Math.max(0, 1 - e.fireIn / 0.78);
    ctx.strokeStyle = `rgba(255, 166, 121, ${0.28 + charge * 0.55})`;
    ctx.lineWidth = 1 + charge * 1.4;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, 290);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (e.kind === 'prism' && (e.beamWarn > 0 || e.beamActive > 0)) {
    ctx.save();
    ctx.rotate(e.beamAngle || 0);
    if (e.beamActive > 0) {
      const pulse = 0.8 + 0.2 * Math.sin(e.age * 45);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(182, 134, 255, 0.24)';
      ctx.fillRect(-13 * pulse, 12, 26 * pulse, 760);
      ctx.fillStyle = 'rgba(232, 198, 255, 0.65)';
      ctx.fillRect(-5 * pulse, 12, 10 * pulse, 760);
      ctx.fillStyle = '#fff9f0';
      ctx.fillRect(-2, 12, 4, 760);
      ctx.globalCompositeOperation = 'source-over';
    } else {
      const p = 1 - e.beamWarn / 0.9;
      ctx.strokeStyle = `rgba(218, 174, 255, ${0.25 + p * 0.65})`;
      ctx.lineWidth = 0.8 + p * 2.2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 760);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  if (e.kind === 'phantom' && e.blinkTelegraph > 0 && e.blinkTargetX !== undefined) {
    ctx.save();
    const dx = e.blinkTargetX - e.x;
    const dy = (e.blinkTargetY ?? e.y) - e.y;
    const p = 1 - e.blinkTelegraph / 0.45;
    ctx.strokeStyle = `rgba(196, 152, 255, ${0.35 + p * 0.6})`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, dy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(dx, dy, 12 + (1 - p) * 14, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  if (e.kind === 'ace' && e.dashTelegraph > 0 && e.dashTargetX !== undefined) {
    ctx.save();
    const dx = e.dashTargetX - e.x;
    const dy = (e.dashTargetY ?? e.y) - e.y;
    const p = 1 - Math.min(1, e.dashTelegraph / 0.55);
    ctx.strokeStyle = `rgba(255, 92, 102, ${0.35 + p * 0.6})`;
    ctx.lineWidth = 2 + p * 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, dy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(dx, dy, 16 + (1 - p) * 14, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // Tesla Orb crackling static preview lines before high-voltage zap!
  if (e.kind === 'teslaorb' && e.zapWarn > 0 && e.zapAngles) {
    const p = Math.min(1, 1 - e.zapWarn / 0.52);
    ctx.save();
    for (const ang of e.zapAngles) {
      const len = 360 + p * 60;
      const ex = Math.sin(ang) * len;
      const ey = Math.cos(ang) * len;
      ctx.strokeStyle = `rgba(128, 242, 255, ${0.28 + p * 0.62})`;
      ctx.lineWidth = 1.2 + p * 1.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Active enemy lasers & crackling electric lightning zaps!
  if (e.activeBeams && e.activeBeams.length > 0) {
    ctx.save();
    ctx.translate(-e.x, -e.y);
    for (const bm of e.activeBeams) {
      const alpha = Math.min(1, (bm.life / bm.maxLife) * 1.6);
      if (bm.kind === 'zap') {
        drawElectricBolt(ctx, bm.x1, bm.y1, bm.x2, bm.y2, bm.hw || 5, alpha, (e.age || 0) + bm.x2 * 0.01);
      } else {
        drawEnergyBeam(ctx, bm.x1, bm.y1, bm.x2, bm.y2, bm.hw || 7, bm.color || '#ff5468', alpha);
      }
    }
    ctx.restore();
  }

  const punch = e.hitPunch || 0;
  if (punch > 0.01) {
    ctx.translate((e.hitKickX || 0) * punch, (e.hitKickY || 0) * punch);
  }
  ctx.rotate(e.kind === 'orbiter' ? (e.age || 0) * 3.4 : e.kind === 'volatile' ? (e.age || 0) * 0.85 : e.tilt || 0);
  const scale = e.r / 18;
  ctx.scale(scale * (1 + punch * 0.16), scale * (1 - punch * 0.14));

  if (e.kind === 'phantom' && e.blinkTelegraph > 0) {
    ctx.globalAlpha = 0.42 + 0.35 * Math.sin((e.age || 0) * 36);
  }

  // Aura rings (drawn behind hull)
  if (e.kind === 'shieldgen') {
    const pulse = 0.6 + 0.4 * Math.sin((e.age || 0) * 7.5);
    ctx.save();
    ctx.strokeStyle = `rgba(128, 244, 255, ${0.42 + pulse * 0.42})`;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 5]);
    ctx.rotate(-(e.age || 0) * 1.4);
    ctx.beginPath();
    ctx.arc(0, 0, 26 + pulse * 2.5, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.kind === 'gravmine') {
    const pulse = 0.55 + 0.45 * Math.sin((e.age || 0) * 9);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
    g.addColorStop(0, 'rgba(196, 134, 255, 0.28)');
    g.addColorStop(0.6, 'rgba(130, 72, 224, 0.1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, TAU);
    ctx.fill();
    ctx.rotate((e.age || 0) * 2.2);
    ctx.strokeStyle = `rgba(210, 156, 255, ${0.35 + pulse * 0.4})`;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.kind === 'ace') {
    const pulse = 0.65 + 0.35 * Math.sin((e.age || 0) * 10);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 213, 107, ${0.42 + pulse * 0.38})`;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.rotate((e.age || 0) * 1.6);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.kind === 'volatile') {
    const pulse = 0.5 + 0.5 * Math.sin((e.age || 0) * 12);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 148, 68, ${0.34 + pulse * 0.46})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 21 + pulse * 4, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (e.kind === 'healer') {
    const pulse = 0.65 + 0.35 * Math.sin((e.age || 0) * 7);
    ctx.save();
    ctx.strokeStyle = `rgba(130, 255, 192, ${0.34 + pulse * 0.35})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 24 + pulse * 3, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (e.kind === 'vanguard' && e.frontShield) {
    ctx.save();
    const glow = e.shieldFlash > 0 ? '#ffffff' : '#8ef5eb';
    ctx.strokeStyle = glow;
    ctx.lineWidth = e.shieldFlash > 0 ? 4.2 : 2.8;
    ctx.beginPath();
    ctx.arc(0, 4, 25, Math.PI * 0.14, Math.PI * 0.86);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(121, 227, 213, 0.26)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 4, 25, Math.PI * 0.16, Math.PI * 0.84);
    ctx.stroke();
    ctx.restore();
  }
  if (e.kind === 'swarmpod' && e.hatchIn > 0) {
    const frac = Math.max(0, 1 - e.hatchIn / 3.4);
    ctx.save();
    ctx.strokeStyle = frac > 0.72 ? '#ff6c5c' : '#ffad73';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 23, -Math.PI / 2, -Math.PI / 2 + frac * TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (e.kind === 'courier' || e.kind === 'dreadcourier') {
    ctx.save();
    ctx.rotate((e.age || 0) * (e.kind === 'dreadcourier' ? 2.4 : 1.8));
    ctx.strokeStyle = e.kind === 'dreadcourier' ? 'rgba(255, 224, 118, 0.78)' : 'rgba(121, 227, 213, 0.56)';
    ctx.lineWidth = e.kind === 'dreadcourier' ? 1.8 : 1.3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, e.kind === 'dreadcourier' ? 28 : 23, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Draw the bespoke layered aerospace enemy hull!
  drawFoeBody(ctx, e, sectorIndex);

  // Rotating dual cannon barrel mounted on Turret Barge
  if (e.kind === 'turretbarge') {
    ctx.save();
    ctx.rotate(-(e.turretAngle || 0));
    ctx.fillStyle = INK;
    ctx.fillRect(-7.5, -4, 5.2, 23);
    ctx.fillRect(2.3, -4, 5.2, 23);
    ctx.fillStyle = '#c8d6e2';
    ctx.fillRect(-6.2, -2, 2.6, 19);
    ctx.fillRect(3.6, -2, 2.6, 19);
    ctx.fillStyle = '#ff9d5c';
    ctx.beginPath();
    ctx.arc(0, 0, 7.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.arc(-2, -2, 2.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Hard-light cyan barrier bubble projected by an active Shield Generator
  if (e.shieldedBy && !e.shieldedBy.dead) {
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 246, 255, 0.86)';
    ctx.fillStyle = 'rgba(121, 227, 213, 0.14)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (e.frozen > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(168, 238, 255, 0.85)';
    ctx.fillStyle = 'rgba(148, 228, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      const rx = Math.cos(a) * 21;
      const ry = Math.sin(a) * 21;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Exact ship-silhouette hit-flash (NO circular white blob!)
  if (e.flash > 0) {
    const f = Math.min(1, e.flash / 0.13);
    ctx.save();
    ctx.globalAlpha = 0.78 * f;
    drawFoeBody(ctx, e, sectorIndex, true);
    ctx.restore();
  }

  // Subtle telegraph charge ring right before firing
  if (e.fireIn < 0.55 && e.fireIn >= 0 && e.kind !== 'courier' && e.kind !== 'volatile' && e.kind !== 'gravmine' && e.kind !== 'shieldgen') {
    ctx.strokeStyle = e.kind === 'prism' ? '#dec6ff' : e.kind === 'teslaorb' || e.kind === 'railgunner' ? '#8cf5ff' : '#ffd1a4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 2, 6 + e.fireIn * 10, 0, TAU);
    ctx.stroke();
  }

  ctx.restore();

  // Enemy HP bar
  if (e.maxHp > 1 && (e.hp < e.maxHp || e.kind === 'ace' || e.kind === 'dreadcourier') && e.hp > 0) {
    const heavy = e.kind === 'ace' || e.kind === 'dreadcourier';
    const bw = heavy ? Math.max(46, e.r * 1.9) : Math.max(24, e.r * 1.45);
    const bx = e.x - bw / 2;
    const by = e.y - e.r - (heavy ? 13 : 9);
    ctx.fillStyle = 'rgba(13, 20, 34, 0.85)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, heavy ? 6 : 4.8);
    const trailHp = Math.max(e.hp, e.hpTrail ?? e.hp);
    if (trailHp > e.hp + 0.02) {
      ctx.fillStyle = 'rgba(255, 244, 218, 0.9)';
      ctx.fillRect(bx, by, bw * Math.min(1, trailHp / e.maxHp), heavy ? 4 : 2.8);
    }
    ctx.fillStyle =
      e.flash > 0
        ? '#fff6e0'
        : e.kind === 'ace'
          ? '#ff5a6c'
          : e.kind === 'dreadcourier'
            ? '#ffe18c'
            : e.kind === 'courier'
              ? '#79e3d5'
              : '#ffbe78';
    ctx.fillRect(bx, by, bw * (e.hp / e.maxHp), heavy ? 4 : 2.8);
  }
}
