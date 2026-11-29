// Reworked High-Craft Ink-and-Enamel Aerospace Enemy Renderers (All 21 Classic + 4 New = 25 Enemies!)
// Matches the layered vector-plate aesthetic of the player ships & redesigned bosses.

const TAU = Math.PI * 2;
const INK = '#0b1220';
const PAPER = '#f6eedc';

const SECTOR_ACCENTS = [
  null,
  { hi: '#f28b63', mid: '#d95b3b', lo: '#752928' }, // Caldera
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

function grad(ctx, hi, mid, lo, x0 = -18, y0 = -18, x1 = 18, y1 = 18) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, hi);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, lo);
  return g;
}

function flame(ctx, x, y, w, len, col, age) {
  const f = 0.8 + 0.2 * Math.sin((age || 0) * 34 + x);
  const L = len * f;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.quadraticCurveTo(0, -L * 0.7, 0, -L);
  ctx.quadraticCurveTo(0, -L * 0.7, w * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff9e8';
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, 0);
  ctx.lineTo(0, -L * 0.55);
  ctx.lineTo(w * 0.24, 0);
  ctx.closePath();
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

function drawFoeBody(ctx, e, sectorIndex) {
  const sec = SECTOR_ACCENTS[sectorIndex % SECTOR_ACCENTS.length];
  const age = e.age || 0;
  const charge = e.fireIn < 0.6 && e.fireIn >= 0 && e.kind !== 'courier' ? 1 - e.fireIn / 0.6 : 0;

  // Helper to resolve sector-tinted standard enemy colors
  const stdGrad = (hi, mid, lo, useSec = true) =>
    useSec && sec ? grad(ctx, sec.hi, sec.mid, sec.lo) : grad(ctx, hi, mid, lo);

  if (e.kind === 'raider') {
    flame(ctx, -6, -11, 5, 10, '#ff8c59', age);
    flame(ctx, 6, -11, 5, 10, '#ff8c59', age);
    poly(
      ctx,
      [
        [-22, -11],
        [-7, -5],
        [0, -15],
        [7, -5],
        [22, -11],
        [18, 10],
        [7, 7],
        [0, 20],
        [-7, 7],
        [-18, 10],
      ],
      stdGrad('#f08a6c', '#d96450', '#6e3244'),
      INK,
      2.2,
    );
    poly(ctx, [[-17, -7], [-5, 2], [0, 13], [5, 2], [17, -7], [8, 1], [0, 6], [-8, 1]], '#472638', INK, 1.1);
    poly(ctx, [[-18, -8], [-11, -5], [-14, 3], [-19, 0]], 'rgba(250,241,214,0.72)', null, 0);
    poly(ctx, [[18, -8], [11, -5], [14, 3], [19, 0]], 'rgba(250,241,214,0.72)', null, 0);
    visor(ctx, 0, 4, 8, 7, charge > 0 ? '#fff5dc' : '#ffbe78');
  } else if (e.kind === 'kite') {
    flame(ctx, 0, -17, 6, 12, '#ff9878', age);
    poly(
      ctx,
      [
        [0, 22],
        [-20, 1],
        [-12, -17],
        [-4, -7],
        [0, -20],
        [4, -7],
        [12, -17],
        [20, 1],
      ],
      stdGrad('#ebb0c2', '#cf8299', '#5e394e'),
      INK,
      2.1,
    );
    poly(ctx, [[-15, 0], [-4, 6], [0, 15], [4, 6], [15, 0], [5, 1], [0, -8], [-5, 1]], '#4a2c40', INK, 1.1);
    poly(ctx, [[-16, 1], [-10, -12], [-7, -8], [-11, 2]], 'rgba(250,241,214,0.72)', null, 0);
    poly(ctx, [[16, 1], [10, -12], [7, -8], [11, 2]], 'rgba(250,241,214,0.72)', null, 0);
    visor(ctx, 0, 2, 7, 8, charge > 0 ? '#fff8e0' : '#ffcf8f');
  } else if (e.kind === 'lancer') {
    const diving = e.locked && e.fireIn <= 0;
    flame(ctx, -6, -15, 5, diving ? 24 : 11, diving ? '#ffe6a8' : '#ff9a62', age);
    flame(ctx, 6, -15, 5, diving ? 24 : 11, diving ? '#ffe6a8' : '#ff9a62', age);
    poly(
      ctx,
      [
        [0, 27],
        [-9, 10],
        [-16, -15],
        [-6, -7],
        [0, -22],
        [6, -7],
        [16, -15],
        [9, 10],
      ],
      stdGrad('#f7b586', '#e68c5c', '#7d3844'),
      INK,
      2.2,
    );
    poly(ctx, [[0, 20], [-5, 5], [0, -13], [5, 5]], '#592634', INK, 1.2);
    poly(ctx, [[-13, -12], [-7, 6], [-10, 4], [-14, -8]], 'rgba(250,241,214,0.78)', null, 0);
    poly(ctx, [[13, -12], [7, 6], [10, 4], [14, -8]], 'rgba(250,241,214,0.78)', null, 0);
    visor(ctx, 0, 5, 6, 9, diving ? '#ffffff' : '#ffd285');
  } else if (e.kind === 'gunship') {
    flame(ctx, -14, -15, 6, 12, '#ff8e59', age);
    flame(ctx, 14, -15, 6, 12, '#ff8e59', age);
    poly(
      ctx,
      [
        [-24, -10],
        [-15, -17],
        [-6, -12],
        [0, -18],
        [6, -12],
        [15, -17],
        [24, -10],
        [25, 11],
        [16, 17],
        [10, 7],
        [5, 11],
        [3, 20],
        [-3, 20],
        [-5, 11],
        [-10, 7],
        [-16, 17],
        [-25, 11],
      ],
      stdGrad('#db8f6a', '#b86246', '#54323f'),
      INK,
      2.3,
    );
    poly(ctx, [[-21, -8], [-14, -13], [-12, 8], [-21, 9]], '#4c2d3b', INK, 1.2);
    poly(ctx, [[21, -8], [14, -13], [12, 8], [21, 9]], '#4c2d3b', INK, 1.2);
    hazard(ctx, -20, 4, 8, 3.5);
    hazard(ctx, 12, 4, 8, 3.5);
    poly(ctx, [[-19, -7], [-14, -11], [-15, -4], [-19, -3]], PAPER, null, 0);
    poly(ctx, [[19, -7], [14, -11], [15, -4], [19, -3]], PAPER, null, 0);
    visor(ctx, 0, -2, 11, 8, charge > 0 ? '#fff6dc' : '#ffad69');
  } else if (e.kind === 'prism') {
    // Counter-rotating gyro halo + faceted 3D hexagon prism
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
    poly(ctx, [[0, -21], [18, -7], [18, 7], [0, 21], [-18, 7], [-18, -7]], grad(ctx, '#c9b4f5', '#8f76cc', '#3f3169'), INK, 2.2);
    poly(ctx, [[0, -21], [18, -7], [18, 7], [0, 21]], 'rgba(18, 14, 40, 0.28)', null, 0);
    poly(ctx, [[0, -14], [11, -5], [11, 5], [0, 14], [-11, 5], [-11, -5]], '#302454', INK, 1.4);
    poly(ctx, [[0, -16], [-11, -6], [-4, -4]], 'rgba(255,255,255,0.65)', null, 0);
    ctx.fillStyle = charge > 0 ? '#ffffff' : '#e6d6ff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5 + charge * 3, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'minelayer') {
    flame(ctx, -10, -16, 6, 10, '#ffbe78', age);
    flame(ctx, 10, -16, 6, 10, '#ffbe78', age);
    poly(ctx, [[-23, -8], [-11, -17], [11, -17], [23, -8], [21, 13], [9, 19], [-9, 19], [-21, 13]], grad(ctx, '#a3b39c', '#768775', '#394542'), INK, 2.3);
    poly(ctx, [[-14, -5], [14, -5], [12, 11], [-12, 11]], '#2b3636', INK, 1.4);
    hazard(ctx, -11, 8, 22, 4, '#ffbe78');
    poly(ctx, [[-17, -4], [-12, -12], [-8, -10], [-14, -2]], PAPER, null, 0);
    poly(ctx, [[17, -4], [12, -12], [8, -10], [14, -2]], PAPER, null, 0);
    ctx.fillStyle = charge > 0 ? '#fff5cc' : '#ff8c47';
    ctx.beginPath();
    ctx.arc(0, 1, 4.8 + charge * 2.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'courier') {
    poly(ctx, [[0, -20], [18, -10], [22, 4], [13, 17], [0, 21], [-13, 17], [-22, 4], [-18, -10]], grad(ctx, '#fff0ad', '#e8bb54', '#7a5422'), INK, 2.2);
    poly(ctx, [[-12, -7], [12, -7], [13, 6], [0, 12], [-13, 6]], '#26424a', INK, 1.5);
    poly(ctx, [[-16, -8], [-8, -13], [-10, -5], [-16, -2]], PAPER, null, 0);
    poly(ctx, [[16, -8], [8, -13], [10, -5], [16, -2]], PAPER, null, 0);
    poly(ctx, [[0, -10], [7, 0], [0, 10], [-7, 0]], '#8cf5e8', INK, 1.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'vanguard') {
    flame(ctx, -12, -18, 6, 11, '#79e3d5', age);
    flame(ctx, 12, -18, 6, 11, '#79e3d5', age);
    poly(ctx, [[-25, -8], [-15, -19], [15, -19], [25, -8], [23, 15], [11, 21], [-11, 21], [-23, 15]], grad(ctx, '#84acc9', '#4d7396', '#21344d'), INK, 2.4);
    poly(ctx, [[-16, -6], [16, -6], [14, 12], [-14, 12]], '#1e2e45', INK, 1.5);
    poly(ctx, [[-20, -6], [-12, -14], [-6, -12], [-15, -3]], PAPER, null, 0);
    poly(ctx, [[20, -6], [12, -14], [6, -12], [15, -3]], PAPER, null, 0);
    // Cyan shield emitter strips along prow
    poly(ctx, [[-19, 10], [-9, 16], [-11, 19], [-21, 13]], '#8cf5e8', INK, 1);
    poly(ctx, [[19, 10], [9, 16], [11, 19], [21, 13]], '#8cf5e8', INK, 1);
    visor(ctx, 0, 1, 14, 8, '#8cf5ff');
  } else if (e.kind === 'swarmpod') {
    const pulse = 0.55 + 0.45 * Math.sin(age * 10);
    poly(ctx, [[0, -22], [20, -11], [20, 11], [0, 22], [-20, 11], [-20, -11]], grad(ctx, '#a87fb8', '#754f85', '#342145'), INK, 2.3);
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
    flame(ctx, 0, -12, 4, 9, '#ff9866', age);
    poly(ctx, [[0, 15], [-12, -4], [0, -14], [12, -4]], grad(ctx, '#ffb88a', '#ff7a52', '#6b2638'), INK, 1.8);
    poly(ctx, [[0, 8], [-5, -2], [0, -7], [5, -2]], '#3d1929', null, 0);
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(0, 2, 2.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'sniper') {
    flame(ctx, 0, -20, 5, 12, '#ff6878', age);
    poly(
      ctx,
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
      grad(ctx, '#eb7885', '#c44154', '#4a1b2b'),
      INK,
      2.2,
    );
    // Twin parallel forward rail blades
    poly(ctx, [[-6, 4], [-3, 4], [-2.5, 24], [-5.5, 22]], '#2c1724', INK, 1.1);
    poly(ctx, [[3, 4], [6, 4], [5.5, 22], [2.5, 24]], '#2c1724', INK, 1.1);
    poly(ctx, [[-15, -9], [-11, -15], [-9, -6], [-13, -4]], PAPER, null, 0);
    poly(ctx, [[15, -9], [11, -15], [9, -6], [13, -4]], PAPER, null, 0);
    // Glowing crimson lock-on optic
    const locked = (e.aimLock || 0) > 0;
    ctx.fillStyle = locked ? '#ffffff' : '#ff5468';
    ctx.beginPath();
    ctx.arc(0, 2, locked ? 4.4 : 3.2, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'orbiter') {
    // 4-bladed armored chakram gun-drone
    poly(
      ctx,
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
      grad(ctx, '#8ef0ed', '#48adb2', '#1b3e4f'),
      INK,
      2.1,
    );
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
    flame(ctx, -16, -18, 7, 13, '#ffad54', age);
    flame(ctx, 16, -18, 7, 13, '#ffad54', age);
    poly(
      ctx,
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
      grad(ctx, '#ebaa63', '#c47433', '#522c1d'),
      INK,
      2.3,
    );
    poly(ctx, [[-20, -10], [-12, -14], [-12, 12], [-20, 10]], '#3d2219', INK, 1.2);
    poly(ctx, [[20, -10], [12, -14], [12, 12], [20, 10]], '#3d2219', INK, 1.2);
    poly(ctx, [[-22, -11], [-14, -15], [-16, -7], [-22, -5]], PAPER, null, 0);
    poly(ctx, [[22, -11], [14, -15], [16, -7], [22, -5]], PAPER, null, 0);
    // Central magma mortar bay
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 3, 7.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = charge > 0 ? '#fff2bd' : '#ff8c38';
    ctx.beginPath();
    ctx.arc(0, 3, 4.8 + charge * 2.4, 0, TAU);
    ctx.fill();
  } else if (e.kind === 'phantom') {
    flame(ctx, 0, -19, 5, 13, '#c89eff', age);
    poly(ctx, [[0, 25], [-8, 7], [-23, -14], [-9, -6], [0, -22], [9, -6], [23, -14], [8, 7]], grad(ctx, '#b294f0', '#7054ba', '#231845'), INK, 2.2);
    poly(ctx, [[0, 15], [-5, 3], [0, -12], [5, 3]], '#1c1338', INK, 1.2);
    // Glowing holographic wing edges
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
    // Rotating 3-petal emerald nano-manipulator + glowing medical cross
    ctx.save();
    ctx.rotate(age * 1.4);
    for (let i = 0; i < 3; i++) {
      ctx.rotate(TAU / 3);
      poly(ctx, [[-5, -10], [5, -10], [8, -19], [0, -23], [-8, -19]], grad(ctx, '#8ef0b8', '#46a374', '#1a4236'), INK, 1.8);
    }
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, TAU);
    ctx.fill();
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
    // Mini-Flagship Crimson & Gold Ace Interceptor!
    flame(ctx, -9, -22, 6, 18, '#ffd56b', age);
    flame(ctx, 9, -22, 6, 18, '#ffd56b', age);
    poly(
      ctx,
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
      grad(ctx, '#ff7380', '#d13448', '#521426'),
      INK,
      2.4,
    );
    poly(ctx, [[-21, -9], [-10, -5], [-14, 4], [-23, 1]], '#ffd56b', INK, 1.2);
    poly(ctx, [[21, -9], [10, -5], [14, 4], [23, 1]], '#ffd56b', INK, 1.2);
    poly(ctx, [[0, 21], [-5, 4], [0, -13], [5, 4]], '#2b1020', INK, 1.2);
    poly(ctx, [[-19, -11], [-12, -8], [-15, -3], [-21, -6]], PAPER, null, 0);
    poly(ctx, [[19, -11], [12, -8], [15, -3], [21, -6]], PAPER, null, 0);
    visor(ctx, 0, 4, 9, 10, '#fff2b8');
  } else if (e.kind === 'dreadcourier') {
    flame(ctx, -14, -21, 7, 13, '#79e3d5', age);
    flame(ctx, 14, -21, 7, 13, '#79e3d5', age);
    poly(ctx, [[-27, -14], [-14, -23], [14, -23], [27, -14], [27, 13], [14, 23], [-14, 23], [-27, 13]], grad(ctx, '#fff0ad', '#e0ae3f', '#6b4719'), INK, 2.5);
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
    poly(ctx, [[-16, -12], [-8, -19], [8, -19], [16, -12], [16, 12], [8, 19], [-8, 19], [-16, 12]], grad(ctx, '#7d6458', '#4f3c36', '#261c1c'), INK, 2.2);
    hazard(ctx, -12, -13, 24, 4.5, '#ffbe5c');
    hazard(ctx, -12, 8.5, 24, 4.5, '#ffbe5c');
    ctx.fillStyle = INK;
    ctx.fillRect(-11, -6, 22, 12);
    ctx.fillStyle = `rgba(255, 128, 48, ${0.75 + pulse * 0.25})`;
    ctx.fillRect(-9, -4, 18, 8);
    ctx.fillStyle = '#fff5c8';
    ctx.fillRect(-5, -2, 10, 4);
  } else if (e.kind === 'shieldgen') {
    poly(ctx, [[0, -22], [19, -11], [22, 0], [19, 11], [0, 22], [-19, 11], [-22, 0], [-19, -11]], grad(ctx, '#58b4cc', '#2a6b82', '#122f3d'), INK, 2.2);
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
    poly(ctx, [[0, -19], [13, -13], [19, 0], [13, 13], [0, 19], [-13, 13], [-19, 0], [-13, -13]], grad(ctx, '#8259ba', '#492e73', '#1c1033'), INK, 2.2);
    ctx.restore();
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
    poly(ctx, [[-27, -15], [27, -15], [29, 10], [19, 21], [-19, 21], [-29, 10]], grad(ctx, '#94acc2', '#60758c', '#263447'), INK, 2.4);
    poly(ctx, [[-19, -9], [19, -9], [19, 12], [-19, 12]], '#263447', INK, 1.5);
    hazard(ctx, -22, -12, 44, 4, '#ffbe6b');
    poly(ctx, [[-24, -4], [-18, -4], [-18, 8], [-24, 8]], '#ffad6b', INK, 1.2);
    poly(ctx, [[18, -4], [24, -4], [24, 8], [18, 8]], '#ffad6b', INK, 1.2);
  } else if (e.kind === 'sawblade') {
    // NEW #22 — Spinning 6-tooth armored circular buzzsaw interceptor!
    ctx.save();
    ctx.rotate(age * 9.5 * (e.dir || 1));
    const teeth = [];
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      const rad = i % 2 === 0 ? 23 : 13;
      teeth.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    poly(ctx, teeth, grad(ctx, '#f5d2a4', '#d96b48', '#5e2330'), INK, 2.0);
    // Gleaming ceramic cutting edge highlights on outer blade tips
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 21, Math.sin(a) * 21);
      ctx.stroke();
    }
    ctx.restore();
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
    // NEW #23 — Heavy twin-pronged armored rail-cruiser!
    flame(ctx, -11, -20, 6, 13, '#7ef2e6', age);
    flame(ctx, 11, -20, 6, 13, '#7ef2e6', age);
    poly(
      ctx,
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
      grad(ctx, '#9ec4d9', '#507d9c', '#21384f'),
      INK,
      2.3,
    );
    // Ceramic rail edge bevels + glowing inner magnetic coils
    for (const s of [-1, 1]) {
      poly(ctx, [[s * 17, -14], [s * 20, -3], [s * 16, 22], [s * 13, 22]], PAPER, null, 0);
      ctx.fillStyle = (e.aimLock || 0) > 0 ? '#ffffff' : '#7ef2e6';
      ctx.fillRect(s > 0 ? 10 : -13, 2, 3, 20);
    }
    visor(ctx, 0, -7, 16, 8, (e.aimLock || 0) > 0 ? '#fff5c8' : '#7ef2e6');
  } else if (e.kind === 'teslaorb') {
    // NEW #24 — Floating dual-spire Tesla disruptor with live crackling electric arc!
    poly(ctx, [[-17, -12], [17, -12], [20, 6], [11, 16], [-11, 16], [-20, 6]], grad(ctx, '#73b2d9', '#35608a', '#172945'), INK, 2.2);
    for (const s of [-1, 1]) {
      const cx = s * 11;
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
    // Live crackling jagged cyan lightning jumping between the two coil spires!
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
  } else if (e.kind === 'fabricator') {
    // NEW #25 — Compact armored Mini-Carrier Drone with glowing launch bay!
    flame(ctx, -14, -18, 6, 12, '#ffbe78', age);
    flame(ctx, 14, -18, 6, 12, '#ffbe78', age);
    poly(ctx, [[-25, -16], [25, -16], [28, 8], [18, 20], [-18, 20], [-28, 8]], grad(ctx, '#b8a894', '#7d6e63', '#362e30'), INK, 2.4);
    // Recessed dark launch bay chute
    ctx.fillStyle = '#0e1522';
    ctx.fillRect(-10, -8, 20, 24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-10, -8, 20, 24);
    // Scrolling runway guide bars
    const step = Math.floor(age * 6) % 3;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === step ? '#ffe082' : 'rgba(255, 200, 108, 0.35)';
      ctx.fillRect(-5, -4 + i * 6.5, 10, 2.4);
    }
    hazard(ctx, -11, 15, 22, 4, '#ffd478');
    // Offset starboard sensor tower
    poly(ctx, [[12, -13], [22, -13], [22, 8], [12, 8]], '#4a4347', INK, 1.4);
    visor(ctx, 17, -3, 8, 6, '#8cf5ff');
    poly(ctx, [[-22, -13], [-13, -13], [-13, 6], [-22, 6]], PAPER, null, 0);
  } else {
    // Fallback
    poly(ctx, [[0, 18], [-16, -8], [0, -16], [16, -8]], grad(ctx, '#f08a6c', '#d96450', '#6e3244'), INK, 2.2);
  }
}

export function renderFoe(ctx, e, sectorIndex = 0) {
  ctx.save();
  ctx.translate(e.x, e.y);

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

  // Clean hit flash bloom
  if (e.flash > 0) {
    const f = Math.min(1, e.flash / 0.13);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.65 * f;
    ctx.fillStyle = '#fff5df';
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, TAU);
    ctx.fill();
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
