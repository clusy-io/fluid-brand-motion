// The picture the agent makes: a small city at sunrise, flown over in 240 frames. Drawn with canvas calls
// from a tiny software camera, so any frame can be drawn at any size, as lines (while it is being built)
// or shaded (once it is rendered). Monochrome on purpose: indigo, lilac, white, like everything else.

export const ART_W = 1280, ART_H = 720, FRAMES = 240;
const hash = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---- the scene: lots on a 7 x 6 grid, a wide street through the middle ---------------------------------
export const BUILDINGS = (() => {
  const out = [];
  for (let gz = 0; gz < 6; gz++) for (let gx = 0; gx < 7; gx++) {
    if (gx === 3) continue;                                              // the street
    const n = gz * 7 + gx, tall = hash(n, 1), core = 1 - Math.hypot(gx - 3, gz - 2.5) / 4.2;
    const h = 0.9 + tall * 2.2 + Math.max(0, core) * (2.5 + hash(n, 2) * 4.5);
    const w = 1.45 + hash(n, 3) * 0.5, d = 1.45 + hash(n, 4) * 0.5;
    out.push({ x: (gx - 3) * 2.6, z: (gz - 2.5) * 2.6, w, d, h, n });
  }
  // the order the agent places them in: from the centre outwards, tallest first inside each ring
  return out.sort((a, b) => (Math.hypot(a.x, a.z) - a.h * 0.12) - (Math.hypot(b.x, b.z) - b.h * 0.12)).map((b, i) => ({ ...b, order: i }));
})();

/** The camera of frame k (0..239): a low arc around the city, descending, while the sun comes up. */
function view(k) {
  const p = k / (FRAMES - 1), az = 0.35 + p * 1.15, r = 30 - p * 6, y = 7.4 - p * 3.2;
  const C = [Math.sin(az) * r, y, Math.cos(az) * r], T = [0, 3.4 + p * 0.4, 0];
  let f = [T[0] - C[0], T[1] - C[1], T[2] - C[2]]; const fl = Math.hypot(...f); f = f.map((v) => v / fl);
  let rgt = [-f[2], 0, f[0]]; const rl = Math.hypot(...rgt); rgt = rgt.map((v) => v / rl);                    // right = f x up, normalised
  const up = [rgt[1] * f[2] - rgt[2] * f[1], rgt[2] * f[0] - rgt[0] * f[2], rgt[0] * f[1] - rgt[1] * f[0]];
  return { C, f, rgt, up, p, sunAz: 3.75, sun: 0.01 + p * 0.16 };
}
function projector(v, x0, y0, w, h) {
  const F = w * 1.15;
  return (X, Y, Z) => {
    const d = [X - v.C[0], Y - v.C[1], Z - v.C[2]];
    const zx = d[0] * v.f[0] + d[1] * v.f[1] + d[2] * v.f[2];
    const z = Math.max(0.2, zx);
    return [x0 + w / 2 + (F * (d[0] * v.rgt[0] + d[1] * v.rgt[1] + d[2] * v.rgt[2])) / z, y0 + h * 0.56 - (F * (d[0] * v.up[0] + d[1] * v.up[1] + d[2] * v.up[2])) / z, zx];
  };
}
const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

/** Where building number `order` stands on screen (its roof's centre), for the agent's pointer. */
export function buildingAt(order, k, x0, y0, w, h) {
  const b = BUILDINGS[Math.max(0, Math.min(BUILDINGS.length - 1, order))], P = projector(view(k), x0, y0, w, h);
  return P(b.x, b.h, b.z);
}

/** Draw frame k into the rectangle. mode 'wire': the first `built` buildings as lines (the newest one
 *  growing by `grow` 0..1). mode 'shaded': the rendered picture. */
