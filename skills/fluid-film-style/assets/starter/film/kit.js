// The elements of a Fluid film. A page draws one moment at a time: window.renderAt(seconds). No CSS animation, no timers,
// no randomness that is not seeded: the same second always gives the same picture, so frames can be rendered in any order.

const Q = new URLSearchParams(location.search);
const TALL = Q.get('shape') === 'tall', SHAPE = TALL ? 'tall' : 'wide', RENDER = Q.get('mode') === 'render';
const W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, FPS = FILM.fps, BEAT = 60 / FILM.bpm;
const INDIGO = '#301c8c', WHITE = '#ffffff', OTHER = '#8c8c8c';
/** Where words may stand. Upright: between 14% and 65% of the height, 6% from the sides, because the apps cover the rest. */
const SAFE = TALL ? { x: 65, y: 269, w: 950, h: 979 } : { x: 110, y: 40, w: 1700, h: 1000 };
/** The value for this shape. */
const pick = (wide, tall) => (TALL ? tall : wide);

document.documentElement.style.setProperty('--w', `${W}px`); document.documentElement.style.setProperty('--h', `${H}px`);
document.body.classList.toggle('render', RENDER);
const stage = document.getElementById('stage'), words = document.getElementById('words');
const pic = document.getElementById('picture'); pic.width = W; pic.height = H;
const ctx = pic.getContext('2d', { alpha: false }); ctx.imageSmoothingQuality = 'high';

// ---- time -------------------------------------------------------------------------------------------------------------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const EASE = {
  lin: (p) => p,
  smooth: (p) => p * p * (3 - 2 * p),                                                  // the graph's bars
  outCubic: (p) => 1 - Math.pow(1 - p, 3),                                             // the wipe covers
  outQuint: (p) => 1 - Math.pow(1 - p, 5),                                             // a line rises, a thing lands
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),              // a camera move, the wipe leaves
};
const prog = (t, t0, dur = 0.4, ease = 'outQuint') => EASE[ease](clamp01((t - t0) / dur));

