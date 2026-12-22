// Stand-ins, so that the page plays before any footage exists: a field of cells under a low sun, and a marked desktop.
// They show how a picture is composed (cool ground, one warm subject, movement towards the camera). They never go into a finished film.

const rnd = (x, z, s) => { const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const mixRgb = (a, b, p) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
const FOG = [232, 198, 182], LIT = [243, 222, 212], FRONT = [139, 124, 208], SIDE = [74, 57, 158], HERO = [[255, 142, 74], [240, 96, 32], [176, 58, 20]];

function field(g, seed, t, [x0, y0, w, h]) {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.translate(x0, y0);
  const hz = h * (0.5 + 0.04 * Math.min(0.5, Math.max(0, h / w - 1))), f = Math.max(w * 0.62, h * 0.55), cam = 2.5, X = (x, z) => w / 2 + f * x / z, Y = (y, z) => hz + f * (cam - y) / z;
  let s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, '#3b2aa0'); s.addColorStop(0.55, '#8b78cf'); s.addColorStop(1, `rgb(${FOG})`); g.fillStyle = s; g.fillRect(0, 0, w, hz + 1);
  s = g.createLinearGradient(0, hz, 0, h); s.addColorStop(0, `rgb(${FOG})`); s.addColorStop(0.3, '#a27ba8'); s.addColorStop(1, '#4b2f7d'); g.fillStyle = s; g.fillRect(0, hz, w, h - hz);
  const go = t * 2.6 + seed * 40, first = Math.floor(go), far = w < 500 ? 22 : 42;
  const slab = (cx, z, bw, bh, bd, c, fog) => {                                   // one block: its side, its front, its top
    const a = cx - bw / 2, b = cx + bw / 2, zb = z + bd, paint = (i, pts) => { g.fillStyle = mixRgb(c[i], FOG, fog); g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    const e = cx > 0 ? a : b; paint(2, [[X(e, z), Y(0, z)], [X(e, zb), Y(0, zb)], [X(e, zb), Y(bh, zb)], [X(e, z), Y(bh, z)]]);
    paint(0, [[X(a, z), Y(bh, z)], [X(b, z), Y(bh, z)], [X(b, zb), Y(bh, zb)], [X(a, zb), Y(bh, zb)]]); paint(1, [[X(a, z), Y(0, z)], [X(b, z), Y(0, z)], [X(b, z), Y(bh, z)], [X(a, z), Y(bh, z)]]);
  };
  const heroZ = 6.6, heroX = Math.sin(t * 0.8 + seed) * 0.5;
  for (let k = far; k >= 1; k--) {
    const iz = first + k, z = iz - go + 0.6; if (z < 1.7) continue; const fog = 1 - Math.exp(-z / 24), half = Math.min(60, Math.ceil(w / 2 / f * z) + 1), row = [];
    for (let ix = -half; ix <= half; ix++) if (Math.abs(ix) > 1) row.push(ix);
    row.sort((a, b) => Math.abs(b) - Math.abs(a)).forEach((ix) => { const v = rnd(ix, iz, seed); if (v > 0.18) slab(ix, z, 0.66, 0.16 + 1.5 * v * v * v, 0.66, [LIT, FRONT, SIDE], fog); });
    if (z > heroZ && z - 1 <= heroZ) {
      g.fillStyle = 'rgba(40,22,96,0.45)'; g.beginPath(); g.ellipse(X(heroX + 0.7, heroZ + 0.4), Y(0, heroZ + 0.4), f * 1.25 / heroZ, f * 0.2 / heroZ, 0, 0, 7); g.fill(); slab(heroX, heroZ, 1.3, 0.72, 1.7, HERO, 0.05);
    }
  }
  g.restore();
}

const board = document.createElement('canvas'); board.width = 1920; board.height = 1080;
/** A stand-in for the recording of a desktop: it says that it is one. */
function desktop(seed, t) {
  const g = board.getContext('2d'); g.fillStyle = '#241a63'; g.fillRect(0, 0, 1920, 1080);
  const win = (x, y, w, h, title) => { g.fillStyle = '#e9e9ee'; g.fillRect(x, y - 36, w, 36); g.fillStyle = '#4a4a55'; g.font = '500 20px Geist'; g.textAlign = 'center'; g.fillText(title, x + w / 2, y - 11); g.fillStyle = '#0d0b1e'; g.fillRect(x, y, w, h); g.textAlign = 'left'; };
  win(24, 60, 760, 948, 'Terminal'); win(...LIVE, 'Live view'); win(808, 732, 1088, 276, 'GPU');
  g.fillStyle = '#d9d8ff'; g.font = '500 30px "Geist Mono"'; ['$ python train.py', '', '  placeholder', '  record your real desktop here', '', `  time   ${(12 + t).toFixed(0)} s`, `  steps  ${Math.floor(4096 * (120 + t * 24)).toLocaleString('en-US')}`].forEach((s, i) => g.fillText(s, 56, 122 + i * 44));
  g.strokeStyle = '#9d9cf1'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 1040; x += 26) { const y = 800 + 26 * rnd(Math.floor(x / 26 + t * 4), 3, seed); if (x) g.lineTo(832 + x, y); else g.moveTo(832, y); } g.stroke();
  g.fillStyle = '#f2f2f6'; g.fillRect(0, 1036, 1920, 44); field(g, seed, t, LIVE); return board;
}

function placeholder(g, key, u, r, view) {
  const seed = [...(key === 'live' ? 'desk' : key)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7) % 23;
  if (key.startsWith('desk')) { g.imageSmoothingQuality = 'high'; g.drawImage(desktop(seed, u), ...cover(view || [0, 0, 1920, 1080], r), ...r); } else field(g, seed, u, r);
}