export function drawArt(c, x0, y0, w, h, k, mode = 'shaded', built = BUILDINGS.length, grow = 1) {
  const v = view(k), P = projector(v, x0, y0, w, h), s = w / ART_W, shaded = mode === 'shaded';
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  // sky
  const horizon = P(v.C[0] + v.f[0] * 400, 0, v.C[2] + v.f[2] * 400)[1];
  if (shaded) {
    const g = c.createLinearGradient(0, y0, 0, horizon);
    g.addColorStop(0, '#150c4a'); g.addColorStop(0.55, '#3a2aa6'); g.addColorStop(0.86, '#8f8bea'); g.addColorStop(1, '#e9e8ff');
    c.fillStyle = g; c.fillRect(x0, y0, w, h);
    // the sun, low on the horizon, with its glow
    const sd = [Math.sin(v.sunAz), 0, Math.cos(v.sunAz)], sp = P(v.C[0] + sd[0] * 400, v.sun * 400, v.C[2] + sd[2] * 400);
    if (sp[2] > 0) {
      const glow = c.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], 330 * s);
      glow.addColorStop(0, 'rgba(255,255,255,0.95)'); glow.addColorStop(0.12, 'rgba(255,255,255,0.75)'); glow.addColorStop(0.4, 'rgba(201,200,255,0.3)'); glow.addColorStop(1, 'rgba(201,200,255,0)');
      c.fillStyle = glow; c.fillRect(x0, y0, w, h);
      c.fillStyle = '#fff'; c.beginPath(); c.arc(sp[0], sp[1], 30 * s, 0, 7); c.fill();
    }
    c.fillStyle = '#1a1058'; c.fillRect(x0, horizon, w, y0 + h - horizon);
    const gg = c.createLinearGradient(0, horizon, 0, y0 + h);
    gg.addColorStop(0, 'rgba(157,156,241,0.55)'); gg.addColorStop(0.35, 'rgba(69,52,182,0.25)'); gg.addColorStop(1, 'rgba(13,10,46,0.5)');
    c.fillStyle = gg; c.fillRect(x0, horizon, w, y0 + h - horizon);
  } else {
    c.fillStyle = '#1b1160'; c.fillRect(x0, y0, w, h);
  }
  // ground grid
  c.lineWidth = Math.max(1, 1.2 * s); c.strokeStyle = shaded ? 'rgba(201,200,255,0.16)' : 'rgba(157,156,241,0.32)';
  for (let i = -12; i <= 12; i++) for (const [a, b] of [[[i * 1.3, 0, -14], [i * 1.3, 0, 14]], [[-14, 0, i * 1.3], [14, 0, i * 1.3]]]) {
    const A = P(...a), B = P(...b); if (A[2] < 0.3 || B[2] < 0.3) continue;
    c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
  }
  // the street's light trail: something that moves from frame to frame
  if (shaded) {
    const u = ((k * 0.011) % 1), z0 = lerpN(-9, 9, u);
    for (let i = 0; i < 9; i++) { const a = P(0.25, 0.05, z0 - i * 0.35), b = P(0.25, 0.05, z0 - i * 0.35 - 0.3); if (a[2] < 0.3 || b[2] < 0.3) continue;
      c.strokeStyle = `rgba(255,255,255,${0.9 - i * 0.1})`; c.lineWidth = Math.max(1, 5 * s * (1 - i * 0.08)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  }
  // buildings, far to near
  const list = BUILDINGS.filter((b) => b.order < built).map((b) => ({ b, dist: Math.hypot(b.x - v.C[0], b.z - v.C[2]) })).sort((a, b) => b.dist - a.dist);
  const sunDir = [Math.sin(v.sunAz), Math.cos(v.sunAz)];
  for (const { b } of list) {
    const hh = b.h * (b.order === built - 1 ? grow : 1), x1 = b.x - b.w / 2, x2 = b.x + b.w / 2, z1 = b.z - b.d / 2, z2 = b.z + b.d / 2;
    const xs = v.C[0] > b.x ? x2 : x1, zs = v.C[2] > b.z ? z2 : z1;                       // the two sides that face the camera
    const top = [P(x1, hh, z1), P(x2, hh, z1), P(x2, hh, z2), P(x1, hh, z2)];
    const sideX = [P(xs, 0, z1), P(xs, 0, z2), P(xs, hh, z2), P(xs, hh, z1)], sideZ = [P(x1, 0, zs), P(x2, 0, zs), P(x2, hh, zs), P(x1, hh, zs)];
    if ([...top, ...sideX, ...sideZ].some((p) => p[2] < 0.3)) continue;
    if (shaded) {
      const litX = (xs > b.x ? 1 : -1) * sunDir[0], litZ = (zs > b.z ? 1 : -1) * sunDir[1];
      const tone = (l) => { const a = 0.1 + 0.08 * v.p + Math.max(0, l) * (0.4 + v.p * 0.5); return `rgb(${Math.round(38 + 190 * a)},${Math.round(26 + 195 * a)},${Math.round(120 + 135 * a)})`; };
      poly(c, sideX); c.fillStyle = tone(litX); c.fill();
      poly(c, sideZ); c.fillStyle = tone(litZ); c.fill();
      poly(c, top); c.fillStyle = `rgb(${Math.round(96 + 120 * v.p)},${Math.round(90 + 125 * v.p)},${Math.round(200 + 50 * v.p)})`; c.fill();
      // windows on the darker side: a few lit rows
      const dark = litX < litZ ? sideX : sideZ, rows = Math.max(2, Math.round(hh * 1.6));
      c.fillStyle = 'rgba(233,232,255,0.5)';
      for (let r = 1; r < rows; r++) for (let q = 1; q < 4; q++) { if (hash(b.n * 31 + r, q) < 0.45) continue;
        const u = q / 4, t = r / rows, px = dark[0][0] + (dark[1][0] - dark[0][0]) * u, py0 = dark[0][1] + (dark[1][1] - dark[0][1]) * u, py1 = dark[3][1] + (dark[2][1] - dark[3][1]) * u;
        c.fillRect(px - 1.6 * s, py0 + (py1 - py0) * t - 1.6 * s, 3.2 * s, 3.2 * s); }
      c.strokeStyle = 'rgba(13,10,46,0.35)'; c.lineWidth = Math.max(0.6, 1 * s);
    } else {
      c.strokeStyle = b.order === built - 1 ? '#ffffff' : 'rgba(201,200,255,0.9)'; c.lineWidth = Math.max(1, (b.order === built - 1 ? 2.6 : 1.7) * s);
      c.fillStyle = 'rgba(48,28,140,0.55)'; poly(c, sideX); c.fill(); poly(c, sideZ); c.fill(); poly(c, top); c.fill();
    }
    for (const f of [sideX, sideZ, top]) { poly(c, f); c.stroke(); }
  }
  c.restore();
}
const lerpN = (a, b, p) => a + (b - a) * p;

// ---- rendered frames, kept: sixteen screens show them at once ----------------------------------------
const cache = new Map();
/** A rendered frame as a small canvas (640 x 360). Frames are kept every fourth one: enough for a screen. */
export function frameImage(k) {
  const q = Math.max(0, Math.min(FRAMES - 1, Math.round(k / 4) * 4));
  if (!cache.has(q)) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; drawArt(cv.getContext('2d'), 0, 0, 640, 360, q, 'shaded'); cache.set(q, cv); }
  return cache.get(q);
}