// ---- elements: made once; each is hidden until the moment that shows it asks for it -------------------------------------
const made = [];
function el(parent, cls, html = '') { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); made.push(n); return n; }
const show = (n, on = true) => { n.style.visibility = on ? 'visible' : 'hidden'; };
/** A line comes up out of its own lower edge in 0.4 s and then holds still. */
function rise(n, t, t0, dur = 0.4) { show(n, t >= t0); n.style.opacity = 1; n.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, t0, dur)) * 104).toFixed(3)}%, 0)`; }
/** It goes on up and out, as the next line rises into its place. */
function leave(n, t, t0, dur = 0.2) { const p = prog(t, t0, dur, 'io'); show(n, p < 1); n.firstChild.style.transform = `translate3d(0, ${(-p * 104).toFixed(3)}%, 0)`; }
/** A line that rises at `from` and goes on up as the next one rises into its place at `to`. */
const say = (n, t, from, to) => (t < to - 0.16 ? rise(n, t, from) : leave(n, t, to - 0.16));
/** Tags, notes and the price only fade. They never move. */
function fade(n, t, t0, dur = 0.3) { show(n, t >= t0); n.style.opacity = clamp01((t - t0) / dur).toFixed(4); }

// ---- large type: as large as the frame allows ---------------------------------------------------------------------------
const blocks = [];
const kern = (s) => s.replace(/\bTh/g, '<i>T</i>h');
/** Lines under each other, set as one block. The last of two or more stands in the white box and is a tenth smaller.
 *  texts: "|" breaks a line in the upright film. cap: the largest size. top: where the block begins (left out: centred). */
function block(texts, { width = SAFE.w, cap = pick(206, 190), top = SAFE.y, box = texts.length > 1, cls = '' } = {}) {
  const items = texts.map((s, i) => {
    const boxed = box && i === texts.length - 1, rows = TALL ? s.split('|') : [s.replace(/\|/g, ' ')];
    return { n: el(words, `pline ${boxed ? 'box' : ''} ${cls}`, `<span>${rows.map(kern).join('<br>')}</span>`), rows: rows.length, k: boxed && texts.length > 1 ? 0.9 : 1, lead: boxed ? 1.17 : 1.14 };
  });
  blocks.push({ items, width, cap, top }); return items.map((x) => x.n);
}
const widthAt100 = (n) => { n.style.fontSize = '100px'; return n.firstChild.offsetWidth; };
function fit() {
  for (const b of blocks) {
    const size = Math.min(b.cap, ...b.items.map((x) => 100 * b.width / widthAt100(x.n) / x.k));
    const high = b.items.reduce((s, x, i) => s + size * x.k * x.lead * x.rows + (i ? size * 0.1 : 0), 0);
    let y = b.top === null ? (H - high) / 2 : b.top;
    for (const x of b.items) { x.n.style.fontSize = `${(size * x.k).toFixed(2)}px`; x.n.style.top = `${y.toFixed(1)}px`; y += size * x.k * x.lead * x.rows + size * 0.1; }
  }
}

// ---- square tags --------------------------------------------------------------------------------------------------------
function tags(texts, top, { size = pick(30, 40), dark = false, left = null } = {}) {
  const n = el(words, 'tags', texts.map((s) => `<span class="tag ${dark ? 'dark' : ''}" style="font-size:${size}px;height:${Math.round(size * 2)}px;padding:0 ${Math.round(size * 0.85)}px">${s}</span>`).join(''));
  n.style.top = `${top}px`; if (left !== null) { n.style.justifyContent = 'flex-start'; n.style.left = `${left}px`; } return n;
}

// ---- the name: the lockup's file, then SANDBOXES drawn in the wordmark's own cells (6 by 10.5; the drop is half a cell right and a
// third of a cell down, at 32%). This is the one word that may be drawn: every other use of the logo takes the files in brand/. ------
const GLYPH = {
  S: ['███████', '██     ', '███████', '     ██', '███████'], A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'], D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '], O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '],
  X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'], E: ['███████', '██     ', '█████  ', '██     ', '███████'],
};
function cellWord(word) {
  const CW = 6, CH = 10.5, DX = 3, DY = 3.36, rows = [0, 1, 2, 3, 4].map((r) => [...word].map((ch) => GLYPH[ch][r]).join(' '));
  const runs = (ox, oy, o) => rows.map((row, y) => [...row.matchAll(/█+/g)].map((m) => `<rect x="${ox + m.index * CW}" y="${oy + y * CH}" width="${m[0].length * CW}" height="${CH}" opacity="${o}"/>`).join('')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length * CW + DX} ${5 * CH + DY}" shape-rendering="crispEdges" fill="#ffffff">${runs(DX, DY, 0.32)}${runs(0, 0, 1)}</svg>`;
}
const LOCKUP = 'brand/fluid-lockup-white.svg', SANDBOXES = `data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`;
/** One line in the wide film, two in the upright one. Returns its lines. h: the letters' height with their drop. */
function nameLine(top, h = pick(122, 112)) {
  const row = (html, y) => { const n = el(words, 'name', `<span style="gap:${Math.round(h * 0.43)}px">${html}</span>`); n.style.top = `${y}px`; return n; };
  const img = (src) => `<img src="${src}" style="height:${h}px" alt="">`;
  return TALL ? [row(img(LOCKUP), top), row(img(SANDBOXES), top + h * 1.22)] : [row(img(LOCKUP) + img(SANDBOXES), top)];
}

