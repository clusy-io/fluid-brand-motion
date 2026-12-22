// The machinery: easing, the recorded pictures, type on a canvas, the game's own keys. film.js holds the film itself.
const TALL = new URLSearchParams(location.search).get('shape') === 'tall', W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, FPS = 60;
const INDIGO = '#301c8c', DEEP = '#1e0f66', LILAC = '#9d9cf1', WHITE = '#ffffff';
const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p, outQuint: (p) => 1 - Math.pow(1 - p, 5), outCubic: (p) => 1 - Math.pow(1 - p, 3), smooth: (p) => p * p * (3 - 2 * p),
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
};
const prog = (t, a, d = 0.5, ease = 'outQuint') => EASE[ease](clamp01((t - a) / d));
const canvas = document.getElementById('c'), ctx = canvas.getContext('2d', { willReadFrequently: true });
canvas.width = W; canvas.height = H; [canvas, canvas.parentNode].forEach((e) => { e.style.width = `${W}px`; e.style.height = `${H}px`; });
const RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);

// ---- pictures ------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v; }
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b));
  cache.set(url, p);
  if (cache.size > 60) { const first = cache.keys().next().value; cache.get(first).then((b) => b.close && b.close()).catch(() => {}); cache.delete(first); }
  return p;
}
const TK = window.TAKE.takes;
/** The recorded picture of a take at a turn of the game (turns are places in the level; 4 of them make a jump). */
function nAt(take, turn) { const k = TK[take]; return Math.max(0, Math.min(k.n - 1, Math.round((turn - k.from) * FPS / k.tps))); }
const pic = (take, turn) => bitmap(`/screen/out/assets/${TALL && take !== 'desk' ? 'tall/' : ''}${take}/${String(nAt(take, turn)).padStart(5, '0')}.jpg`);
/** A piece whose speed changes on the way is recorded picture for picture as the film shows it. */
const shot = (take, secs) => bitmap(`/screen/out/assets/${TALL && take !== 'desk' ? 'tall/' : ''}${take}/${String(Math.max(0, Math.min(TK[take].n - 1, Math.round(secs * FPS)))).padStart(5, '0')}.jpg`);
const turnOf = (take, secs) => TK[take].turns[Math.max(0, Math.min(TK[take].n - 1, Math.round(secs * FPS)))];
/** The key the model had last answered at a turn: [the turn it was asked, the word, the three scores]. */
function saidAt(take, turn) { let got = TK[take].asked[0]; for (const a of TK[take].asked) if (a[0] <= turn + 1e-6) got = a; return got; }

// ---- type ----------------------------------------------------------------------------------------------------
function font(c, size, weight = 450, mono = false) { c.font = `${weight} ${size}px ${mono ? '"Geist Mono"' : 'Geist'}`; c.letterSpacing = `${(mono ? -0.02 : size > 60 ? -0.045 : -0.025) * size}px`; }
function widthOf(c, s, size, weight, mono) { c.save(); font(c, size, weight, mono); const w = c.measureText(s).width; c.restore(); return w; }
/** One line. rise 0..1: it comes up out of its own lower edge, then holds still. */
function line(c, s, x, y, size, { color = WHITE, weight = 450, align = 'center', rise = 1, mono = false, alpha = 1 } = {}) {
  if (rise <= 0 || alpha <= 0) return;
  c.save(); font(c, size, weight, mono); c.fillStyle = color; c.globalAlpha *= alpha; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const w = c.measureText(s).width, left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  if (rise < 1) { c.beginPath(); c.rect(left - 40, y - size * 0.98, w + 80, size * 1.26); c.clip(); }
  c.fillText(s, left, y + (1 - rise) * size * 1.26); c.restore();
}
/** A row of square tags, centred on x. */
function tags(c, list, x, y, { size = 34, h = 68, pad = 26, gap = 18, bg = WHITE, ink = INDIGO, alpha = 1, rise = 1, weight = 520 } = {}) {
  if (alpha <= 0 || rise <= 0) return;
  c.save(); c.globalAlpha *= alpha; const ws = list.map((s) => widthOf(c, s, size, weight) + pad * 2); let left = x - (ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1)) / 2;
  if (rise < 1) { c.beginPath(); c.rect(0, y, W, h); c.clip(); c.translate(0, (1 - rise) * h); }
  list.forEach((s, i) => { c.fillStyle = bg; c.fillRect(left, y, ws[i], h); font(c, size, weight); c.fillStyle = ink; c.textBaseline = 'alphabetic'; c.fillText(s, left + pad, y + h / 2 + size * 0.355); left += ws[i] + gap; });
  c.restore();
}

