// The launch film: a pure function of time, window.renderAt(seconds), in two shapes (?shape=tall is 1080x1920).
const Q = new URLSearchParams(location.search), TALL = Q.get('shape') === 'tall', SHAPE = TALL ? 'tall' : 'wide', RENDER = Q.get('mode') === 'render', DRAFT = Q.get('draft') === '1';
const W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, FPS = 60, T = window.TIMES, CUTS = window.CUTS;
document.documentElement.style.setProperty('--w', `${W}px`); document.documentElement.style.setProperty('--h', `${H}px`); document.body.classList.toggle('render', RENDER);
const clamp01 = (x) => Math.max(0, Math.min(1, x)), out = (t, a, d) => 1 - Math.pow(1 - clamp01((t - a) / d), 4);
const stage = document.getElementById('stage'), words = document.getElementById('words'), tint = document.getElementById('tint'), pic = document.getElementById('picture');
pic.width = W; pic.height = H; const ctx = pic.getContext('2d', { alpha: false }); ctx.imageSmoothingQuality = 'high';
const el = (parent, cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; };
const show = (n, on) => { n.style.visibility = on ? 'visible' : 'hidden'; };

// ---- the pictures --------------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b)));
  if (cache.size > 40) { const k = cache.keys().next().value; cache.get(k).then((b) => b.close()).catch(() => {}); cache.delete(k); }
  return cache.get(url);
}
async function picture(t) {
  let i = CUTS.length - 1; while (i > 0 && t < CUTS[i].at - 1e-6) i--;
  const c = CUTS[i]; if (!c.shot) return c;
  const u = t - c.at, n = c.from + Math.floor((u * FPS + 1e-4) * (c.rate || 1)), b = await bitmap(`/l4-launch/out/assets/${SHAPE}/${c.shot}/${String(n).padStart(4, '0')}.jpg`).catch((e) => { if (!DRAFT) throw e; });
  if (!b) { ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); return c; }                // (a still, before every shot is there)
  const [p0, p1] = c.push || [1.07, 1.0], z = p0 + (p1 - p0) * out(u, 0, 0.3), s = Math.max(W / b.width, H / b.height) * z, w = b.width * s, h = b.height * s;
  const x = W / 2 - w * (c.x ?? 0.5), y = (H - h) / 2;                    // a wide picture in the upright film: its middle stands where x says
  ctx.filter = c.grade || 'none'; ctx.drawImage(b, Math.min(0, Math.max(W - w, x)), y, w, h);
  return c;
}

// ---- the words -----------------------------------------------------------------------------------------------------------
/** One line, as large as its width allows. */
const lines = [];
function line(parent, cls, text, { width, cap = 1e4, mid, top }) { const n = el(parent, cls, '<span></span>'); n.firstChild.textContent = text; lines.push({ n, width, cap, mid, top }); return n; }
function fit() {
  for (const l of lines) {
    l.n.style.fontSize = '100px'; const size = Math.min(l.cap, 100 * l.width / l.n.firstChild.offsetWidth);
    l.n.style.fontSize = `${size.toFixed(2)}px`; l.n.style.top = `${(l.mid !== undefined ? l.mid - size * 0.52 : l.top).toFixed(1)}px`;
  }
}
const WIDE = TALL ? 950 : 1500, MID = TALL ? 540 : 340;
const WORDS = {}; for (const w of ['Train.', 'Infer.', 'Simulate.', 'Render.', 'Play.']) WORDS[w] = line(words, 'word', w, { width: WIDE, cap: TALL ? 380 : 430, mid: MID });
const L4 = TALL ? [line(words, 'word', 'NVIDIA', { width: 950, mid: 430 }), line(words, 'word', 'L4', { width: 700, cap: 520, mid: 800 })] : [line(words, 'word', 'NVIDIA L4', { width: 1760, mid: 235 })];
const NOW = line(words, 'now', 'Now on Fluid.', TALL ? { width: 760, cap: 128, mid: 1130 } : { width: 900, cap: 136, mid: 470 });

// ---- the last line, and the end card ---------------------------------------------------------------------------------------
const GLYPH = {
  S: ['███████', '██     ', '███████', '     ██', '███████'], A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'], D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '], O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '],
  X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'], E: ['███████', '██     ', '█████  ', '██     ', '███████'],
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

const last = el(words, 'last', '<canvas></canvas>'), sheet = last.firstChild; sheet.width = W; sheet.height = H;
{ const g = sheet.getContext('2d'); for (let x = 0; x <= W; x += 48) { g.fillStyle = `rgba(157,156,241,${x % 240 === 0 ? 0.2 : 0.08})`; g.fillRect(x, 0, 1.5, H); } for (let y = 24; y <= H; y += 48) { g.fillStyle = `rgba(157,156,241,${(y - 24) % 240 === 0 ? 0.2 : 0.08})`; g.fillRect(0, y, W, 1.5); } }
const SAY = TALL
  ? [['The best', 560, 0], ['GPU sandboxes', 715, 0], ['for your agents.', 870, 1]].map(([s, top, k]) => [line(last, 'say', s, { width: 950, cap: 143, top }), k])
  : [['The best GPU sandboxes', 330, 0], ['for your agents.', 540, 1]].map(([s, top, k]) => [line(last, 'say', s, { width: 1740, cap: 172, top }), k]);