// ---- the ground: the indigo sheet and its fine grid ------------------------------------------------------------------------
const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
{
  const g = sheet.getContext('2d'); g.fillStyle = INDIGO; g.fillRect(0, 0, W, H);
  for (let x = 0; x <= W; x += 48) { g.fillStyle = `rgba(157,156,241,${x % 240 === 0 ? 0.2 : 0.08})`; g.fillRect(x, 0, 1.5, H); }
  for (let y = 24; y <= H; y += 48) { g.fillStyle = `rgba(157,156,241,${(y - 24) % 240 === 0 ? 0.2 : 0.08})`; g.fillRect(0, y, W, 1.5); }
}
const ground = () => ctx.drawImage(sheet, 0, 0);
/** The dark indigo that lies over a picture's upper part so that white words can be read. to: where it ends. */
function shade(to = pick(720, 1150), strong = 0.92) {
  const g = ctx.createLinearGradient(0, 0, 0, to); g.addColorStop(0, `rgba(24,14,78,${strong})`); g.addColorStop(0.61, `rgba(24,14,78,${(strong * 0.8).toFixed(3)})`); g.addColorStop(1, 'rgba(24,14,78,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, to);
}

// ---- pictures ------------------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b)));
  if (cache.size > 60) { const k = cache.keys().next().value; cache.get(k).then((b) => b.close()).catch(() => {}); cache.delete(k); }
  return cache.get(url);
}
/** The largest part of `view` that has the shape of r, around its middle. */
function cover(view, r) { const k = Math.min(view[2] / r[2], view[3] / r[3]), w = r[2] * k, h = r[3] * k; return [view[0] + (view[2] - w) / 2, view[1] + (view[3] - h) / 2, w, h]; }
/** Draws the picture u seconds into a shot into the rectangle r: filled, cropped around the middle, never squeezed.
 *  view: the part of a 1920x1080 recording that is seen, in its own pixels (left out: all of the picture). */
async function shot(key, u, r = [0, 0, W, H], view = null) {
  const s = SHOTS[key]; if (!s) { placeholder(ctx, key, u, r, view); return; }
  const n = Math.max(1, Math.min(s.frames, 1 + Math.floor(u * (s.fps || FPS) + 1e-4)));
  const b = await bitmap(`../out/assets/${s.wideOnly ? 'wide' : SHAPE}/${s.dir}/${String(n).padStart(4, '0')}.jpg`);
  const k = view ? b.width / 1920 : 1; ctx.drawImage(b, ...cover(view ? view.map((v) => v * k) : [0, 0, b.width, b.height], r), ...r);
}
/** A screen on the sheet: a thin white line around it and one soft shadow under it (shadow: how strong, 0 to 1). */
function frameAround(r, { line = 3, shadow = 1 } = {}) {
  if (shadow > 0) { ctx.save(); ctx.shadowColor = `rgba(13,10,46,${(0.55 * shadow).toFixed(3)})`; ctx.shadowBlur = 120; ctx.shadowOffsetY = 44; ctx.fillStyle = INDIGO; ctx.fillRect(...r); ctx.restore(); }
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(r[0] - line, r[1] - line, r[2] + 2 * line, r[3] + 2 * line);
}

// ---- one bar that counts: the time at its left end, the count at its right -------------------------------------------------
/** widest: the longest text of each end, so that the bar's length never changes. */
function counter(y, widest, { x = pick(296, 65), w = pick(1328, 950), size = pick(56, 52) } = {}) {
  const l = el(words, 'end'), r = el(words, 'end'); [l, r].forEach((n) => { n.style.fontSize = `${size}px`; n.style.top = `${y - size / 2}px`; });
  l.style.left = `${x}px`; r.style.left = 'auto'; r.style.right = `${W - x - w}px`;
  const by = pick(y - 8, y + size * 0.85); let a = 0, b = 0;                 // upright, the bar stands under its two ends
  return (p, left, right) => {
    if (!TALL && !a) { l.textContent = widest[0]; r.textContent = widest[1]; a = l.offsetWidth + 36; b = r.offsetWidth + 36; }
    l.textContent = left; r.textContent = right; show(l); show(r);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x + a, by, w - a - b, 16); ctx.fillStyle = WHITE; ctx.fillRect(x + a, by, (w - a - b) * clamp01(p), 16);
  };
}

