// Type, small pieces of the page and the checkerboard wipe. The look is the earlier films' (Geist, one indigo, square
// tags); the wipe is this film's own: the sheet turns over square by square, as a board is set up.
// index.html?shape=tall lays the same film out for a phone held upright; without it the film is 1920x1080.
export const TALL = new URLSearchParams(location.search).get('shape') === 'tall', [W, H] = TALL ? [1080, 1920] : [1920, 1080];
document.body.classList.toggle('tall', TALL);
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const EASE = { lin: (p) => p, smooth: (p) => p * p * (3 - 2 * p), outQuint: (p) => 1 - Math.pow(1 - p, 5), outCubic: (p) => 1 - Math.pow(1 - p, 3), io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) };
export const prog = (t, a, d = 0.6, e = 'outQuint') => EASE[e](clamp01((t - a) / d));
export const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export function el(parent, cls, html = '') { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; }
export function fade(node, t, t0, { dur = 0.25, until = Infinity, out = 0.2 } = {}) { node.style.opacity = (clamp01((t - t0) / dur) * (1 - clamp01((t - until + out) / out))).toFixed(4); }
/** A line that rises out of its own lower edge (its box clips it), then holds still; until: it goes up and away. */
export function rise(node, t, t0, { dur = 0.45, until = Infinity, out = 0.25 } = {}) {
  const go = EASE.io(clamp01((t - until + out) / out));
  node.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, t0, dur)) * 106 - go * 106).toFixed(3)}%, 0)`;
  node.style.visibility = t >= t0 && go < 1 ? 'visible' : 'hidden';
}
const posters = [];
/** Large centred lines, all one size: the size at which the longest fills the width (at most cap). */
export function poster(parent, lines, { width = 1640, cap = 200, top = null, lead = 1.12 } = {}) {
  const nodes = lines.map(([text, cls]) => { const n = el(parent, `pline ${cls || ''}`, '<span></span>'); n.firstChild.textContent = text; return n; });
  posters.push({ nodes, width, cap, top, lead });
  return nodes;
}
export function fitPosters() {
  for (const p of posters) {
    const size = Math.min(p.cap, ...p.nodes.map((n) => { n.style.fontSize = '100px'; return 100 * p.width / (n.firstChild.offsetWidth + (n.classList.contains('box') ? 40 : 0)); }));
    let y = p.top === null ? (H - p.nodes.length * size * p.lead) / 2 : p.top;
    p.nodes.forEach((n) => { n.style.fontSize = `${size.toFixed(2)}px`; n.style.top = `${y.toFixed(1)}px`; y += size * p.lead; });
  }
}
export const tags = (parent, cls, list) => el(parent, `row ${cls}`, list.map((x) => `<span class="tag">${x}</span>`).join(''));
export const tagIn = (row, t, t0, gap = 0.12) => [...row.children].forEach((c, i) => { const p = prog(t, t0 + i * gap, 0.35); c.style.opacity = clamp01((t - t0 - i * gap) / 0.12).toFixed(3); c.style.transform = `translateY(${((1 - p) * 26).toFixed(2)}px)`; });

const wipe = document.getElementById('wipe'), cells = [], ACROSS = W / 120, DOWN = H / 120;
for (let y = 0; y < DOWN; y++) for (let x = 0; x < ACROSS; x++) { const c = el(wipe, 'cell'); c.style.left = `${x * 120}px`; c.style.top = `${y * 120}px`; c.style.background = (x + y) % 2 ? '#3a2a9e' : '#4837b4'; cells.push([c, x, y]); }
/** cuts: the times at which one scene is exchanged for the next, under a full board of squares. */
export function wipeAt(t, cuts) {
  const k = cuts.findIndex((c) => t >= c - 0.36 && t < c + 0.4);
  wipe.style.display = k < 0 ? 'none' : '';
  if (k < 0) return;
  for (const [c, x, y] of cells) {
    const d = (k % 2 ? ACROSS - 1 - x : x) * 0.011 + y * 0.009 + ((x + y) % 2 ? 0.03 : 0);
    const on = prog(t, cuts[k] - 0.36 + d * 0.8, 0.13, 'outCubic'), off = prog(t, cuts[k] + 0.02 + d * 0.85, 0.15, 'io');
    c.style.transform = `scale(${(off > 0 ? 1 - off : on).toFixed(4)})`;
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
const SANDBOXES = `data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`;
/** The name as one line: the Fluid lockup and SANDBOXES in the same cells, both `h` tall. */
export const nameLine = (parent, cls) => el(parent, `nameline ${cls}`, `<span><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""><img src="${SANDBOXES}" alt=""></span>`);

