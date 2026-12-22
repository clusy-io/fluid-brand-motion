// The machinery the upright films share: pictures, windows onto them, type, the name, the grid, the wipe, the preview's
// player. A page loads the wide film's own take.js and lib.js before this file (its numbers, its words, its clock: so the
// words and the cuts are the wide film's), then its own scenes, which define renderAt(t) and call start().

const W = 1080, H = 1920;
const L = 65, WD = 950, TOP = 269, BOT = 1248;               // where words may stand: 14% to 65% of the height, 6% free at each side
const stage = document.getElementById('stage'), world = document.getElementById('world');
const Q = new URLSearchParams(location.search), RENDER = Q.get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
const between = (t, a, b) => t >= a && t < b;
const pad4 = (n) => String(n).padStart(4, '0');

// ---- words: the wide film's lines, broken again. A line that is not the wide film's, word for word, stops the page ------------
function broken(text, ...parts) {
  if (parts.join(' ') !== text) throw new Error(`not the wide film's words: "${parts.join(' ')}" for "${text}"`);
  return parts;
}

// ---- pictures ------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v; }
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b));
  cache.set(url, p);
  if (cache.size > 90) { const first = cache.keys().next().value; cache.get(first).then((b) => b.close && b.close()).catch(() => {}); cache.delete(first); }
  return p;
}
function el(parent, cls, html = '') { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; }
/** A window onto a picture of sw x sh: draw(url) puts a picture behind it (a promise; a picture it already shows is
 *  skipped), at([x, y, w, h], [sx, sy, sw, sh]) sets the window and the part of the picture that fills it. */
function hole(parent, cls, sw, sh) {
  const node = el(parent, `hole ${cls}`);
  const c = document.createElement('canvas'); c.width = sw; c.height = sh; node.appendChild(c);
  const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  let shown = null;
  return {
    node,
    draw(url) {
      if (url === shown) return Promise.resolve();
      return bitmap(url).then((b) => { ctx.drawImage(b, 0, 0, sw, sh); shown = url; });
    },
    at(rect, part = [0, 0, sw, sh]) {
      const k = rect[2] / part[2];
      Object.assign(node.style, { left: `${rect[0].toFixed(3)}px`, top: `${rect[1].toFixed(3)}px`, width: `${rect[2].toFixed(3)}px`, height: `${rect[3].toFixed(3)}px` });
      c.style.transform = `translate3d(${(-part[0] * k).toFixed(3)}px, ${(-part[1] * k).toFixed(3)}px, 0) scale(${k.toFixed(6)})`;
    },
  };
}
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));

