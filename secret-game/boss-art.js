// Bespoke Aerospace Ink-and-Enamel Flagship & Mechanical Subsystem Renderers
// Matches the layered vector-plate aesthetic of Kestrel / Falcon / Aegis / Ship Forge.
import { drawElectricBolt, drawEnergyBeam } from './enemy-art.js';

const TAU = Math.PI * 2;
const INK = '#0a101d';
const PAPER = '#f2ede3';

// --- SHARED AEROSPACE DRAWING HELPERS ---

function armorGrad(ctx, pal, x0, y0, x1, y1, flash) {
  if (flash > 0) return '#fff3da';
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, pal.highlight || pal.light);
  g.addColorStop(0.22, pal.armor);
  g.addColorStop(0.33, pal.highlight);
  g.addColorStop(0.35, pal.armor);
  g.addColorStop(0.59, pal.secondary);
  g.addColorStop(0.61, pal.armor);
  g.addColorStop(0.89, pal.trim);
  g.addColorStop(1, pal.secondary);
  return g;
}

function drawPolygon(ctx, pts, fill, stroke = INK, lineWidth = 2.6) {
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
    if (fill instanceof CanvasGradient && stroke) {
      // Keep the bevel inside each armor panel, including the swept wing tips.
      ctx.save();
      ctx.clip();
      ctx.lineJoin = 'round';
      ctx.lineWidth = lineWidth + 5;
      ctx.strokeStyle = '#050a1b55';
      ctx.stroke();
      ctx.lineWidth = lineWidth + 2;
      ctx.strokeStyle = '#e1f6ff80';
      ctx.stroke();
      ctx.restore();
    }
  }
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawThrusterPlume(ctx, x, y, w, len, color, age, boost = 1) {
  const flicker = 0.84 + 0.16 * Math.sin(age * 38 + x * 0.7);
  const L = len * flicker * boost;
  const W = w * (0.92 + 0.08 * Math.cos(age * 31 + x));
  ctx.save();
  ctx.translate(x, y);
  // Nozzle housing
  ctx.fillStyle = INK;
  ctx.fillRect(-W * 0.62, -2, W * 1.24, 6);
  ctx.fillStyle = '#2a374f';
  ctx.fillRect(-W * 0.48, -1, W * 0.96, 4);

  // Outer luminous plasma plume pointing upward (-y)
  ctx.globalCompositeOperation = 'lighter';
  const outer = ctx.createLinearGradient(0, 0, 0, -L);
  outer.addColorStop(0, color);
  outer.addColorStop(0.55, color + '88');
  outer.addColorStop(1, color + '00');
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(-W * 0.5, -1);
  ctx.quadraticCurveTo(-W * 0.25, -L * 0.55, 0, -L);
  ctx.quadraticCurveTo(W * 0.25, -L * 0.55, W * 0.5, -1);
  ctx.closePath();
  ctx.fill();

  // White-hot inner core
  ctx.fillStyle = 'rgba(255, 253, 242, 0.92)';
  ctx.beginPath();
  ctx.moveTo(-W * 0.24, -1);
  ctx.quadraticCurveTo(0, -L * 0.58, 0, -L * 0.64);
  ctx.quadraticCurveTo(0, -L * 0.58, W * 0.24, -1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawReactorCore(ctx, x, y, r, color, charging, age, exposed, enraged, style = 'aperture') {
  const coreCol = exposed ? '#98ffdc' : enraged ? '#ff7c57' : color;
  const pulse = 0.86 + 0.14 * Math.sin(age * (enraged ? 22 : 10));
  ctx.save();
  ctx.translate(x, y);

  // Backlit aperture housing. Fixed ticks stay still as the central iris turns.
  ctx.save();
  ctx.strokeStyle = coreCol + '9c';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([r * 0.24, r * 0.32]);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.39, r * (style === 'slit' ? 0.86 : 1.39), 0, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // Ambient plasma bloom
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * (1.85 + charging * 0.95));
  g.addColorStop(0, coreCol);
  g.addColorStop(0.52, coreCol + '83');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * (1.85 + charging * 0.95), 0, TAU);
  ctx.fill();
  ctx.restore();

  if (style === 'slit') {
    // Wide armored furnace core (Catamaran, Bastion, Carrier)
    const w = r * 1.95;
    const h = r * 0.95;
    drawPolygon(
      ctx,
      [
        [-w * 0.54, -h * 0.65],
        [w * 0.54, -h * 0.65],
        [w * 0.65, 0],
        [w * 0.54, h * 0.65],
        [-w * 0.54, h * 0.65],
        [-w * 0.65, 0],
      ],
      INK,
      null,
      0,
    );
    drawPolygon(
      ctx,
      [
        [-w * 0.44, -h * 0.44],
        [w * 0.44, -h * 0.44],
        [w * 0.52, 0],
        [w * 0.44, h * 0.44],
        [-w * 0.44, h * 0.44],
        [-w * 0.52, 0],
      ],
      coreCol,
      null,
      0,
    );
    ctx.fillStyle = '#fffdf4';
    ctx.fillRect(-w * (0.28 + charging * 0.14), -h * 0.22, w * (0.56 + charging * 0.28), h * 0.44);
    // Vertical heat-sink ribs
    ctx.fillStyle = INK;
    ctx.fillRect(-w * 0.18, -h * 0.55, 2.2, h * 1.1);
    ctx.fillRect(w * 0.18 - 2.2, -h * 0.55, 2.2, h * 1.1);
    ctx.restore();
    return;
  }

  if (style === 'diamond') {
    // Faceted crystalline core (Monolith, Scythe, Valkyrie)
    const rx = r * 1.05;
    const ry = r * 1.28;
    drawPolygon(ctx, [[0, -ry - 2.5], [rx + 2.5, 0], [0, ry + 2.5], [-rx - 2.5, 0]], INK, null, 0);
    drawPolygon(ctx, [[0, -ry], [rx, 0], [0, ry], [-rx, 0]], '#1a2438', null, 0);
    const s = (0.72 + charging * 0.22) * pulse;
    drawPolygon(ctx, [[0, -ry * s], [rx * s, 0], [0, ry * s], [-rx * s, 0]], coreCol, null, 0);
    drawPolygon(ctx, [[0, -ry * s * 0.52], [rx * s * 0.52, 0], [0, ry * s * 0.52], [-rx * s * 0.52, 0]], '#fffdf4', null, 0);
    // Thin outer collimator ticks
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.65, -ry * 0.35);
    ctx.lineTo(0, -ry * 0.82);
    ctx.lineTo(rx * 0.65, -ry * 0.35);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (style === 'hex') {
    // Hexagonal Queen / Bio-Reactor Core (Hive, Leviathan)
    const makeHex = (rad) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = (i * TAU) / 6 - Math.PI / 6;
        return [Math.cos(a) * rad, Math.sin(a) * rad];
      });
    drawPolygon(ctx, makeHex(r + 2.8), INK, null, 0);
    drawPolygon(ctx, makeHex(r + 0.5), '#172334', null, 0);
    drawPolygon(ctx, makeHex(r * (0.78 + charging * 0.16) * pulse), coreCol, null, 0);
    drawPolygon(ctx, makeHex(r * (0.4 + charging * 0.16)), '#fffdf4', null, 0);
    ctx.restore();
    return;
  }

  // Default sleek turbine aperture ring (Citadel, Seraph) — thin recessed collimator arcs, clean glowing heart!
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(0, 0, r + 3, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#182234';
  ctx.beginPath();
  ctx.arc(0, 0, r + 0.8, 0, TAU);
  ctx.fill();

  ctx.fillStyle = coreCol;
  ctx.beginPath();
  ctx.arc(0, 0, r * (0.74 + charging * 0.2) * pulse, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.arc(0, 0, r * (0.38 + charging * 0.18), 0, TAU);
  ctx.fill();

  // Sleek thin rotating collimator arc brackets (not chunky propeller blades!)
  ctx.save();
  ctx.rotate(age * (enraged ? 2.1 : 0.85));
  ctx.strokeStyle = '#1a2538';
  ctx.lineWidth = 2.4;
  const arcR = r * (0.78 + (exposed ? 0.18 : charging * 0.14));
  for (let i = 0; i < 3; i++) {
    const a0 = (i * TAU) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, arcR, a0, a0 + 0.72);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 250, 240, 0.48)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r + 1, -Math.PI * 0.85, -Math.PI * 0.25);
  ctx.stroke();

  ctx.restore();
}

function drawBridgeVisor(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  drawPolygon(
    ctx,
    [
      [-w * 0.5, -h * 0.4],
      [0, -h * 0.65],
      [w * 0.5, -h * 0.4],
      [w * 0.36, h * 0.55],
      [-w * 0.36, h * 0.55],
    ],
    INK,
    null,
    0,
  );
  drawPolygon(
    ctx,
    [
      [-w * 0.38, -h * 0.24],
      [0, -h * 0.42],
      [w * 0.38, -h * 0.24],
      [w * 0.26, h * 0.36],
      [-w * 0.26, h * 0.36],
    ],
    color,
    null,
    0,
  );
  // Crisp glass specular slash
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.26, -h * 0.18);
  ctx.lineTo(-w * 0.04, -h * 0.28);
  ctx.lineTo(-w * 0.14, h * 0.24);
  ctx.lineTo(-w * 0.28, h * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVentSlats(ctx, x, y, w, count, gap, color = '#0c1320') {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.fillRect(x - w / 2, y + i * gap, w, 1.8);
  }
}

function drawHazardStripes(ctx, x, y, w, h, stripeCol = '#f2b857') {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#181e2c';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = stripeCol;
  for (let sx = x - h; sx < x + w + h; sx += 7) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + 3.5, y + h);
    ctx.lineTo(sx + 3.5 + h * 0.7, y);
    ctx.lineTo(sx + h * 0.7, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawRivets(ctx, coords, col = 'rgba(255, 248, 232, 0.42)') {
  ctx.fillStyle = col;
  for (const [rx, ry] of coords) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.25, 0, TAU);
    ctx.fill();
  }
}