// ---- the graph: two bars from one floor, to scale, that grow at one speed; the shorter one stops at its value -----------------
function graph({ caption, a, b, say, times, note }) {
  const tall = pick(620, 520), floor = pick(884, 1040), bw = pick(400, 430), ax = pick(130, 65), bx = pick(680, 585), room = tall * (1 - b.value / a.value);
  const cap = tags([caption], pick(84, 269), { size: pick(44, 40), dark: true, left: pick(1210, 65) });
  const who = [[a, ax, '#5c5c5c'], [b, bx, INDIGO]].map(([v, x, c]) => { const n = el(words, 'who', v.name); Object.assign(n.style, { left: `${x - 40}px`, width: `${bw + 80}px`, top: `${floor + 20}px`, fontSize: `${pick(60, 54)}px`, color: c }); return n; });
  const fig = [[a, ax, '#5c5c5c'], [b, bx, INDIGO]].map(([v, x, c]) => { const n = el(words, 'fig', say(v.value)); n.style.color = c; n.x = x + bw / 2; n.most = pick(200, 112); return n; });
  // the saving: wide, very large at the right; upright, in the room above the shorter bar
  const two = !TALL || room > 330, big = (two ? times : [times.join(' ')]).map((s, i) => {
    const n = el(words, 'pline left indigo', `<span>${s}</span>`), size = !two ? 88 : i ? pick(172, 104) : pick(300, 200);
    n.style.left = `${pick(1206, bx)}px`; n.style.width = `${pick(680, 430)}px`; n.style.fontSize = `${size}px`; n.want = size; return n;
  });
  const small = el(words, 'note', note.join('<br>')); Object.assign(small.style, { left: `${pick(1210, 65)}px`, top: `${pick(912, floor + 100)}px`, fontSize: `${pick(38, 38)}px` });
  let fits = null;
  const measure = () => {
    // one size for both numbers: the widest thing either says while it counts stays over its own bar, and inside the margins
    let widest = 0; fig[0].style.fontSize = '100px'; for (let i = 0; i <= 200; i++) { fig[0].textContent = say(a.value * i / 200); widest = Math.max(widest, fig[0].offsetWidth); }
    fits = Math.min(fig[0].most, 100 * (bw + pick(60, 0)) / widest); fig.forEach((n) => { n.style.fontSize = `${fits}px`; });
    big.forEach((n) => { n.style.fontSize = '100px'; n.size = Math.min(n.want, 100 * pick(660, 430) / n.firstChild.offsetWidth); n.style.fontSize = `${n.size}px`; });
    const high = big.reduce((s, n) => s + n.size * 1.04, 0); let y = TALL ? floor - tall * b.value / a.value - fits - 40 - high : (H - high) / 2 + 30;
    big.forEach((n) => { n.style.lineHeight = 1.04; n.style.top = `${y}px`; y += n.size * 1.04; });
  };
  return (t, { grow, grown, times: said }) => {
    if (!fits) measure();
    ctx.fillStyle = WHITE; ctx.fillRect(0, 0, W, H);
    const now = a.value * EASE.smooth(clamp01((t - grow) / (grown - grow)));                           // one speed for both: a unit is the same height in each
    [[a, ax, OTHER], [b, bx, INDIGO]].forEach(([v, x, c], i) => {
      const h = tall * Math.min(now, v.value) / a.value; ctx.fillStyle = c; ctx.fillRect(x, floor - h, bw, h);
      const n = fig[i]; n.textContent = say(Math.min(now, v.value)); n.style.left = `${n.x - n.offsetWidth / 2}px`; n.style.top = `${floor - h - fits - 14}px`; fade(n, t, grow, 0.2);
    });
    who.forEach((n) => show(n)); show(cap); cap.style.opacity = 1; fade(small, t, grow, 0.3); big.forEach((n, i) => rise(n, t, said + i * BEAT));
  };
}