/** Square tags in a row that ends at x: [[words, ground, ink, rise], ...]. */
function row(c, list, x, y, { size = 88, h = 132, pad = 36, gap = 16 } = {}) {
  const ws = list.map(([s]) => widthOf(c, s, size, 520) + pad * 2); let left = x - ws.reduce((a, b) => a + b, 0) - gap * (list.length - 1);
  list.forEach(([s, bg, ink, rise], i) => { if (rise > 0) { c.save(); c.beginPath(); c.rect(left, y, ws[i], h); c.clip(); c.translate(0, (1 - rise) * h); c.fillStyle = bg; c.fillRect(left, y, ws[i], h); font(c, size, 520); c.fillStyle = ink; c.textBaseline = 'alphabetic'; c.fillText(s, left + pad, y + h / 2 + size * 0.355); c.restore(); } left += ws[i] + gap; });
}

// ---- type that stands in the game's sky: indigo on the sky, lilac where something indigo is behind it, and the runner
// always in front ----------------------------------------------------------------------------------------------------
const layer = new OffscreenCanvas(W, 620), lc = layer.getContext('2d', { willReadFrequently: true });
/** paint(c) draws the words, in indigo, on an empty sheet. */
function behind(paint, h = 560, y0 = 0, eye = null) {
  lc.clearRect(0, 0, W, 620); paint(lc);
  if (eye) { lc.save(); lc.globalCompositeOperation = 'destination-out'; lc.beginPath(); lc.arc(eye[0], eye[1], eye[2], 0, 7); lc.fill(); lc.restore(); }
  const under = ctx.getImageData(0, y0, W, h), over = lc.getImageData(0, 0, W, h), u = under.data, o = over.data;
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < W) {                                                     // runs of dark pixels: a block turns the letters lilac, a cable does not
      let e = x, i0 = (y * W + x) * 4; const dark = u[i0 + 1] < 140; while (e < W && (u[(y * W + e) * 4 + 1] < 140) === dark) e++;
      const block = dark && e - x > 14;
      for (let k = x, i = i0; k < e; k++, i += 4) {
        if (!o[i + 3]) continue;
        const g = u[i + 1], a = (o[i + 3] / 255) * (g > 180 ? Math.max(0, (250 - g) / 70) : 1), q = block ? Math.max(0, Math.min(1, (g - 34) / 116)) : 1;
        u[i] += (157 + (48 - 157) * q - u[i]) * a; u[i + 1] += (156 + (28 - 156) * q - u[i + 1]) * a; u[i + 2] += (241 + (140 - 241) * q - u[i + 2]) * a;
      }
      x = e;
    }
  }
  ctx.putImageData(under, 0, y0);
}

// ---- the keys, as the replay draws them -------------------------------------------------------------------------
function arrow(c, cx, cy, s, word, color) {
  c.save(); c.translate(cx, cy); c.rotate({ right: 0, down: Math.PI / 2, up: -Math.PI / 2 }[word]); c.fillStyle = color; c.beginPath();
  [[0.34, 0], [-0.02, -0.34], [-0.02, -0.11], [-0.34, -0.11], [-0.34, 0.11], [-0.02, 0.11], [-0.02, 0.34]].forEach(([x, y], i) => (i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)));
  c.closePath(); c.fill(); c.restore();
}
function keycap(c, x, y, size, word, on, press = 0) {
  if (on) { c.fillStyle = INDIGO; c.fillRect(x, y + press, size, size); if (word) arrow(c, x + size / 2, y + press + size / 2, size * 0.86, word, WHITE); return; }
  c.strokeStyle = LILAC; c.lineWidth = Math.max(3, size * 0.014); c.strokeRect(x + c.lineWidth / 2, y + c.lineWidth / 2, size - c.lineWidth, size - c.lineWidth); if (word) arrow(c, x + size / 2, y + size / 2, size * 0.86, word, LILAC);
}