function drawDestroyedSocket(ctx, x, y, r, age) {
  ctx.save();
  ctx.translate(x, y);
  // Charred blast crater ring
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#382a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Jagged carbonized armor shreds
  ctx.strokeStyle = '#141a26';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
    ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
    ctx.stroke();
  }

  // Smoldering ember core
  const glow = 0.45 + 0.4 * Math.sin(age * 9 + x);
  ctx.fillStyle = `rgba(255, 118, 62, ${glow * 0.65})`;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, TAU);
  ctx.fill();

  // Occasional crackling short-circuit spark arc
  const sparkPhase = (age * 3.7 + x * 0.13) % 1;
  if (sparkPhase < 0.24) {
    ctx.strokeStyle = '#b4f8ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, -1);
    ctx.lineTo(-1, -r * 0.22);
    ctx.lineTo(2, r * 0.18);
    ctx.lineTo(r * 0.34, 1);
    ctx.stroke();
  }
  ctx.restore();
}

// --- 12 BESPOKE FLAGSHIP CHASSIS RENDERERS ---

export function drawChassisBody(ctx, b, charging) {
  const pal = b.palette;
  const { armor, secondary, trim, light } = pal;
  const flash = b.flash > 0;
  const bodyGrad = armorGrad(ctx, pal, -42, -38, 42, 42, b.flash);
  const secFill = flash ? '#ffe8bf' : ctx.createLinearGradient(0, -28, 0, 26);
  if (!flash) {
    secFill.addColorStop(0, armor);
    secFill.addColorStop(0.38, secondary);
    secFill.addColorStop(0.4, trim);
    secFill.addColorStop(0.72, secondary);
    secFill.addColorStop(1, trim);
  }
  const trimFill = flash ? '#ffd9a3' : trim;
  const paperCut = flash ? '#ffffff' : 'rgba(244, 238, 226, 0.72)';
  const thrusterBoost = b.dive ? 1.75 : b.isFinalPhase ? 1.32 : 1;
  const thrusterCol = b.isFinalPhase ? '#ff8b52' : light;

  if (b.chassis === 'catamaran') {
    // TWIN DREADNOUGHT: Massive dual beveled pontoons + armored reactor bridge + 4 rear thrusters
    drawThrusterPlume(ctx, -40, -34, 9, 22, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, -28, -36, 7, 17, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 40, -34, 9, 22, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 28, -36, 7, 17, thrusterCol, b.age, thrusterBoost);

    // Armored truss & central reactor bridge
    drawPolygon(
      ctx,
      [
        [-26, -15],
        [26, -15],
        [29, 12],
        [18, 18],
        [-18, 18],
        [-29, 12],
      ],
      trimFill,
      INK,
      2.6,
    );
    drawPolygon(
      ctx,
      [
        [-22, -10],
        [22, -10],
        [18, 8],
        [-18, 8],
      ],
      secFill,
      INK,
      1.6,
    );
    // Horizontal energy conduits across bridge
    ctx.fillStyle = b.exposedFor > 0 ? '#98ffdc' : light;
    ctx.fillRect(-24, -4, 48, 2.5);
    ctx.fillRect(-22, 3, 44, 2);

    // Twin armored pontoons
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      drawPolygon(
        ctx,
        [
          [20, -36],
          [42, -32],
          [53, -14],
          [55, 22],
          [44, 40],
          [32, 42],
          [21, 26],
        ],
        bodyGrad,
        INK,
        2.8,
      );
      // Inner armored deck plate
      drawPolygon(
        ctx,
        [
          [25, -26],
          [43, -21],
          [47, 18],
          [37, 32],
          [26, 20],
        ],
        secFill,
        INK,
        1.6,
      );
      // Ceramic paper bevel highlight slash
      drawPolygon(
        ctx,
        [
          [24, -32],
          [39, -29],
          [48, -14],
          [44, -10],
          [36, -24],
          [24, -27],
        ],
        paperCut,
        null,
        0,
      );
      // Forward prow warning stripe
      drawHazardStripes(ctx, 29, 16, 14, 5, light);
      drawVentSlats(ctx, 36, -12, 11, 4, 4.5);
      drawRivets(ctx, [
        [28, -22],
        [43, -16],
        [45, 10],
        [37, 34],
      ]);
      ctx.restore();
    }
    drawBridgeVisor(ctx, 0, -10, 18, 9, '#9bf3f7');
    drawReactorCore(ctx, 0, 6, 10, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'slit');
  } else if (b.chassis === 'citadel') {
    // RING CITADEL: Counter-rotating crenellated orbital ring-fortress + brass gyro + iris core
    ctx.save();
    ctx.rotate(b.age * (0.42 + b.phase * 0.16));
    // Outer 8-sector armor fortress ring
    const outerPts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      const rad = i % 2 === 0 ? 47 : 39;
      outerPts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    drawPolygon(ctx, outerPts, bodyGrad, INK, 2.8);

    // 8 beveled sector armor plates + ceramic highlights
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * TAU) / 8);
      drawPolygon(
        ctx,
        [
          [26, -7],
          [41, -10],
          [43, 10],
          [26, 7],
        ],
        i % 2 === 0 ? secFill : trimFill,
        INK,
        1.5,
      );
      ctx.fillStyle = paperCut;
      ctx.fillRect(36, -6, 3.2, 12);
      ctx.fillStyle = light;
      ctx.fillRect(28, -2, 6, 4);
      ctx.restore();
    }
    ctx.restore();

    // Inner counter-rotating gyro ring
    ctx.save();
    ctx.rotate(-b.age * (0.85 + b.phase * 0.22));
    ctx.fillStyle = trimFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, TAU);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = light;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      drawPolygon(
        ctx,
        [
          [14, -4],
          [29, -5.5],
          [29, 5.5],
          [14, 4],
        ],
        secFill,
        INK,
        1.5,
      );
    }
    ctx.restore();

    drawReactorCore(ctx, 0, 0, 12.5, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase);
  } else if (b.chassis === 'monolith') {
    // PRISM MONOLITH: Faceted stealth-obsidian triangular dreadnought with glowing rune channels
    drawThrusterPlume(ctx, -20, -34, 10, 22, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 20, -34, 10, 22, thrusterCol, b.age, thrusterBoost);

    // Outer stepped stealth delta hull
    drawPolygon(
      ctx,
      [
        [0, 48],
        [24, 18],
        [52, -22],
        [36, -34],
        [14, -26],
        [0, -36],
        [-14, -26],
        [-36, -34],
        [-52, -22],
        [-24, 18],
      ],
      bodyGrad,
      INK,
      3,
    );
    // Faceted stealth shadow half + ceramic highlight edge
    drawPolygon(
      ctx,
      [
        [0, 44],
        [0, -32],
        [14, -23],
        [34, -30],
        [48, -20],
        [22, 16],
      ],
      'rgba(10, 16, 29, 0.24)',
      null,
      0,
    );
    drawPolygon(
      ctx,
      [
        [-34, -30],
        [-48, -21],
        [-22, 16],
        [-18, 12],
        [-42, -19],
        [-31, -26],
      ],
      paperCut,
      null,
      0,
    );

    // Mid-tier raised triangular carapace
    drawPolygon(
      ctx,
      [
        [0, 32],
        [33, -17],
        [0, -24],
        [-33, -17],
      ],
      secFill,
      INK,
      2,
    );
    // Glowing geometric circuit channels along flanks
    ctx.strokeStyle = b.exposedFor > 0 ? '#98ffdc' : light;
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 10, -20);
      ctx.lineTo(side * 25, -14);
      ctx.lineTo(side * 12, 12);
      ctx.stroke();
    }
    // Inner armored triangular well
    drawPolygon(
      ctx,
      [
        [0, 20],
        [18, -10],
        [-18, -10],
      ],
      trimFill,
      INK,
      1.8,
    );
    drawReactorCore(ctx, 0, -1, 10, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'diamond');
  } else if (b.chassis === 'carrier') {
    // SIEGE CARRIER: Supercarrier flight deck + animated runway lights + offset bridge island + quad thrusters
    for (const tx of [-38, -22, 22, 38]) {
      drawThrusterPlume(ctx, tx, -22, 8, 19, thrusterCol, b.age, thrusterBoost);
    }
    // Main armored supercarrier hull
    drawPolygon(
      ctx,
      [
        [-54, -22],
        [54, -22],
        [62, -6],
        [60, 16],
        [44, 30],
        [-44, 30],
        [-60, 16],
        [-62, -6],
      ],
      bodyGrad,
      INK,
      3,
    );
    // Ceramic top-edge bevel trim
    ctx.fillStyle = paperCut;
    ctx.fillRect(-51, -20, 102, 3.5);

    // Twin armored recessed launch runways with animated chase-lights!
    for (const side of [-1, 1]) {
      const rx = side < 0 ? -50 : 28;
      ctx.fillStyle = '#111826';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.fillRect(rx, -14, 22, 38);
      ctx.strokeRect(rx, -14, 22, 38);
      // Hazard deck lip at launch edge
      drawHazardStripes(ctx, rx, 20, 22, 4.5, light);
      // Animated scrolling runway guide lights
      const step = Math.floor(b.age * 7) % 4;
      for (let i = 0; i < 4; i++) {
        const ly = -10 + i * 7.5;
        const lit = i === step;
        ctx.fillStyle = lit ? '#ffffff' : light + '55';
        ctx.fillRect(rx + 6, ly, 10, lit ? 2.8 : 2);
      }
    }

    // Elevated central armored command superstructure
    drawPolygon(
      ctx,
      [
        [-21, -28],
        [21, -28],
        [24, 18],
        [14, 28],
        [-14, 28],
        [-24, 18],
      ],
      secFill,
      INK,
      2.4,
    );
    drawVentSlats(ctx, 0, -24, 24, 3, 4);
    drawBridgeVisor(ctx, 0, -10, 26, 10, '#8cf5ff');
    // Rotating radar sweep dish on starboard bridge roof
    ctx.save();
    ctx.translate(12, -20);
    ctx.rotate(b.age * 2.6);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();
    ctx.restore();

    drawReactorCore(ctx, 0, 10, 10, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'slit');
  } else if (b.chassis === 'leviathan') {
    // VOID LEVIATHAN: Biomechanical armored manta with ribbed membranes + glowing gill vents
    drawThrusterPlume(ctx, -16, -30, 8, 22, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 16, -30, 8, 22, thrusterCol, b.age, thrusterBoost);

    // Sweeping outer armored manta wings
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.quadraticCurveTo(38, -32, 62, 18);
    ctx.quadraticCurveTo(44, 12, 32, 26);
    ctx.quadraticCurveTo(22, 14, 14, 32);
    ctx.lineTo(0, 22);
    ctx.lineTo(-14, 32);
    ctx.quadraticCurveTo(-22, 14, -32, 26);
    ctx.quadraticCurveTo(-44, 12, -62, 18);
    ctx.quadraticCurveTo(-38, -32, 0, -38);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Ribbed wing armor plates + ceramic leading edges + pulsing bioluminescent gills
    const gillPulse = 0.55 + 0.45 * Math.sin(b.age * 6.5);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      // Ribbed wing armor layer
      drawPolygon(
        ctx,
        [
          [6, -24],
          [32, -16],
          [50, 10],
          [31, 14],
          [16, 4],
          [8, 12],
        ],
        secFill,
        INK,
        1.6,
      );
      // Specular leading edge highlight
      ctx.strokeStyle = paperCut;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(6, -33);
      ctx.quadraticCurveTo(34, -26, 54, 10);
      ctx.stroke();
      // 3 pulsing gill vents
      ctx.fillStyle = b.exposedFor > 0 ? '#98ffdc' : light;
      ctx.globalAlpha = gillPulse;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(20 + i * 8, -9 + i * 6.5, 4.5, 1.8, 0.55, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // Armored dorsal spine crest
    drawPolygon(
      ctx,
      [
        [0, -34],
        [14, -14],
        [11, 16],
        [0, 26],
        [-11, 16],
        [-14, -14],
      ],
      trimFill,
      INK,
      2,
    );
    drawBridgeVisor(ctx, 0, 12, 16, 8, light);
    drawReactorCore(ctx, 0, -5, 11, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'hex');
  } else if (b.chassis === 'hive') {
    // SWARM MOTHER: Armored hex carapace + 6 pulsing brood chambers + forward mandibles
    drawThrusterPlume(ctx, -18, -38, 8, 18, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 18, -38, 8, 18, thrusterCol, b.age, thrusterBoost);

    // Forward armored chitin mandibles
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      drawPolygon(
        ctx,
        [
          [14, 24],
          [30, 32],
          [22, 48],
          [10, 42],
          [16, 35],
        ],
        secFill,
        INK,
        2.4,
      );
      drawPolygon(
        ctx,
        [
          [26, 33],
          [21, 44],
          [17, 42],
          [22, 34],
        ],
        paperCut,
        null,
        0,
      );
      ctx.restore();
    }

    // Outer beveled hexagonal hull
    const hexOuter = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 - Math.PI / 6;
      hexOuter.push([Math.cos(a) * 45, Math.sin(a) * 45]);
    }
    drawPolygon(ctx, hexOuter, bodyGrad, INK, 3);

    // Ceramic hex top bevels
    ctx.strokeStyle = paperCut;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hexOuter[4][0] * 0.9, hexOuter[4][1] * 0.9);
    ctx.lineTo(hexOuter[5][0] * 0.9, hexOuter[5][1] * 0.9);
    ctx.lineTo(hexOuter[0][0] * 0.9, hexOuter[0][1] * 0.9);
    ctx.stroke();

    // 6 recessed hexagonal brood-hatchery cells pulsing with swarm energy
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      const cx = Math.cos(a) * 24;
      const cy = Math.sin(a) * 24;
      const cellPulse = 0.55 + 0.45 * Math.sin(b.age * 7 + i * 1.1);
      const cellPts = [];
      for (let k = 0; k < 6; k++) {
        const ka = (k * TAU) / 6;
        cellPts.push([cx + Math.cos(ka) * 9.5, cy + Math.sin(ka) * 9.5]);
      }
      drawPolygon(ctx, cellPts, trimFill, INK, 1.6);
      ctx.fillStyle = b.isFinalPhase ? `rgba(255, 134, 88, ${cellPulse})` : `rgba(158, 255, 200, ${cellPulse})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2 + charging * 1.6, 0, TAU);
      ctx.fill();
    }

    drawReactorCore(ctx, 0, 0, 12, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'hex');
  } else if (b.chassis === 'seraph') {
    // HALO CRUISER: 3-tiered feathered metallic wings + dual counter-rotating sacred halo rings + cathedral lance hull
    drawThrusterPlume(ctx, -11, -38, 7, 22, '#9effef', b.age, thrusterBoost);
    drawThrusterPlume(ctx, 11, -38, 7, 22, '#9effef', b.age, thrusterBoost);

    // Outer counter-rotating geometric sacred halo rings
    ctx.save();
    ctx.rotate(b.age * (b.isFinalPhase ? 2.2 : 0.95));
    ctx.strokeStyle = b.exposedFor > 0 ? '#98ffdc' : light;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([14, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // Halo cardinal diamonds
    ctx.fillStyle = PAPER;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      drawPolygon(
        ctx,
        [
          [38, -3.5],
          [43, 0],
          [38, 3.5],
          [34, 0],
        ],
        light,
        INK,
        1.2,
      );
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-b.age * 1.4);
    ctx.strokeStyle = 'rgba(255, 246, 212, 0.46)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // 3-tiered dramatic swept mecha-angel wing vanes per side
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      // Lower tier feather
      drawPolygon(
        ctx,
        [
          [10, 3],
          [54, 20],
          [38, 30],
          [12, 19],
        ],
        secFill,
        INK,
        2.2,
      );
      // Mid tier feather
      drawPolygon(
        ctx,
        [
          [10, -10],
          [64, 0],
          [49, 14],
          [12, 6],
        ],
        bodyGrad,
        INK,
        2.4,
      );
      // Upper primary sweeping pinion blade with gold/ceramic edge
      drawPolygon(
        ctx,
        [
          [8, -26],
          [36, -30],
          [70, -16],
          [54, -2],
          [10, -8],
        ],
        bodyGrad,
        INK,
        2.6,
      );
      drawPolygon(
        ctx,
        [
          [12, -23],
          [35, -26],
          [64, -15],
          [55, -11],
          [34, -20],
          [12, -18],
        ],
        paperCut,
        null,
        0,
      );
      // Luminous filigree wing veins
      ctx.strokeStyle = light;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(14, -14);
      ctx.lineTo(54, -10);
      ctx.moveTo(14, -2);
      ctx.lineTo(50, 4);
      ctx.stroke();
      ctx.restore();
    }

    // Central cathedral lance fuselage
    drawPolygon(
      ctx,
      [
        [0, -40],
        [15, -18],
        [17, 10],
        [10, 36],
        [0, 48],
        [-10, 36],
        [-17, 10],
        [-15, -18],
      ],
      trimFill,
      INK,
      2.8,
    );
    drawPolygon(
      ctx,
      [
        [0, -34],
        [10, -14],
        [7, 32],
        [0, 40],
        [-7, 32],
        [-10, -14],
      ],
      secFill,
      INK,
      1.6,
    );
    drawBridgeVisor(ctx, 0, 22, 12, 11, '#9effef');
    drawReactorCore(ctx, 0, -2, 11.5, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase);
  } else if (b.chassis === 'kraken') {
    // ABYSSAL TITAN: Menacing dreadnought cephalopod with swept dorsal horn-fins + faceted carapace + 5-optic visor brow
    drawThrusterPlume(ctx, -26, -32, 9, 22, thrusterCol, b.age, thrusterBoost);
    drawThrusterPlume(ctx, 26, -32, 9, 22, thrusterCol, b.age, thrusterBoost);

    // Swept armored lateral dreadnought horn-fins
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      drawPolygon(
        ctx,
        [
          [20, -34],
          [54, -22],
          [60, 6],
          [42, 22],
          [28, 10],
        ],
        secFill,
        INK,
        2.6,
      );
      drawPolygon(
        ctx,
        [
          [26, -30],
          [50, -20],
          [54, -4],
          [46, -12],
        ],
        paperCut,
        null,
        0,
      );
      ctx.restore();
    }

    // Faceted armored central mantle carapace (sharp aerospace silhouette, not soft mushroom!)
    drawPolygon(
      ctx,
      [
        [0, -46],
        [24, -36],
        [44, -12],
        [42, 18],
        [28, 32],
        [-28, 32],
        [-42, 18],
        [-44, -12],
        [-24, -36],
      ],
      bodyGrad,
      INK,
      3,
    );

    // Sharp chevron armored ridge plates along dorsal crown
    for (let i = 0; i < 3; i++) {
      const ry = -28 + i * 11;
      const rw = 18 + i * 8;
      drawPolygon(
        ctx,
        [
          [0, ry - 9],
          [rw, ry + 3],
          [rw - 6, ry + 7],
          [0, ry - 2],
          [-rw + 6, ry + 7],
          [-rw, ry + 3],
        ],
        i === 0 ? paperCut : secFill,
        INK,
        1.5,
      );
    }

    // Side armored siphon cheek-plates
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      drawPolygon(
        ctx,
        [
          [26, -4],
          [44, 0],
          [42, 18],
          [28, 25],
        ],
        trimFill,
        INK,
        2,
      );
      drawVentSlats(ctx, 35, 4, 9, 3, 4.5, light + '88');
      ctx.restore();
    }

    // Fierce V-browed 5-optic armored visor
    drawPolygon(
      ctx,
      [
        [-27, 4],
        [0, 10],
        [27, 4],
        [28, 24],
        [14, 31],
        [-14, 31],
        [-28, 24],
      ],
      trimFill,
      INK,
      2.4,
    );
    const opticCol = b.exposedFor > 0 ? '#98ffdc' : b.isFinalPhase ? '#ff6248' : light;
    const optics = [
      [-18, 15, 3.2],
      [-9, 18, 4.0],
      [0, 19, 6.0],
      [9, 18, 4.0],
      [18, 15, 3.2],
    ];
    for (const [ox, oy, or] of optics) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ox, oy, or + 1.8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = opticCol;
      ctx.beginPath();
      ctx.arc(ox, oy, or + charging * 1.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox - or * 0.25, oy - or * 0.25, or * 0.35, 0, TAU);
      ctx.fill();
    }
  } else if (b.chassis === 'eclipse') {
    // SOLAR ECLIPSE: 6 curved solar-sail armor blades + astrolabe ring + obsidian singularity with corona glow
    // Outer fiery corona accretion halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corona = ctx.createRadialGradient(0, 0, 18, 0, 0, 44);
    corona.addColorStop(0, light + 'cc');
    corona.addColorStop(0.55, (b.isFinalPhase ? '#ff5738' : armor) + '55');
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 6 counter-rotating curved solar-sail blades
    ctx.save();
    ctx.rotate(-b.age * (0.72 + b.phase * 0.32));
    for (let i = 0; i < 6; i++) {
      ctx.rotate(TAU / 6);
      drawPolygon(
        ctx,
        [
          [18, -7],
          [40, -18],
          [54, -10],
          [44, 8],
          [22, 8],
        ],
        bodyGrad,
        INK,
        2.5,
      );
      drawPolygon(
        ctx,
        [
          [22, -5],
          [39, -14],
          [48, -9],
          [38, -4],
        ],
        paperCut,
        null,
        0,
      );
      ctx.fillStyle = trimFill;
      ctx.fillRect(24, 0, 16, 4);
    }
    ctx.restore();

    // Counter-rotating brass/gold astrolabe inner ring
    ctx.save();
    ctx.rotate(b.age * 1.25);
    ctx.strokeStyle = light;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
      ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.restore();

    // Obsidian singularity sphere with fiery eclipse rim
    ctx.fillStyle = '#090c17';
    ctx.strokeStyle = b.exposedFor > 0 ? '#98ffdc' : light;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Inner bright lensing pulse
    ctx.fillStyle = b.exposedFor > 0 ? '#98ffdc' : light;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5 + charging * 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5 + charging * 2.5, 0, TAU);
    ctx.fill();
  } else if (b.chassis === 'bastion') {
    // NEW #11 — AEGIS FORTRESS: Colossal heavy siege bastion with interlocking shield prow & quad thrusters
    for (const tx of [-34, -18, 18, 34]) {
      drawThrusterPlume(ctx, tx, -28, 9, 21, thrusterCol, b.age, thrusterBoost);
    }
    // Massive heavy armored rear citadel block
    drawPolygon(
      ctx,
      [
        [-50, -28],
        [50, -28],
        [60, -8],
        [58, 18],
        [40, 34],
        [18, 36],
        [0, 42],
        [-18, 36],
        [-40, 34],
        [-58, 18],
        [-60, -8],
      ],
      bodyGrad,
      INK,
      3.2,
    );
    // Heavy shoulder bunker plates
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      drawPolygon(
        ctx,
        [
          [22, -24],
          [48, -22],
          [55, -4],
          [52, 16],
          [34, 24],
          [22, 14],
        ],
        secFill,
        INK,
        2,
      );
      // Ceramic leading bevel cut
      drawPolygon(
        ctx,
        [
          [25, -21],
          [46, -19],
          [51, -6],
          [46, -4],
          [42, -15],
          [25, -17],
        ],
        paperCut,
        null,
        0,
      );
      // Industrial hazard stripes on forward shield bumper
      drawHazardStripes(ctx, 22, 22, 20, 5.5, light);
      drawVentSlats(ctx, 37, -10, 12, 4, 4.5);
      drawRivets(ctx, [
        [27, -14],
        [48, 8],
        [36, 18],
      ]);
      ctx.restore();
    }
    // Interlocking central armored shield-prow & siege breech
    drawPolygon(
      ctx,
      [
        [-22, -22],
        [22, -22],
        [26, 20],
        [12, 34],
        [-12, 34],
        [-26, 20],
      ],
      trimFill,
      INK,
      2.6,
    );
    drawBridgeVisor(ctx, 0, -13, 24, 9, '#9bf3f7');
    drawReactorCore(ctx, 0, 11, 11.5, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'slit');
  } else if (b.chassis === 'valkyrie') {
    // NEW #12 — TEMPEST INTERCEPTOR: Colossal twin-tail ace gunship with forward canards & oversized afterburners
    drawThrusterPlume(ctx, -20, -36, 11, 28, '#9bf3f7', b.age, thrusterBoost * 1.15);
    drawThrusterPlume(ctx, 20, -36, 11, 28, '#9bf3f7', b.age, thrusterBoost * 1.15);
    drawThrusterPlume(ctx, 0, -40, 8, 22, thrusterCol, b.age, thrusterBoost);

    // Swept forward-canard ace wings + angled tail fins
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      // Aft angled stabilizer fin
      drawPolygon(
        ctx,
        [
          [12, -32],
          [34, -38],
          [40, -18],
          [18, -14],
        ],
        secFill,
        INK,
        2.4,
      );
      // Main variable-sweep razor wing
      drawPolygon(
        ctx,
        [
          [10, -16],
          [56, -4],
          [62, 14],
          [48, 28],
          [26, 14],
          [12, 22],
        ],
        bodyGrad,
        INK,
        2.8,
      );
      // Ceramic leading-edge slash (Kestrel/Falcon aesthetic!)
      drawPolygon(
        ctx,
        [
          [15, -12],
          [53, -1],
          [56, 7],
          [46, 4],
          [15, -6],
        ],
        paperCut,
        null,
        0,
      );
      // Glowing wing plasma intake strip
      ctx.fillStyle = b.isFinalPhase ? '#ff7b52' : light;
      ctx.fillRect(22, 4, 20, 3);
      // Oversized afterburner nacelle pod
      drawPolygon(
        ctx,
        [
          [14, -36],
          [26, -36],
          [28, -8],
          [14, -8],
        ],
        trimFill,
        INK,
        2.2,
      );
      ctx.restore();
    }

    // Sleek central needle-prow ace fuselage
    drawPolygon(
      ctx,
      [
        [0, -40],
        [15, -16],
        [16, 14],
        [8, 38],
        [0, 50],
        [-8, 38],
        [-16, 14],
        [-15, -16],
      ],
      bodyGrad,
      INK,
      2.8,
    );
    // Paper-white nose ridge highlight
    drawPolygon(
      ctx,
      [
        [0, 44],
        [-6, 26],
        [-9, 4],
        [-3, 18],
      ],
      paperCut,
      null,
      0,
    );
    drawBridgeVisor(ctx, 0, 20, 15, 13, '#88f5ff');
    drawReactorCore(ctx, 0, -4, 10, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'diamond');
  } else {
    // SCYTHE — BLADE HUNTER: Predator crescent-blade interceptor flagship with glowing plasma edges
    drawThrusterPlume(ctx, -18, -32, 10, 26, thrusterCol, b.age, thrusterBoost * 1.15);
    drawThrusterPlume(ctx, 18, -32, 10, 26, thrusterCol, b.age, thrusterBoost * 1.15);

    const bladeGlow = b.dive ? 1 : b.isFinalPhase ? 0.85 : 0.45;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      // Outer razor scythe wing
      drawPolygon(
        ctx,
        [
          [6, -24],
          [26, -30],
          [52, -12],
          [60, 20],
          [54, 42],
          [34, 16],
          [14, 12],
          [6, 24],
        ],
        bodyGrad,
        INK,
        2.8,
      );
      // Inner armored plate
      drawPolygon(
        ctx,
        [
          [14, -18],
          [42, -6],
          [47, 16],
          [26, 5],
        ],
        secFill,
        INK,
        1.8,
      );
      // Gleaming ceramic cutting edge along outer crescent blade
      drawPolygon(
        ctx,
        [
          [49, -10],
          [57, 19],
          [52, 37],
          [48, 22],
          [44, -4],
        ],
        paperCut,
        null,
        0,
      );
      // Glowing crimson/cyan plasma blade edge channel
      ctx.strokeStyle = b.dive || b.isFinalPhase ? '#ff5972' : light;
      ctx.globalAlpha = bladeGlow;
      ctx.lineWidth = b.dive ? 3.2 : 2;
      ctx.beginPath();
      ctx.moveTo(46, -6);
      ctx.lineTo(54, 18);
      ctx.lineTo(52, 36);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    // Predatory central armored hull & twin-slit visor
    drawPolygon(
      ctx,
      [
        [0, -36],
        [17, -14],
        [14, 18],
        [0, 36],
        [-14, 18],
        [-17, -14],
      ],
      trimFill,
      INK,
      2.8,
    );
    drawBridgeVisor(ctx, 0, 14, 15, 10, '#ff687c');
    drawReactorCore(ctx, 0, -6, 10, light, charging, b.age, b.exposedFor > 0, b.isFinalPhase, 'diamond');
  }

  // Draw scorched craters directly on the hull for destroyed fixed subsystems!
  for (const p of b.parts) {
    if (!p.dead || p.orbiting || p.tentacle) continue;
    const spread = (b.phase - 1) * 3;
    drawDestroyedSocket(ctx, (p.ox || 0) + (p.side || 0) * spread, p.oy || 0, p.r, b.age);
  }

  // Progressive battle scars in Phase 2+ and dramatic Enraged Reactor Meltdown in Final Phase!
  if (b.phase >= 2 && !b.isFinalPhase) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 186, 112, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-9, -3);
    ctx.lineTo(-14, 9);
    ctx.moveTo(19, -8);
    ctx.lineTo(10, 1);
    ctx.stroke();
    ctx.restore();
  }
  if (b.isFinalPhase) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.65 + 0.35 * Math.sin(b.age * 24);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
    glow.addColorStop(0, `rgba(255, 206, 128, ${0.42 * pulse})`);
    glow.addColorStop(0.55, `rgba(255, 76, 56, ${0.22 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 48, 48, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 232, 168, ${0.78 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -13);
    ctx.lineTo(-7, -2);
    ctx.lineTo(-17, 17);
    ctx.moveTo(24, -13);
    ctx.lineTo(7, -2);
    ctx.lineTo(19, 15);
    ctx.stroke();
    ctx.restore();
  }
}