// ---- the wipe: columns step up over the old scene and step away off the new one; every other one runs back -----------------------
const COLS = pick(12, 8), wipe = document.getElementById('wipe');
const cols = Array.from({ length: COLS }, (_, i) => { const c = document.createElement('div'); c.className = 'col'; c.style.left = `${i * W / COLS}px`; c.style.width = `${W / COLS + 1}px`; wipe.appendChild(c); return c; });
function wipeAt(t) {
  const k = CUTS.findIndex((c) => t >= c - 0.34 && t < c + 0.42); wipe.style.display = k < 0 ? 'none' : ''; if (k < 0) return;
  cols.forEach((c, i) => {
    const j = k % 2 ? COLS - 1 - i : i, cover = prog(t, CUTS[k] - 0.34 + j * 0.17 / COLS, 0.17, 'outCubic'), gone = prog(t, CUTS[k] + 0.02 + j * 0.17 / COLS, 0.22, 'io');
    c.style.transformOrigin = gone > 0 ? '50% 0%' : '50% 100%'; c.style.transform = `scaleY(${(gone > 0 ? 1 - gone : cover).toFixed(4)})`;
  });
}

// ---- the end card's price ----------------------------------------------------------------------------------------------------------
function price(text, per, top, { size = pick(330, 360), under = pick(80, 76) } = {}) {
  const n = el(words, 'price', `<b style="font-size:${size}px">${text}</b><span style="font-size:${under}px;margin-top:6px">${per}</span>`); n.style.top = `${top}px`; return n;
}

// ---- the page's run: scenes, the preview's player ------------------------------------------------------------------------------------
/** scenes: [[from, draw(t)], ...] in order. Everything is hidden first; a scene shows what it needs. */
function run(scenes) {
  window.TIMELINE = { fps: FPS, duration: T.stop, w: W, h: H };
  window.renderAt = async (t) => {
    t = Math.round(t * FPS) / FPS + 1e-7; made.forEach((n) => { if (n.parentNode === words) show(n, false); });
    let k = scenes.length - 1; while (k > 0 && t < scenes[k][0]) k--;
    ctx.globalAlpha = 1; await scenes[k][1](t); wipeAt(t);
  };
  const seek = document.getElementById('seek'), clock = document.getElementById('clock'), play = document.getElementById('play'); seek.max = String(T.stop - 1 / FPS);
  const size = () => { stage.style.transform = RENDER ? '' : `scale(${Math.min(innerWidth / W, (innerHeight - 40) / H)})`; }; addEventListener('resize', size); size();
  if (Q.get('guides')) { const g = document.getElementById('guides'); g.style.display = 'block'; g.innerHTML = `<div style="left:${SAFE.x}px;top:${SAFE.y}px;width:${SAFE.w}px;height:${SAFE.h}px"></div>`; }
  let on = false, t0 = 0;
  const go = async () => { if (!on) return; const t = (performance.now() - t0) / 1000; if (t >= T.stop) { on = false; play.textContent = 'Play'; return; } seek.value = String(t); clock.textContent = t.toFixed(2); await renderAt(t); requestAnimationFrame(go); };
  play.onclick = () => { on = !on; play.textContent = on ? 'Pause' : 'Play'; t0 = performance.now() - Number(seek.value) * 1000; go(); };
  seek.oninput = () => { on = false; play.textContent = 'Play'; clock.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
  Promise.all([400, 450, 500, 550].map((w) => document.fonts.load(`${w} 100px Geist`)).concat(document.fonts.load('500 100px "Geist Mono"'))).then(() => document.fonts.ready)
    .then(() => Promise.all([...document.images].map((i) => i.decode()))).then(() => { fit(); return renderAt(0); })
    .then(() => { window.OVERLAY_READY = true; }, (e) => console.error(String(e)));
}