// ---- the indigo sheet and its grid --------------------------------------------------------------------------------
const sheet = new OffscreenCanvas(W, H);
{
  const g = sheet.getContext('2d'); g.fillStyle = INDIGO; g.fillRect(0, 0, W, H);
  for (let x = 0; x <= W; x += 48) { g.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.16)' : 'rgba(157,156,241,0.06)'; g.fillRect(x, 0, 1.5, H); }
  for (let y = 24; y <= H; y += 48) { g.fillStyle = (y - 24) % 240 === 0 ? 'rgba(157,156,241,0.16)' : 'rgba(157,156,241,0.06)'; g.fillRect(0, y, W, 1.5); }
}
// ---- the wipe: twelve columns of the game's own indigo step up over the old scene and away off the new one ----------
function wipe(t, cut, color = '#4533ae') {
  if (t < cut - 0.34 || t > cut + 0.42) return;
  for (let i = 0; i < 12; i++) {
    const cover = prog(t, cut - 0.34 + i * 0.014, 0.17, 'outCubic'), leave = prog(t, cut + 0.02 + i * 0.014, 0.22, 'io'), h = H * (leave > 0 ? 1 - leave : cover);
    ctx.fillStyle = color; ctx.fillRect(i * W / 12, leave > 0 ? 0 : H - h, W / 12 + 1, h);
  }
}

// ---- the name: the lockup, and SANDBOXES drawn in the wordmark's own cells (6 by 10.5, a drop half a cell right and a
// third of a cell down at 32%), the letters of the same block face FLUID is drawn in ---------------------------------------
const GLYPH = {
  S: ['███████', '██     ', '███████', '     ██', '███████'],
  A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'],
  D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '],
  O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '],
  X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'],
  E: ['███████', '██     ', '█████  ', '██     ', '███████'],
};
function cellWord(word) {
  const CW = 6, CH = 10.5, DX = 3, DY = 3.36;
  const rows = [0, 1, 2, 3, 4].map((r) => [...word].map((ch) => GLYPH[ch][r]).join(' '));
  const runs = (ox, oy, o) => rows.map((row, y) => {
    let out = '', x = 0; const cs = [...row];
    while (x < cs.length) {
      if (cs[x] === ' ') { x++; continue; }
      const a = x; while (x < cs.length && cs[x] !== ' ') x++;
      out += `<rect x="${ox + a * CW}" y="${oy + y * CH}" width="${(x - a) * CW}" height="${CH}"${o === 1 ? '' : ` opacity="${o}"`}/>`;
    }
    return out;
  }).join('');
  const w = [...rows[0]].length * CW + DX, h = 5 * CH + DY;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" fill="#ffffff">${runs(DX, DY, 0.32)}${runs(0, 0, 1)}</svg>`;
}
async function picture(src) { const i = new Image(); i.src = src; await i.decode(); return i; }

function player(stop) {
  const stage = document.getElementById('stage'), seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
  seek.max = String(stop); let playing = false, t0 = 0, busy = false;
  function fit() { const s = Math.min(innerWidth / W, (innerHeight - (RENDER ? 0 : 40)) / H); stage.style.transform = RENDER ? '' : `scale(${s})`; }
  addEventListener('resize', fit); fit();
  async function tick() { if (!playing) return; const t = (performance.now() - t0) / 1000; if (t >= stop) { playing = false; return; } if (!busy) { busy = true; seek.value = String(t); clk.textContent = t.toFixed(2); await renderAt(t).catch(() => {}); busy = false; } requestAnimationFrame(tick); }
  play.onclick = () => { playing = !playing; t0 = performance.now() - Number(seek.value) * 1000; if (playing) tick(); };
  seek.oninput = () => { playing = false; clk.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
  Promise.all([document.fonts.load('450 100px Geist'), document.fonts.load('520 100px Geist'), document.fonts.load('500 30px "Geist Mono"')]).then(() => document.fonts.ready).then(prepare).then(() => renderAt(0))
    .then(() => { window.OVERLAY_READY = true; }, (e) => { console.error(String(e)); });
}