/** A thing that only fades: it never moves. */
function fade(node, t, t0, { dur = 0.3, until = Infinity, out = 0.2 } = {}) {
  node.style.opacity = (clamp01((t - t0) / dur) * (1 - clamp01((t - until + out) / out))).toFixed(4);
}
/** A line that rises out of its own lower edge (the line's box clips it), then holds still. */
function rise(node, t, t0, dur = 0.5) {
  node.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, t0, dur)) * 104).toFixed(3)}%, 0)`;
  node.style.visibility = t >= t0 ? 'visible' : 'hidden';
}

// ---- large type: a centred block of lines, all one size: the size at which its longest line fills the width -----------
const posters = [];
/** lines: [text, class?]. top: where the block begins; or [from, to]: the block is centred between the two. Blocks of one
 *  group take each other's place, so they are all of one size. */
function poster(parent, lines, { width = WD, cap = 230, top = [TOP, BOT], lead = 1.1, group = null } = {}) {
  const nodes = lines.map(([text, cls]) => { const n = el(parent, `pline ${cls || ''}`, '<span></span>'); n.firstChild.textContent = text; return n; });
  posters.push({ nodes, width, cap, top, lead, group });
  return nodes;
}
function fitPosters() {
  const fits = (p) => Math.min(p.cap, ...p.nodes.map((n) => {
    n.style.fontSize = '100px';
    const box = n.classList.contains('box') ? 40 : 0;
    return 100 * (p.width - box) / (n.firstChild.offsetWidth - box);
  }));
  posters.forEach((p) => { p.size = fits(p); });
  for (const p of posters) {
    const size = p.group === null ? p.size : Math.min(...posters.filter((x) => x.group === p.group).map((x) => x.size));
    let y = Array.isArray(p.top) ? p.top[0] + (p.top[1] - p.top[0] - p.nodes.length * size * p.lead) / 2 : p.top;
    p.nodes.forEach((n) => { n.style.fontSize = `${size.toFixed(2)}px`; n.style.top = `${y.toFixed(1)}px`; y += size * p.lead; });
  }
}

// ---- the name: the Fluid lockup, alone or over SANDBOXES drawn in the wordmark's own cells (as in ../render-swarm) -----------
const LOCKUP = '/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg';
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
/** Fluid Sandboxes on two lines, both `h` tall. */
function nameTwo(parent, top, h = 118) {
  const word = `data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`;
  const n = el(parent, 'nameline', `<span><img src="${LOCKUP}" alt="" style="height:${h}px"><img src="${word}" alt="" style="height:${h}px;margin-top:${Math.round(h * 0.22)}px"></span>`);
  n.style.top = `${top}px`; return n;
}
/** Fluid on one line, `h` tall. */
function nameOne(parent, top, h = 150) {
  const n = el(parent, 'nameline', `<span><img src="${LOCKUP}" alt="" style="height:${h}px"></span>`);
  n.style.top = `${top}px`; return n;
}

// ---- the ground: the indigo sheet and its grid, still, the strong lines even about the middle -----------------------------
const grid = document.getElementById('grid');
{
  grid.width = W; grid.height = H;
  const g = grid.getContext('2d'), soft = 'rgba(157,156,241,0.08)', strong = 'rgba(157,156,241,0.20)';
  for (let k = 0, x = 12; x <= W; k++, x += 48) { g.fillStyle = k % 5 === 1 ? strong : soft; g.fillRect(x, 0, 1.5, H); }
  for (let k = 0, y = 24; y <= H; k++, y += 48) { g.fillStyle = k % 5 === 0 ? strong : soft; g.fillRect(0, y, W, 1.5); }
}
// ---- the wipe between scenes: twelve columns step up over the old scene and step away off the new one -------------
const wipe = document.getElementById('wipe');
const COLS = 12;
const cols = Array.from({ length: COLS }, (_, i) => { const c = el(wipe, 'col'); c.style.left = `${i * W / COLS}px`; c.style.width = `${W / COLS + 1}px`; return c; });
function wipeAt(t) {
  let cut = null, k = 0;
  CUTS.forEach((c, i) => { if (t >= c - 0.34 && t < c + 0.42) { cut = c; k = i; } });
  wipe.style.display = cut === null ? 'none' : '';
  if (cut === null) return;
  const back = k % 2 === 1;                                   // every other wipe runs right to left
  cols.forEach((c, i) => {
    const j = back ? COLS - 1 - i : i;
    const cover = prog(t, cut - 0.34 + j * 0.014, 0.17, 'outCubic'), leave = prog(t, cut + 0.02 + j * 0.014, 0.22, 'io');
    c.style.transformOrigin = leave > 0 ? '50% 0%' : '50% 100%';
    c.style.transform = `scaleY(${(leave > 0 ? 1 - leave : cover).toFixed(4)})`;
  });
}
/** Square tags at height `top`: in rows, or one under the other (cls 'pile'). ink: indigo tags for a light ground. */
function tags(parent, top, texts, cls = '', ink = '') {
  const n = el(parent, `row ${cls}`, texts.map((x) => `<span class="tag ${ink}">${x}</span>`).join(''));
  n.style.top = `${top}px`; return n;
}
const find = (root, k) => root.querySelector(`[data-k="${k}"]`);

// ---- the comparison both render films end on: two bars that start together and grow at one speed --------------------------
/** floor: the bars' foot. tall: the longer bar's height. long, short: seconds. The figure stands over the short bar.
 *  Returns draw(t, begin, faster): begin is the scene's start, faster is when the figure comes. */
function graph(parent, { floor, tall, who, small = [], cap = null, figure, long, short }) {
  el(parent, 'paper');
  const a = el(parent, 'gbar a', '<i></i><b></b>'), b = el(parent, 'gbar b', '<i></i><b></b>');
  a.style.left = '65px'; b.style.left = '570px';
  a.style.bottom = b.style.bottom = `${H - floor}px`;
  [[who[0], small[0], -15, 'a'], [who[1], small[1], 490, 'b']].forEach(([x, s, left, c]) => {
    const n = el(parent, `gwho ${c}`, `${x}${s ? `<small>${s}</small>` : ''}`);
    n.style.left = `${left}px`; n.style.top = `${floor + 10}px`;
  });
  if (cap) {
    const n = tags(parent, TOP, [cap], '', 'ink');
    n.style.left = '490px'; n.style.width = '540px';
    Object.assign(n.firstChild.style, { fontSize: '38px', padding: '0 24px', height: '74px' });
  }
  const fig = el(parent, 'gfig', `<div class="pline big"><span>${figure[0]}</span></div><div class="pline word"><span>${figure[1]}</span></div>`);
  fig.style.left = '490px'; fig.style.top = `${cap ? 420 : 380}px`;
  const lines = [...fig.children];
  return (t, begin, faster) => {
    const from = begin + 0.4, end = faster - 0.24, now = long * clamp01((t - from) / (end - from));
    [[a, Math.min(now, long)], [b, Math.min(now, short)]].forEach(([bar, s]) => {
      const h = tall * s / long;
      bar.firstChild.style.height = `${h.toFixed(2)}px`;
      bar.lastChild.style.bottom = `${(h + 16).toFixed(2)}px`; bar.lastChild.textContent = span(s);
      bar.lastChild.style.opacity = now >= short ? '1' : '0';
    });
    rise(lines[0], t, faster); rise(lines[1], t, faster + BEAT);
  };
}

/** The closing word is one size for every term: the size at which the longest fills the block. */
function fitTerm(term, terms, cap = 190) {
  let widest = 0; term.style.fontSize = '100px';
  for (const x of terms) { term.firstChild.textContent = x; widest = Math.max(widest, term.firstChild.offsetWidth - 40); }
  term.style.fontSize = `${Math.min(cap, 100 * (WD - 40) / widest).toFixed(2)}px`;
}

// ---- the page's start, and the preview's player ---------------------------------------------------------------------------
function start(before) {
  const seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
  seek.max = String(T.stop);
  function fit() { const s = Math.min(innerWidth / W, (innerHeight - (RENDER ? 0 : 40)) / H); stage.style.transform = RENDER ? '' : `scale(${s})`; }
  addEventListener('resize', fit); fit();
  let playing = false, t0 = 0, busy = false;
  async function tick() {
    if (!playing) return;
    const t = (performance.now() - t0) / 1000;
    if (t >= T.stop) { playing = false; play.textContent = 'Play'; return; }
    if (!busy) { busy = true; seek.value = String(t); clk.textContent = t.toFixed(2); await window.renderAt(t).catch(() => {}); busy = false; }
    requestAnimationFrame(tick);
  }
  play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; t0 = performance.now() - Number(seek.value) * 1000; if (playing) tick(); };
  seek.oninput = () => { playing = false; play.textContent = 'Play'; clk.textContent = Number(seek.value).toFixed(2); window.renderAt(Number(seek.value)); };
  Promise.all(['400 100px Geist', '500 100px Geist', '550 40px Geist', '500 30px "Geist Mono"'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready)
    .then(() => Promise.all([...document.images].map((i) => i.decode())))
    .then(() => { if (before) before(); fitPosters(); return window.renderAt(0); })
    .then(() => { window.OVERLAY_READY = true; }, (e) => { console.error(String(e)); });
}