const card = el(last, 'card'), px = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}px`).join(';');
const C = TALL
  ? { name: 268, logo: 62, gap: 26, cols: [[65, 384], [65, 920]], chip: 92, price: 240, hour: 84, spec: 54, rule: [65, 895, 950, 2], site: [1442, 92], bill: [0, 0], tag: 46 }
  : { name: 78, logo: 84, gap: 36, cols: [[176, 248], [1076, 248]], chip: 96, price: 222, hour: 68, spec: 64, rule: [959, 250, 2, 600], site: [930, 92], bill: [0, 0], tag: 50 };
{ const n = el(card, 'name', `<img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt="" style="height:${C.logo}px"><img src="${SANDBOXES}" alt="" style="height:${C.logo}px;margin-left:${C.gap}px">`); n.style.top = `${C.name}px`; }
const GPUS = [{ name: 'NVIDIA T4', price: '$1.00', gb: 16 }, { name: 'NVIDIA L4', price: '$1.35', gb: 24, fresh: true }];
GPUS.forEach((g, i) => {
  const [x, y] = C.cols[i], spec = TALL ? [`${g.gb} GB GPU memory`, '8 vCPUs, 16 GB memory'] : [`${g.gb} GB GPU memory`, '8 vCPUs', '16 GB memory'];
  const n = el(card, 'gpu', `<div class="chip" style="font-size:${C.chip}px">${g.name}${g.fresh ? `<span class="new" style="font-size:${C.tag}px;padding:${C.tag * 0.2}px ${C.tag * 0.4}px ${C.tag * 0.24}px;margin-left:${C.tag * 0.7}px">New</span>` : ''}</div>`
    + `<div class="price" style="font-size:${C.price}px;margin-top:${C.price * 0.09}px">${g.price}<small style="font-size:${C.hour}px">/ hour</small></div>`
    + spec.map((s, k) => `<div class="spec" style="font-size:${C.spec}px${k ? '' : `;margin-top:${C.spec * 0.42}px`}">${s}</div>`).join(''));
  n.style.left = `${x}px`; n.style.top = `${y}px`;
});
el(card, 'rule').style.cssText = px({ left: C.rule[0], top: C.rule[1], width: C.rule[2], height: C.rule[3] });
{ const n = el(card, 'foot site', 'fluid.sh'); n.style.cssText = px({ top: C.site[0], 'font-size': C.site[1] }); }

// ---- one moment ----------------------------------------------------------------------------------------------------------
window.TIMELINE = { fps: FPS, duration: T.stop, w: W, h: H, cuts: CUTS };
window.renderAt = async (t) => {
  t = Math.round(t * FPS) / FPS + 1e-7;
  const end = t >= T.best; show(last, end);
  if (!end) { show(card, false); for (const [n] of SAY) show(n, false); }
  if (end) {
    for (const [n, k] of SAY) { const a = k ? T.agents : T.best; show(n, t < T.card && t >= a); n.style.transform = `scale(${(1.05 - 0.05 * out(t, a, 0.35)).toFixed(5)})`; }
    show(card, t >= T.card); card.style.transform = `scale(${(1.045 - 0.045 * out(t, T.card, 0.45)).toFixed(5)})`;
    for (const n of [...Object.values(WORDS), ...L4, NOW]) show(n, false); tint.style.opacity = 0; return;
  }
  const c = await picture(t);
  for (const [k, n] of Object.entries(WORDS)) {
    const on = c.word === k; show(n, on); if (!on) continue;
    const first = CUTS.find((x) => x.word === k).at; n.classList.toggle('ink', !!c.ink);
    n.style.transform = `scale(${(1.14 - 0.14 * out(t, first, 0.3) + 0.03 * (t - first)).toFixed(5)})`;
  }
  const l4 = c.word === 'l4'; for (const n of L4) { show(n, l4); n.style.transform = `scale(${(1 + 0.012 * t).toFixed(5)})`; } show(NOW, l4 && t >= T.now);
  tint.style.background = l4 ? 'linear-gradient(180deg, rgba(30,14,110,0.62) 0%, rgba(30,14,110,0.34) 42%, rgba(30,14,110,0) 66%)' : '#1d0e6e'; tint.style.opacity = l4 ? 1 : c.word && !c.ink ? 0.32 : 0;
};

// ---- the preview's player --------------------------------------------------------------------------------------------------
const seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play'); seek.max = String(T.stop - 1 / FPS);
const size = () => { stage.style.transform = RENDER ? '' : `scale(${Math.min(innerWidth / W, (innerHeight - 40) / H)})`; }; addEventListener('resize', size); size();
let on = false, t0 = 0; const go = async () => { if (!on) return; const t = (performance.now() - t0) / 1000; if (t >= T.stop) { on = false; play.textContent = 'Play'; return; } seek.value = String(t); clk.textContent = t.toFixed(2); await renderAt(t).catch(() => {}); requestAnimationFrame(go); };
play.onclick = () => { on = !on; play.textContent = on ? 'Pause' : 'Play'; t0 = performance.now() - Number(seek.value) * 1000; go(); };
seek.oninput = () => { on = false; play.textContent = 'Play'; clk.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
Promise.all([400, 450, 500, 550, 600].map((w) => document.fonts.load(`${w} 100px Geist`))).then(() => document.fonts.ready).then(() => { fit(); return Promise.all([...document.images].map((i) => i.decode())); }).then(() => { window.OVERLAY_READY = true; if (!RENDER) renderAt(0); }, (e) => console.error(String(e)));