// --- 9 BESPOKE MECHANICAL SUBSYSTEM RENDERERS (ZERO PLAIN CIRCLES!) ---

function drawSubsystem(ctx, p, b) {
  const { armor, secondary, trim, light } = b.palette;
  const flash = p.flash > 0;
  const baseFill = armorGrad(ctx, b.palette, -12, -10, 10, 14, p.flash);
  const secFill = flash ? '#ffe8bf' : secondary;
  const aim = p.aimAngle || 0;

  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.role === 'prism') {
    // ORBITAL RESONANCE CRYSTAL: Faceted 3D crystal + counter-rotating gyro bracket + plasma tether
    ctx.strokeStyle = light + '48';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(b.x - p.x, b.y - p.y);
    ctx.stroke();

    // Outer spinning gyro frame
    ctx.save();
    ctx.rotate(-b.age * 1.9);
    ctx.strokeStyle = flash ? '#ffffff' : light;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.arc(0, 0, 15, -0.35, 0.35);
      ctx.stroke();
    }
    ctx.restore();

    // Faceted rotating crystal body
    ctx.save();
    ctx.rotate(b.age * 2.2);
    drawPolygon(
      ctx,
      [
        [0, -14],
        [11.5, 0],
        [0, 14],
        [-11.5, 0],
      ],
      INK,
      null,
      0,
    );
    drawPolygon(
      ctx,
      [
        [0, -11],
        [8.5, 0],
        [0, 11],
        [-8.5, 0],
      ],
      baseFill,
      null,
      0,
    );
    // Shaded right facet + ceramic left specular facet
    drawPolygon(
      ctx,
      [
        [0, -11],
        [8.5, 0],
        [0, 11],
      ],
      secFill,
      null,
      0,
    );
    drawPolygon(
      ctx,
      [
        [0, -10],
        [-6, -1],
        [0, -2],
      ],
      'rgba(255, 255, 255, 0.65)',
      null,
      0,
    );
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (p.role === 'turret') {
    // TWIN HEAVY AUTOCANNON: Octagonal armored turret mount + rotating twin recoil cannon barrels
    drawPolygon(
      ctx,
      [
        [-10, -12],
        [10, -12],
        [14, -5],
        [14, 7],
        [8, 12],
        [-8, 12],
        [-14, 7],
        [-14, -5],
      ],
      trim,
      INK,
      2.2,
    );
    ctx.save();
    ctx.rotate(-aim);
    // Twin heavy gun barrels pointing forward (+y)
    for (const bx of [-5.5, 5.5]) {
      ctx.fillStyle = INK;
      ctx.fillRect(bx - 3, 2, 6, 15);
      ctx.fillStyle = flash ? '#fff6de' : '#8b9eb5';
      ctx.fillRect(bx - 1.8, 3, 3.6, 12.5);
      ctx.fillStyle = '#ffaa64';
      ctx.fillRect(bx - 1.4, 13, 2.8, 2.5);
    }
    // Armored turret breech shield
    drawPolygon(
      ctx,
      [
        [-10, -7],
        [10, -7],
        [11, 5],
        [6, 9],
        [-6, 9],
        [-11, 5],
      ],
      baseFill,
      INK,
      1.8,
    );
    ctx.fillStyle = PAPER;
    ctx.fillRect(-7, -5, 14, 2.2);
    ctx.fillStyle = '#ffbe78';
    ctx.beginPath();
    ctx.arc(0, 1, 3.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (p.role === 'pylon') {
    // AEGIS SHIELD GENERATOR: Hex housing + twin curved emitter prongs + spinning cyan crystal
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      hex.push([Math.cos(a) * 13.5, Math.sin(a) * 13.5]);
    }
    drawPolygon(ctx, hex, trim, INK, 2.2);

    // Twin curved cyan emitter prongs
    for (const side of [-1, 1]) {
      drawPolygon(
        ctx,
        [
          [side * 5, -9],
          [side * 12, -4],
          [side * 13, 10],
          [side * 7, 14],
          [side * 8, 2],
        ],
        baseFill,
        INK,
        1.6,
      );
    }
    // Pulsing cyan shield crystal core
    const pulse = 0.8 + 0.2 * Math.sin(b.age * 11);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(121, 227, 213, 0.36)';
    ctx.beginPath();
    ctx.arc(0, 1, 10 * pulse, 0, TAU);
    ctx.fill();
    ctx.restore();
    drawPolygon(
      ctx,
      [
        [0, -7],
        [5.5, 1],
        [0, 9],
        [-5.5, 1],
      ],
      flash ? '#ffffff' : '#8ef5eb',
      INK,
      1.4,
    );
  } else if (p.role === 'bay') {
    // ORDNANCE HANGAR BAY: Armored rectangular flight pod + hazard lip + glowing bay doors
    drawPolygon(
      ctx,
      [
        [-14, -12],
        [14, -12],
        [15, 11],
        [10, 15],
        [-10, 15],
        [-15, 11],
      ],
      baseFill,
      INK,
      2.2,
    );
    // Dark recessed launch bay interior
    ctx.fillStyle = '#0c1320';
    ctx.fillRect(-10, -4, 20, 13);
    // Warm glowing ordnance bay illumination
    const glow = 0.55 + 0.45 * Math.sin(b.age * 8);
    ctx.fillStyle = `rgba(255, 204, 108, ${glow})`;
    ctx.fillRect(-7, 0, 14, 6);
    ctx.fillStyle = '#fff5d6';
    ctx.fillRect(-4, 2, 8, 2.5);
    // Top armor lip & hazard stripes
    drawHazardStripes(ctx, -11, -10, 22, 4.5, '#ffd478');
    ctx.fillStyle = PAPER;
    ctx.fillRect(-12, 11, 24, 2);
  } else if (p.role === 'repair') {
    // NANO-REPAIR EMITTER: 3 articulated emerald claw petals around glowing bio-nano cross core
    ctx.save();
    ctx.rotate(b.age * 1.4);
    for (let i = 0; i < 3; i++) {
      ctx.rotate(TAU / 3);
      drawPolygon(
        ctx,
        [
          [-4, -7],
          [4, -7],
          [6.5, -14],
          [0, -16],
          [-6.5, -14],
        ],
        secFill,
        INK,
        1.6,
      );
    }
    ctx.restore();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#15362c';
    ctx.strokeStyle = flash ? '#ffffff' : '#7ef2a8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Crisp glowing emerald cross emblem
    ctx.fillStyle = flash ? '#ffffff' : '#96ffbe';
    ctx.fillRect(-2, -5.5, 4, 11);
    ctx.fillRect(-5.5, -2, 11, 4);
  } else if (p.role === 'mortar') {
    // SIEGE CLUSTER MORTAR: Heavy armored snub-nosed octagonal siege tube + glowing magma chamber
    const oct = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + Math.PI / 8;
      oct.push([Math.cos(a) * 14, Math.sin(a) * 14]);
    }
    drawPolygon(ctx, oct, baseFill, INK, 2.4);
    // Side heat-vent collars
    ctx.fillStyle = trim;
    ctx.fillRect(-13, -4, 4, 8);
    ctx.fillRect(9, -4, 4, 8);
    // Recessed wide mortar bore
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 1, 8.5, 0, TAU);
    ctx.fill();
    const swell = 0.78 + 0.22 * Math.sin(b.age * 9);
    ctx.fillStyle = flash ? '#ffffff' : '#ff8c38';
    ctx.beginPath();
    ctx.arc(0, 1, 6.2 * swell, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff2c2';
    ctx.beginPath();
    ctx.arc(0, 1, 3.2 * swell, 0, TAU);
    ctx.fill();
    // Specular rim arc
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 11.2, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
  } else if (p.role === 'lance') {
    // SNIPER RAIL-LANCE: Twin parallel magnetic rail barrels tracking player + charging capacitor coils!
    ctx.save();
    ctx.rotate(-aim);
    // Armored breech housing
    drawPolygon(
      ctx,
      [
        [-10, -11],
        [10, -11],
        [12, 3],
        [7, 7],
        [-7, 7],
        [-12, 3],
      ],
      baseFill,
      INK,
      2,
    );
    // Twin long parallel magnetic rails extending forward (+y)
    for (const side of [-1, 1]) {
      drawPolygon(
        ctx,
        [
          [side * 3.2, -2],
          [side * 7.8, -2],
          [side * 6.8, 21],
          [side * 3.0, 21],
        ],
        secFill,
        INK,
        1.6,
      );
      ctx.fillStyle = PAPER;
      ctx.fillRect(side > 0 ? 5.2 : -6.6, 0, 1.4, 16);
    }
    // Central magnetic energy channel — lights up intensely during aimLock!
    const lockProg = p.aimLock > 0 ? Math.min(1, 1 - p.aimLock / 0.55) : 0;
    ctx.fillStyle = lockProg > 0 ? '#ff4f64' : '#ff6b7a88';
    ctx.fillRect(-2.4, 2, 4.8, 17);
    if (lockProg > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#fff0f2';
      ctx.beginPath();
      ctx.arc(0, 18, 3.5 + lockProg * 5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (p.role === 'tesla') {
    // NEW #8 — ARC-COIL DISRUPTOR: Insulated base + twin vertical copper/cyan Tesla spires + live electric arc!
    drawPolygon(
      ctx,
      [
        [-12, -9],
        [12, -9],
        [14, 7],
        [8, 13],
        [-8, 13],
        [-14, 7],
      ],
      trim,
      INK,
      2.2,
    );
    // Twin Tesla coil towers with ceramic insulator rings
    for (const side of [-1, 1]) {
      const cx = side * 7.5;
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 3.2, -13, 6.4, 20);
      ctx.fillStyle = flash ? '#ffffff' : '#d89b52';
      ctx.fillRect(cx - 2.2, -11, 4.4, 16);
      // Insulator discs
      ctx.fillStyle = '#9bf3f7';
      ctx.fillRect(cx - 3.6, -8, 7.2, 2);
      ctx.fillRect(cx - 3.6, -2, 7.2, 2);
      // Terminal orb
      ctx.fillStyle = '#e0fbff';
      ctx.beginPath();
      ctx.arc(cx, -12, 3.2, 0, TAU);
      ctx.fill();
    }
    // Live crackling jagged electric arc jumping between the spires!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const j1 = Math.sin(b.age * 48 + p.x) * 4;
    const j2 = Math.cos(b.age * 54 + p.y) * 4;
    ctx.strokeStyle = 'rgba(116, 224, 255, 0.55)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-7.5, -12);
    ctx.lineTo(-2.5, -13 + j1);
    ctx.lineTo(2.5, -11 + j2);
    ctx.lineTo(7.5, -12);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  } else {
    // ROTARY MINIGUN GATLING: High-RPM spinning barrels + heat glow + flashing muzzle star + overheat steam vents!
    const heat = p.mgHeat || 0;
    const isFiring = p.mgState === 'firing';
    const isOverheated = p.mgState === 'overheated';
    drawPolygon(
      ctx,
      [
        [-11, -11],
        [11, -11],
        [13, 5],
        [8, 11],
        [-8, 11],
        [-13, 5],
      ],
      baseFill,
      INK,
      2.2,
    );
    ctx.save();
    ctx.rotate(-aim);
    // 3 spinning Gatling barrels (blazing fast when firing, shifting steel -> amber -> red-hot as heat climbs!)
    const spin = p.mgSpin ?? b.age * 16;
    const bxOffsets = [Math.sin(spin) * 5, Math.sin(spin + TAU / 3) * 5, Math.sin(spin + (TAU * 2) / 3) * 5];
    const barrelCol = flash
      ? '#ffffff'
      : isOverheated || heat > 0.72
        ? '#ff5a42'
        : heat > 0.38
          ? '#ff9d57'
          : '#9eb0c4';
    for (const bx of bxOffsets) {
      ctx.fillStyle = INK;
      ctx.fillRect(bx - 2.3, 2, 4.6, 15.5);
      ctx.fillStyle = barrelCol;
      ctx.fillRect(bx - 1.3, 3, 2.6, 13.5);
    }
    // Barrel clamp collar (pulses hot crimson when overheated)
    ctx.fillStyle = isOverheated ? '#ff4642' : '#ffaa54';
    ctx.fillRect(-7, 10, 14, 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-7, 10, 14, 3);

    // Bright flickering golden-white muzzle flash while firing TRRRRRR!
    if (isFiring && (p.mgMuzzleFlash || 0) > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 198, 92, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 19, 8.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fffef2';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(3, 19);
      ctx.lineTo(0, 26);
      ctx.lineTo(-3, 19);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Animated white pressurized steam puffs + hot crimson glow off overheated barrels!
    if (isOverheated) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255, 82, 56, ${0.26 + heat * 0.24})`;
      ctx.beginPath();
      ctx.arc(0, 11, 9.5, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const ph = (b.age * 2.4 + i * 0.25) % 1;
        const sx = Math.sin(b.age * 7.5 + i * 2.1) * (4 + ph * 4.5) + (i % 2 ? 4 : -4);
        const sy = 14 - ph * 22;
        ctx.fillStyle = `rgba(232, 246, 255, ${(1 - ph) * 0.78})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6 + ph * 4.8, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    // Specular housing crest
    ctx.fillStyle = PAPER;
    ctx.fillRect(-7, -7, 14, 2.4);
    ctx.restore();
  }

  // Crisp chamfered subsystem HP micro-bar when damaged
  if (p.hp < p.maxHp) {
    const bw = 26;
    ctx.fillStyle = 'rgba(10, 16, 29, 0.88)';
    ctx.fillRect(-bw / 2 - 1, -p.r - 10, bw + 2, 4.5);
    const frac = Math.max(0, p.hp / p.maxHp);
    ctx.fillStyle = frac < 0.35 ? '#ff6c5c' : '#88e8dc';
    ctx.fillRect(-bw / 2, -p.r - 9, bw * frac, 2.5);
  }

  ctx.restore();
}

// --- MAIN BOSS SCENE RENDERER (TELEGRAPHS, BEAMS, HULL, TENTACLES, SUBSYSTEMS) ---

export function renderBoss(ctx, b, w, h, helpers) {
  const { aliveBossParts, hasActivePylons, getBossLaserTethers } = helpers;
  const { light } = b.palette;
  const liveParts = aliveBossParts(b);
  const pylonsUp = hasActivePylons(b);

  ctx.save();
  ctx.translate(b.x, b.y);

  // Monolith Phase-Blink destination telegraph
  if (b.blink) {
    const tx = b.blink.toX - b.x;
    const ty = b.blink.toY - b.y;
    const p = Math.min(1, b.blink.time / 0.62);
    ctx.save();
    ctx.strokeStyle = `rgba(176, 152, 255, ${0.4 + p * 0.6})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tx, ty, b.r * (1.2 - p * 0.35), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // Eclipse Singularity Gravity Well aura
  if (b.gravityWarn > 0 || b.gravityActive > 0) {
    const active = b.gravityActive > 0;
    const rad = active ? 220 : 120 + (1 - b.gravityWarn / 0.85) * 90;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 14, 0, 0, rad);
    g.addColorStop(0, active ? 'rgba(255, 162, 92, 0.34)' : 'rgba(200, 140, 255, 0.22)');
    g.addColorStop(0.55, active ? 'rgba(170, 72, 224, 0.16)' : 'rgba(130, 80, 200, 0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.fill();
    ctx.rotate(-b.age * (active ? 3.8 : 1.8));
    ctx.strokeStyle = active ? 'rgba(255, 210, 138, 0.55)' : 'rgba(216, 178, 255, 0.4)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([16, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.68, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Carrier Orbital MEGA-LASER Columns telegraph & colossal blinding plasma beam columns!
  if (b.carpetLanes) {
    const cl = b.carpetLanes;
    const colW = w / cl.cols;
    ctx.save();
    ctx.translate(-b.x, -b.y);
    if (!cl.dropped) {
      const p = Math.min(1, cl.t / cl.warn);
      const pulse = 0.72 + 0.28 * Math.sin(b.age * 28);
      for (let i = 0; i < cl.cols; i++) {
        if (cl.safeCols.includes(i)) continue;
        const lx = i * colW;
        const cx = lx + colW * 0.5;
        // Pulsing orbital warning corridor
        ctx.fillStyle = `rgba(255, 92, 42, ${(0.07 + p * 0.22) * pulse})`;
        ctx.fillRect(lx + 4, 0, colW - 8, h);
        // Tightening inner charge bar showing exact moment of detonation
        const innerW = (colW - 14) * p;
        ctx.fillStyle = `rgba(255, 206, 118, ${0.12 + p * 0.26})`;
        ctx.fillRect(cx - innerW * 0.5, 0, innerW, h);
        // Crisp locking border rails
        ctx.strokeStyle = `rgba(255, 186, 98, ${0.38 + p * 0.6})`;
        ctx.lineWidth = 1.6 + p * 1.4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(lx + 5, 0);
        ctx.lineTo(lx + 5, h);
        ctx.moveTo(lx + colW - 5, 0);
        ctx.lineTo(lx + colW - 5, h);
        ctx.stroke();
        ctx.setLineDash([]);
        // Orbital emitter charge flare at top of danger column
        ctx.fillStyle = `rgba(255, 232, 168, ${0.5 + p * 0.5})`;
        ctx.beginPath();
        ctx.arc(cx, 12, 6 + p * 14, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Valkyrie Razor-Cross converging diagonal lock telegraph + tightening reticle!
  if (b.razorCross && !b.razorCross.fired) {
    const rc = b.razorCross;
    const p = Math.min(1, rc.t / rc.warn);
    ctx.save();
    ctx.translate(-b.x, -b.y);
    for (const line of rc.lines) {
      // Soft glowing preview beam sheath
      ctx.strokeStyle = `rgba(126, 245, 255, ${0.18 + p * 0.34})`;
      ctx.lineWidth = 5 + p * 4;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();
      // Crisp dashed laser sightline
      ctx.strokeStyle = `rgba(232, 252, 255, ${0.45 + p * 0.55})`;
      ctx.lineWidth = 1.4 + p * 1.4;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -b.age * 48;
      ctx.beginPath();
      ctx.moveTo(line.x1, line.y1);
      ctx.lineTo(line.x2, line.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Wing emitter charge star
      ctx.fillStyle = `rgba(182, 252, 255, ${0.55 + p * 0.45})`;
      ctx.beginPath();
      ctx.arc(line.x1, line.y1, 4 + p * 7, 0, TAU);
      ctx.fill();
    }
    if (rc.focusX !== undefined) {
      // Tightening diamond convergence reticle
      const r = 24 - p * 14;
      ctx.strokeStyle = `rgba(255, 134, 152, ${0.5 + p * 0.5})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rc.focusX, rc.focusY - r);
      ctx.lineTo(rc.focusX + r, rc.focusY);
      ctx.lineTo(rc.focusX, rc.focusY + r);
      ctx.lineTo(rc.focusX - r, rc.focusY);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Bastion Tesla Storm crackling static preview lines before lightning strike!
  if (b.teslaWarn) {
    const tw = b.teslaWarn;
    const p = Math.min(1, tw.t / tw.warn);
    ctx.save();
    ctx.translate(-b.x, -b.y);
    for (const seg of tw.lines) {
      ctx.strokeStyle = `rgba(128, 242, 255, ${0.28 + p * 0.65})`;
      ctx.lineWidth = 1.4 + p * 1.6;
      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -b.age * 54;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Monolith Holographic Mirage Clones (with aimed violet laser sight telegraph!)
  if (b.mirages && b.mirages.length > 0) {
    for (const m of b.mirages) {
      const alpha = m.fired ? Math.max(0, 1 - (m.t - 0.95) / 0.4) : 0.48 + 0.22 * Math.sin(b.age * 32);
      ctx.save();
      ctx.translate(m.x - b.x + Math.sin(b.age * 50) * 1.5, m.y - b.y);
      if (!m.fired) {
        const p = Math.min(1, m.t / 0.95);
        const ang = m.aim ?? 0;
        ctx.save();
        ctx.rotate(-ang);
        ctx.strokeStyle = `rgba(214, 158, 255, ${0.35 + p * 0.62})`;
        ctx.lineWidth = 1.4 + p * 1.6;
        if (m.t < 0.65) ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.lineTo(0, Math.hypot(w, h));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.globalAlpha = alpha * 0.68;
      ctx.scale(b.scale * 0.92, b.scale * 0.92);
      drawChassisBody(ctx, b, 0.7);
      ctx.restore();
    }
  }

  // Dive / Scythe Blade Slash-Corridor telegraph
  if (b.dive && b.dive.time < (b.isFinalPhase ? 0.56 : 0.74)) {
    const tx = b.dive.toX * w - b.x;
    const ty = b.dive.toY * h - b.y;
    const maxT = b.isFinalPhase ? 0.56 : 0.74;
    const p = Math.min(1, b.dive.time / maxT);
    ctx.save();
    if (b.chassis === 'scythe') {
      const ang = Math.atan2(ty, tx);
      const len = Math.hypot(tx, ty);
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(255, 72, 92, ${0.12 + p * 0.22})`;
      ctx.fillRect(0, -b.r * 0.85, len, b.r * 1.7);
      ctx.strokeStyle = `rgba(255, 166, 138, ${0.45 + p * 0.5})`;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -b.r * 0.85, len, b.r * 1.7);
      ctx.restore();
    }
    ctx.strokeStyle = '#ffbc91';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tx, ty, 12 + 20 * (1 - p), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // Full-horizon sweeping thermal beams
  if (b.beamWarn > 0 || b.beamActive > 0) {
    const beamLen = Math.hypot(w, h) + 140;
    const angles = b.crossBeam
      ? [
          b.beamAngle || 0,
          (b.beamAngle || 0) + Math.PI / 2,
          (b.beamAngle || 0) + Math.PI,
          (b.beamAngle || 0) + (Math.PI * 3) / 2,
        ]
      : b.coronaBeam
        ? [
            b.beamAngle || 0,
            (b.beamAngle || 0) + TAU / 3,
            (b.beamAngle || 0) + (TAU * 2) / 3,
          ]
        : b.twinBeam
          ? [-(b.beamSpread || 0.35), b.beamSpread || 0.35]
          : [b.beamAngle || 0];
    for (const ang of angles) {
      ctx.save();
      ctx.rotate(ang);
      if (b.beamActive > 0) {
        const pulse = 0.84 + 0.16 * Math.sin(b.age * 48);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle =
          b.crossBeam || b.coronaBeam ? 'rgba(255, 214, 108, 0.28)' : 'rgba(220, 146, 255, 0.26)';
        ctx.fillRect(-18 * pulse, 18, 36 * pulse, beamLen);
        ctx.fillStyle =
          b.crossBeam || b.coronaBeam ? 'rgba(255, 240, 182, 0.8)' : 'rgba(246, 210, 255, 0.76)';
        ctx.fillRect(-7 * pulse, 18, 14 * pulse, beamLen);
        ctx.fillStyle = '#fff9f2';
        ctx.fillRect(-2.6, 18, 5.2, beamLen);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        const p = 1 - b.beamWarn / 1.05;
        ctx.strokeStyle =
          b.crossBeam || b.coronaBeam
            ? `rgba(255, 224, 138, ${0.32 + p * 0.65})`
            : `rgba(232, 180, 255, ${0.3 + p * 0.65})`;
        ctx.lineWidth = 1.2 + p * 2.6;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(0, 18);
        ctx.lineTo(0, beamLen);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    if (b.beamWarn > 0 && !b.crossBeam && !b.coronaBeam) {
      const p = 1 - b.beamWarn / 1.05;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 210, 140, ${0.3 + p * 0.55})`;
      ctx.lineWidth = 2;
      if (b.twinBeam) {
        const sp = b.beamSpread || 0.35;
        const dir = Math.sign(b.beamSweep || 1);
        for (const s of [-1, 1]) {
          const a0 = Math.PI / 2 - s * sp;
          const a1 = a0 - s * dir * 0.42;
          ctx.beginPath();
          ctx.arc(0, 0, b.r + 24, Math.min(a0, a1), Math.max(a0, a1));
          ctx.stroke();
        }
      } else {
        const a0 = Math.PI / 2 - (b.beamAngle || 0);
        const a1 = a0 - Math.sign(b.beamSweep || 1) * 0.55;
        ctx.beginPath();
        ctx.arc(0, 0, b.r + 26, Math.min(a0, a1), Math.max(a0, a1));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Enhanced hexagonal energy barrier when Shield Pylons are online
  if (pylonsUp && b.entering <= 0) {
    ctx.save();
    const shieldPulse = 0.72 + 0.28 * Math.sin(b.age * 10);
    ctx.strokeStyle = `rgba(121, 227, 213, ${0.58 * shieldPulse})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, b.r + 14, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.strokeStyle = `rgba(196, 255, 248, ${0.3 * shieldPulse})`;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(0, 0, b.r + 14, 0.16, Math.PI - 0.16);
    ctx.stroke();
    for (const p of liveParts) {
      if (p.role !== 'pylon') continue;
      ctx.strokeStyle = `rgba(142, 245, 235, ${0.48 * shieldPulse})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -b.age * 24;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p.x - b.x, p.y - b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Draw the flagship body itself
  const charging = Math.max(0, 1 - b.fireIn / 0.55);
  ctx.save();
  ctx.scale(b.scale, b.scale);
  drawChassisBody(ctx, b, charging);

  if (b.exposedFor > 0 || b.overheated > 0) {
    ctx.save();
    ctx.strokeStyle = b.overheated > 0 ? 'rgba(255, 198, 112, 0.85)' : 'rgba(152, 255, 220, 0.78)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 48 + Math.sin(b.age * 16) * 2, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = b.overheated > 0 ? '#ffe49e' : '#b6ffe9';
    ctx.textAlign = 'center';
    ctx.font = '700 9px ui-monospace, monospace';
    ctx.fillText(b.overheated > 0 ? 'OVERHEATED — PUNISH ×2' : 'CORE EXPOSED ×2', 0, -50);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();

  // Boss Laser Tethers (Wing Pod tether OR Citadel rotating Laser Ring Cage)
  const tethers = getBossLaserTethers(b);
  for (const seg of tethers) {
    ctx.save();
    const pulse = 0.78 + 0.22 * Math.sin(b.age * 36);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = seg.color === '#9bf3f7' ? 'rgba(121, 227, 213, 0.36)' : 'rgba(255, 92, 148, 0.36)';
    ctx.lineWidth = 10 * pulse;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
    ctx.strokeStyle = seg.color === '#9bf3f7' ? '#d4fff8' : '#ffbbe0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
    ctx.restore();
  }

  // Kraken segmented armored tentacles (live articulated armor segments OR severed sparking stumps!)
  for (const p of b.parts) {
    if (!p.tentacle) continue;
    const sx = b.x + p.baseOx * 0.72 * b.scale;
    const sy = b.y + p.baseOy * 0.72 * b.scale;
    if (p.dead) {
      // Severed sparking hydraulic stump
      const ex = b.x + p.baseOx * 0.9 * b.scale;
      const ey = b.y + (p.baseOy + 9) * b.scale;
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = '#33292d';
      ctx.lineWidth = 5;
      ctx.stroke();
      drawDestroyedSocket(ctx, ex, ey, 9, b.age);
      ctx.restore();
      continue;
    }
    const mx = p.midX ?? p.x;
    const my = p.midY ?? p.y;
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, p.x, p.y);
    ctx.stroke();
    ctx.strokeStyle = b.palette.secondary;
    ctx.lineWidth = 6.8;
    ctx.stroke();

    // Articulated armored knuckle rings along the Bézier arm!
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      const inv = 1 - t;
      const kx = inv * inv * sx + 2 * inv * t * mx + t * t * p.x;
      const ky = inv * inv * sy + 2 * inv * t * my + t * t * p.y;
      ctx.fillStyle = b.palette.armor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(kx, ky, 5.2 - k * 0.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(kx, ky, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Repair Node emerald regen beams (with animated energy pulse beads flowing into core!) & Rail-Lance lasers
  for (const p of liveParts) {
    if (p.role === 'repair') {
      ctx.save();
      const pulse = 0.65 + 0.35 * Math.sin(b.age * 14);
      ctx.strokeStyle = `rgba(110, 255, 178, ${0.46 * pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -b.age * 28;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
      // Animated healing orbs streaming into boss hull
      for (let k = 0; k < 2; k++) {
        const frac = (b.age * 1.35 + k * 0.5) % 1;
        const hx = p.x + (b.x - p.x) * frac;
        const hy = p.y + (b.y - p.y) * frac;
        ctx.fillStyle = '#c8ffe0';
        ctx.beginPath();
        ctx.arc(hx, hy, 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    if (p.role === 'lance' && p.aimLock > 0) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-(p.aimAngle || 0));
      const locked = p.aimLock <= 0.28;
      ctx.strokeStyle = locked ? 'rgba(255, 72, 88, 0.94)' : 'rgba(255, 110, 118, 0.58)';
      ctx.lineWidth = locked ? 2.6 : 1.4;
      if (!locked) ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(0, 1200);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (p.role === 'tesla' && p.zapLock > 0 && p.zapAngles) {
      const pr = Math.min(1, 1 - p.zapLock / 0.52);
      ctx.save();
      for (const a of p.zapAngles) {
        ctx.strokeStyle = `rgba(128, 242, 255, ${0.32 + pr * 0.65})`;
        ctx.lineWidth = 1.4 + pr * 1.5;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 8);
        ctx.lineTo(p.x + Math.sin(a) * 520, p.y + 8 + Math.cos(a) * 520);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  }

  // Draw all live Boss Active Beams (Orbital MEGA-LASERS, Valkyrie Razor-Cross, Monolith Mirages, Rail-Lances & Crackling Lightning Zaps!)
  if (b.activeBeams && b.activeBeams.length > 0) {
    for (const bm of b.activeBeams) {
      const frac = Math.max(0, bm.life / bm.maxLife);
      const alpha = Math.min(1, frac * 2.2);
      if (bm.kind === 'mega') {
        // COLOSSAL ORBITAL MEGA-LASER COLUMN!
        const pulse = 0.88 + 0.12 * Math.sin(b.age * 52 + bm.x1 * 0.05);
        const hw = bm.hw * (0.45 + 0.55 * Math.min(1, frac * 3.5)) * pulse;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Outer blazing solar-orange plasma wall
        ctx.fillStyle = `rgba(255, 92, 36, ${0.36 * alpha})`;
        ctx.fillRect(bm.x1 - hw * 1.28, 0, hw * 2.56, h + 40);
        // Inner roaring amber-gold beam
        ctx.fillStyle = `rgba(255, 198, 92, ${0.84 * alpha})`;
        ctx.fillRect(bm.x1 - hw * 0.88, 0, hw * 1.76, h + 40);
        // Blinding white-hot center shaft
        ctx.fillStyle = `rgba(255, 253, 244, ${0.98 * alpha})`;
        ctx.fillRect(bm.x1 - hw * 0.44, 0, hw * 0.88, h + 40);
        // Top orbital aperture blast flare
        const flare = ctx.createRadialGradient(bm.x1, 14, 4, bm.x1, 14, hw * 1.9);
        flare.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        flare.addColorStop(0.45, `rgba(255, 168, 68, ${0.75 * alpha})`);
        flare.addColorStop(1, 'rgba(255, 92, 36, 0)');
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(bm.x1, 14, hw * 1.9, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (bm.kind === 'zap') {
        drawElectricBolt(ctx, bm.x1, bm.y1, bm.x2, bm.y2, bm.hw || 6, alpha, b.age + bm.x1 * 0.02 + bm.x2 * 0.01);
      } else {
        drawEnergyBeam(ctx, bm.x1, bm.y1, bm.x2, bm.y2, bm.hw || 7.5, bm.color || '#7ef5ff', alpha);
      }
    }
  }

  // Phase Transition Enrage Shockwave Ring!
  if (b.phaseShock > 0) {
    const p = 1 - b.phaseShock / 0.65;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255, 178, 92, ${(1 - p) * 0.9})`;
    ctx.lineWidth = 6 * (1 - p) + 1.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 44 + p * 230, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // 1. Orbital Slicer Grid Telegraph (Horizontal + Vertical laser crosshairs before slicing!)
  if (b.slicerGrid && !b.slicerGrid.fired) {
    const sg = b.slicerGrid;
    const p = Math.min(1, sg.t / sg.warn);
    const pulse = 0.65 + 0.35 * Math.sin(b.age * 36);
    ctx.save();
    for (const hy of sg.hLines) {
      ctx.fillStyle = `rgba(255, 92, 128, ${(0.06 + p * 0.14) * pulse})`;
      ctx.fillRect(0, hy - 9, w, 18);
      ctx.strokeStyle = `rgba(255, 142, 168, ${0.42 + p * 0.52})`;
      ctx.lineWidth = 1.4 + p * 1.4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();
    }
    for (const vx of sg.vLines) {
      ctx.fillStyle = `rgba(110, 240, 255, ${(0.06 + p * 0.14) * pulse})`;
      ctx.fillRect(vx - 9, 0, 18, h);
      ctx.strokeStyle = `rgba(142, 245, 255, ${0.42 + p * 0.52})`;
      ctx.lineWidth = 1.4 + p * 1.4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 2. Boss Black-Hole Vortex (accretion ring + dark event horizon + pull lines!)
  if (b.vortex) {
    const vx = b.vortex;
    const active = vx.t >= vx.warn;
    const prog = active ? Math.min(1, (vx.t - vx.warn) / 0.25) : Math.min(1, vx.t / vx.warn);
    const fadeOut = active ? Math.min(1, Math.max(0, (vx.warn + vx.dur - vx.t) / 0.35)) : 1;
    const rad = vx.r * (active ? 0.85 + 0.15 * Math.sin(b.age * 16) : 0.35 + prog * 0.55);
    ctx.save();
    ctx.translate(vx.x, vx.y);
    ctx.globalAlpha = fadeOut;
    if (!active) {
      ctx.strokeStyle = `rgba(210, 132, 255, ${0.35 + prog * 0.55})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.45, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(0, 0, rad * 0.45, 0, 0, rad * 2.3);
      aura.addColorStop(0, 'rgba(255, 168, 96, 0.58)');
      aura.addColorStop(0.42, 'rgba(186, 86, 255, 0.34)');
      aura.addColorStop(1, 'rgba(120, 40, 220, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 2.3, 0, TAU);
      ctx.fill();
      ctx.restore();
      // Inward gravity pull streaks
      ctx.strokeStyle = 'rgba(220, 175, 255, 0.48)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 8; i++) {
        const a = b.age * 2.8 + (i * TAU) / 8;
        const pFrac = (b.age * 1.9 + i * 0.21) % 1;
        const rOut = rad * (2.6 - pFrac * 1.6);
        const rIn = Math.max(rad * 0.7, rOut - 22);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.stroke();
      }
      // Pitch-black singularity event horizon core
      ctx.fillStyle = '#040208';
      ctx.strokeStyle = '#ffbe78';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.68, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Orbital Meteor Mortar Targets + Fiery Impact Bursts!
  if (b.meteorTargets && b.meteorTargets.length > 0) {
    for (const mt of b.meteorTargets) {
      if (mt.t < 0) continue;
      const p = Math.min(1, mt.t / mt.warn);
      ctx.save();
      ctx.translate(mt.x, mt.y);
      ctx.fillStyle = `rgba(255, 76, 52, ${0.12 + p * 0.22})`;
      ctx.beginPath();
      ctx.arc(0, 0, mt.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 130, 82, ${0.55 + p * 0.45})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, mt.r, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      // Closing inner countdown ring
      ctx.strokeStyle = '#fff0c8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, mt.r * (1 - p)), 0, TAU);
      ctx.stroke();
      // Crosshair ticks
      ctx.beginPath();
      ctx.moveTo(-mt.r - 6, 0); ctx.lineTo(-mt.r + 7, 0);
      ctx.moveTo(mt.r - 7, 0); ctx.lineTo(mt.r + 6, 0);
      ctx.moveTo(0, -mt.r - 6); ctx.lineTo(0, -mt.r + 7);
      ctx.moveTo(0, mt.r - 7); ctx.lineTo(0, mt.r + 6);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (b.meteorBursts && b.meteorBursts.length > 0) {
    for (const mb of b.meteorBursts) {
      const f = mb.life / mb.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(mb.x, mb.y, 4, mb.x, mb.y, mb.r * (1.28 - f * 0.25));
      g.addColorStop(0, `rgba(255, 250, 232, ${f})`);
      g.addColorStop(0.5, `rgba(255, 138, 58, ${f * 0.85})`);
      g.addColorStop(1, 'rgba(255, 58, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mb.x, mb.y, mb.r * 1.25, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Mirror Laser Guillotine Walls (pinching vertical plasma walls from screen edges!)
  if (b.mirrorWalls) {
    const mw = b.mirrorWalls;
    ctx.save();
    if (!mw.active) {
      const p = Math.min(1, mw.t / mw.warn);
      ctx.fillStyle = `rgba(218, 128, 255, ${0.14 + p * 0.22})`;
      ctx.fillRect(0, 0, 24, h);
      ctx.fillRect(w - 24, 0, 24, h);
      ctx.strokeStyle = `rgba(235, 182, 255, ${0.5 + p * 0.5})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(24, 0); ctx.lineTo(24, h);
      ctx.moveTo(w - 24, 0); ctx.lineTo(w - 24, h);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const fade = Math.min(1, Math.max(0, (mw.warn + mw.dur - mw.t) / 0.25));
      ctx.globalAlpha = fade;
      // Danger shaded crushed zones outside the walls
      ctx.fillStyle = 'rgba(148, 36, 196, 0.24)';
      ctx.fillRect(0, 0, mw.leftX, h);
      ctx.fillRect(mw.rightX, 0, w - mw.rightX, h);
      // Blazing vertical guillotine laser edges
      drawEnergyBeam(ctx, mw.leftX, 0, mw.leftX, h, 9, '#d88cff', fade);
      drawEnergyBeam(ctx, mw.rightX, 0, mw.rightX, h, 9, '#d88cff', fade);
    }
    ctx.restore();
  }

  // 5. Chain Lightning Web Nodes (floating Tesla orbs + telegraph links!)
  if (b.teslaNodes && b.teslaNodes.length > 0) {
    const warm = b.teslaNodes[0].t < b.teslaNodes[0].warn;
    if (warm) {
      const p = Math.min(1, b.teslaNodes[0].t / b.teslaNodes[0].warn);
      ctx.save();
      ctx.strokeStyle = `rgba(128, 242, 255, ${0.28 + p * 0.62})`;
      ctx.lineWidth = 1.6 + p * 1.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      for (let i = 0; i < b.teslaNodes.length; i++) {
        const nd = b.teslaNodes[i];
        if (i === 0) ctx.moveTo(nd.x, nd.y);
        else ctx.lineTo(nd.x, nd.y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    for (const nd of b.teslaNodes) {
      ctx.save();
      ctx.translate(nd.x, nd.y);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = warm ? '#7ef5ff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#7ef5ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5 + Math.sin(b.age * 24 + nd.x) * 2, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 6. Nova Expanding Pulse Shock-Rings (luminous ring with a clearly marked passable safe gap!)
  if (b.pulseRings && b.pulseRings.length > 0) {
    for (const pr of b.pulseRings) {
      if (pr.r <= 8) continue;
      // Convert game angle (0 = down, PI/2 = right) to Canvas arc angle (PI/2 = down, 0 = right)
      const gapCanvas = Math.PI / 2 - pr.gapAngle;
      const startArc = gapCanvas + pr.gapWidth * 0.5;
      const endArc = gapCanvas + TAU - pr.gapWidth * 0.5;
      const alpha = Math.min(1, pr.life * 1.8);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = pr.color || '#7ef5ff';
      ctx.globalAlpha = 0.42 * alpha;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, startArc, endArc);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.94 * alpha;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, startArc, endArc);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw all live destructible mechanical subsystems!
  for (const p of liveParts) {
    drawSubsystem(ctx, p, b);
  }
}
