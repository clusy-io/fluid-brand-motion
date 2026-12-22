// A vision model learns to write CAD code. One part comes together out of the air, a line of the model's code to a beat; the
// desktop it happens on; the same picture before and after the training; the same picture asked again all through it, with the
// two lines that draws; how many parts it got right; those parts; the name. Every solid is what the model's own code built.
// Every number comes from take.js, which numbers.py makes from the run's records.
const W = 1920, H = 1080, K = window.TAKE;
const world = document.getElementById('world'), stage = document.getElementById('stage');
const RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
const A = '/parts/out/assets';

// ---- the clock: "Cat Walk", 130 beats a minute, from 82.889 s of the track; everything begins on a beat ---------------------
const FPS = 60, BEAT = 60 / 130, at = (b) => b * BEAT;
const T = Object.fromEntries(Object.entries(K.beats).map(([k, b]) => [k, at(b)])); T.stop = Math.round(T.stop * 10) / 10;
window.TIMELINE = { fps: FPS, duration: T.stop };

const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, p) => a + (b - a) * p;
const EASE = { lin: (p) => p, smooth: (p) => p * p * (3 - 2 * p), outQuint: (p) => 1 - Math.pow(1 - p, 5), outCubic: (p) => 1 - Math.pow(1 - p, 3), io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2) };
const prog = (t, a, d = 0.6, ease = 'outQuint') => EASE[ease](clamp01((t - a) / d));
const between = (t, a, b) => t >= a && t < b;
const el = (parent, cls, html = '') => { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; };
const up = (parent, cls, text) => el(parent, `up ${cls}`, `<span>${text}</span>`);
/** A line rises out of its own lower edge, holds still, and leaves by a fade. */
function rise(n, t, a, until = Infinity, d = 0.45) {
  n.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, a, d)) * 104).toFixed(3)}%, 0)`;
  n.style.opacity = (1 - clamp01((t - until + 0.18) / 0.18)).toFixed(4); n.style.visibility = t >= a && t < until ? 'visible' : 'hidden';
}
const fade = (n, t, a, until = Infinity, d = 0.3) => { n.style.opacity = (clamp01((t - a) / d) * (1 - clamp01((t - until + 0.2) / 0.2))).toFixed(4); };
function place(n, x, y, s, o = 1) { n.style.opacity = clamp01(o).toFixed(4); n.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${s.toFixed(5)})`; }

// ---- pictures --------------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v; }
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b));
  cache.set(url, p);
  if (cache.size > 60) { const f = cache.keys().next().value; cache.get(f).then((b) => b.close()).catch(() => {}); cache.delete(f); }
  return p;
}
function screen(parent, w, h, x = 0, y = 0) {
  const node = el(parent, 'scr'), c = document.createElement('canvas'); c.width = w; c.height = h; node.appendChild(c); node.style.left = `${x}px`; node.style.top = `${y}px`;
  const g = c.getContext('2d'); let shown = null;
  return { node, draw(url) { return url === shown ? Promise.resolve() : bitmap(url).then((b) => { g.drawImage(b, 0, 0, w, h); shown = url; }); } };
}
const pad = (n, k) => String(n).padStart(k, '0');
const shot = (name, sec) => `${A}/${name}/${pad(Math.max(0, Math.min(K.shots[name] - 1, Math.round(sec * FPS))), 5)}.jpg`;
const desk = (sec) => `${A}/desk/${pad(Math.max(1, Math.min(K.shots.desk, 1 + Math.round(sec * FPS))), 5)}.jpg`;

// ---- 1: the part builds itself; 2: the desktop ---------------------------------------------------------------------------
const s1 = el(world, 'scene');
const deskScr = screen(s1, W, H), build = screen(s1, W, H);
const title = [up(s1, 'big1 a', K.title[0]), up(s1, 'big1 b', K.title[1])];
const steps = K.build.steps.map((x) => el(s1, 'step', `<div class="up what"><span>${x.what}</span></div><div class="code">${x.code.join('\n')}</div>`));
const lands = K.build.steps.map((_, i) => at(K.build.first + K.build.step * i));
const given = el(s1, 'given', `<img src="${A}/pic_build.png">`), givenSay = [up(s1, 'givensay', 'The picture'), up(s1, 'givensay', 'it was given')]; givenSay[1].style.top = '786px';
const tags = el(s1, 'tags', K.tags.map((x) => `<span class="tag">${x}</span>`).join(''));

// ---- 3: before and after; 4: the same picture asked again -------------------------------------------------------------------
const s3 = el(world, 'scene');
const before = screen(s3, 960, 760, 0, 320), after = screen(s3, 960, 760, 960, 320), grow = screen(s3, 1080, 860, 0, 220);
[before, after].forEach((x) => x.node.classList.add('soft'));                    // what comes from above comes out of the ground, not out of an edge
const rule = el(s3, 'rule'), pic3 = el(s3, 'given', `<img src="${A}/pic_side.png">`);
const side = (x, when, got) => { const a = up(s3, 'side', when), b = up(s3, 'side', got); a.style.left = b.style.left = `${x}px`; a.style.top = '78px'; b.style.top = '168px'; a.firstChild.className = 'when'; b.firstChild.className = 'got'; return [a, b]; };
const sb = side(0, 'Before training', K.side.before), sa = side(1120, `After ${K.minutes} minutes`, K.side.after);
const picG = el(s3, 'given', `<img src="${A}/pic_grow.png">`), fails = up(s3, 'fails', 'The code fails');
const minute = el(s3, 'minute'), graph = document.createElement('canvas'); graph.width = W * 2; graph.height = H * 2; graph.className = 'graph'; s3.appendChild(graph);
const g = graph.getContext('2d'); g.scale(2, 2);
const endRuns = el(s3, 'end runs'), endSame = el(s3, 'end same'), ax0 = el(s3, 'ax', '0 min'), ax1 = el(s3, 'ax', `${K.minutes} min of training`), ax2 = el(s3, 'ax', `${K.asked} parts it never saw`);
const G = { x0: 1130, x1: 1540, y0: 930, y1: 300 }, gx = (m) => lerp(G.x0, G.x1, m / K.minutes), gy = (v) => lerp(G.y0, G.y1, v / 100);
ax0.style.left = `${G.x0}px`; ax0.style.top = ax1.style.top = `${G.y0 + 22}px`; ax1.style.left = `${G.x1}px`; ax1.style.transform = 'translateX(-62%)'; ax2.style.left = `${G.x0}px`; ax2.style.top = '84px'; ax2.style.fontSize = '58px';
function line(p, key, colour) {                                             // p: how many moments are asked, with the way to the next one
  const c = K.curve, n = Math.min(c.length - 1, Math.floor(p)), f = Math.min(1, p - n); let x = gx(c[0].min), y = gy(c[0][key]);
  g.beginPath(); g.moveTo(x, y);
  for (let i = 1; i <= n; i++) { x = gx(c[i].min); y = gy(c[i][key]); g.lineTo(x, y); }
  if (n + 1 < c.length && f > 0) { x = lerp(x, gx(c[n + 1].min), f); y = lerp(y, gy(c[n + 1][key]), f); g.lineTo(x, y); }
  g.strokeStyle = colour; g.lineWidth = 9; g.lineJoin = g.lineCap = 'round'; g.stroke();
  g.fillStyle = colour; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
  return [x, y];
}

// ---- 5: the number; 6: the wall; 7: the name --------------------------------------------------------------------------------
const s6 = el(world, 'scene'), wall = screen(s6, W, H), num = [up(s6, 'num a', `<b>${K.num[0]}</b>`), up(s6, 'num b', `<b>${K.num[1]}</b>`)], wallTag = el(s6, 'walltag', K.walltag.map((x) => `<span class="tag">${x}</span>`).join(''));
const cols = Array.from({ length: 12 }, (_, i) => { const c = el(s6, 'col'); c.style.left = `${i * 160}px`; return c; });        // the indigo sheet steps up over the wall
const s7 = el(world, 'scene sheet'), grid = document.createElement('canvas'); grid.width = W; grid.height = H; s7.appendChild(grid);
{ const c = grid.getContext('2d'); for (let x = 0; x <= W; x += 48) { c.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; c.fillRect(x, 0, 1.5, H); } for (let y = 24; y <= H; y += 48) { c.fillStyle = (y - 24) % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; c.fillRect(0, y, W, 1.5); } }
const GLYPH = { S: ['███████', '██     ', '███████', '     ██', '███████'], A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'], N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'], D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '], B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '], O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '], X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'], E: ['███████', '██     ', '█████  ', '██     ', '███████'] };
function cellWord(word) {                                                    // SANDBOXES in the wordmark's own cells, as in the earlier films
  const CW = 6, CH = 10.5, DX = 3, DY = 3.36, rows = [0, 1, 2, 3, 4].map((r) => [...word].map((c) => GLYPH[c][r]).join(' '));
  const runs = (ox, oy, o) => rows.map((row, y) => [...row.matchAll(/█+/g)].map((m) => `<rect x="${ox + m.index * CW}" y="${oy + y * CH}" width="${m[0].length * CW}" height="${CH}"${o === 1 ? '' : ` opacity="${o}"`}/>`).join('')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${[...rows[0]].length * CW + DX} ${5 * CH + DY}" shape-rendering="crispEdges" fill="#ffffff">${runs(DX, DY, 0.32)}${runs(0, 0, 1)}</svg>`;
}
const name = up(s7, 'mid name', `<img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg"><img src="data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}">`); name.firstChild.style.display = 'inline-flex';
const for1 = up(s7, 'mid for', 'for'), for2 = up(s7, 'mid term', `<b>${K.end}</b>`), price = el(s7, 'mid price', K.price || ''), site = up(s7, 'mid site', 'fluid.sh');

// ---- where the finished part stands: on the full picture, and in the desktop's viewer -----------------------------------------
const FROM = { x: 960 + 960 * K.build.x, y: 540, k: 2540 / K.build.dist }, TO = { x: 856, y: 526, k: 900 / (2 * 330 * Math.tan(12 * Math.PI / 180) * 1.02 * 900 / 728) };
const ZOOM = 1.42, CLOSE = [1920 - 1920 * ZOOM, -40 * ZOOM];                       // the desktop, close: the part and the code
const PIC_DESK = [26, 138, 1], PIC_FROM = [26 * ZOOM + CLOSE[0], 138 * ZOOM + CLOSE[1], ZOOM], PIC_TOP = [820, 48, 280 / 440], PIC_GROW = [108, 236, 230 / 440];

function renderAt(t) {
  const jobs = [];
  const one = t < T.pair; s1.style.display = one ? '' : 'none';
  if (one) {
    const MOVE = T.swap - T.desk - 0.05, p = prog(t, T.desk, MOVE, 'io'), k = lerp(1, TO.k / FROM.k, p), had = t >= T.swap;
    build.node.style.display = had ? 'none' : '';
    if (!had) {
      jobs.push(build.draw(shot('build', t)));
      place(build.node, lerp(0, TO.x - FROM.x * k, p), lerp(0, TO.y - FROM.y * k, p), k);
      const l = lerp(0, 492 - (TO.x - FROM.x * k), p) / k, r = lerp(0, (TO.x - FROM.x * k) + W * k - 1220, p) / k;      // only the viewer's own pane stays
      build.node.style.clipPath = p > 0 ? `inset(0 ${Math.max(0, r).toFixed(1)}px 0 ${Math.max(0, l).toFixed(1)}px)` : '';
    }
    deskScr.node.style.display = t >= T.desk ? '' : 'none';
    if (t >= T.desk) { jobs.push(deskScr.draw(desk(t - T.swap))); const z = prog(t, T.swap + 1.3, 0.9, 'io'); place(deskScr.node, lerp(0, CLOSE[0], z), lerp(0, CLOSE[1], z), lerp(1, ZOOM, z), clamp01((t - T.swap + 0.26) / 0.2)); }
    title.forEach((n, i) => { n.style.opacity = (1 - clamp01((t - T.desk + 0.05) / 0.2)).toFixed(4); });
    steps.forEach((n, i) => {
      const a = i ? lands[i] - 0.40 : -1, b = i + 1 < steps.length ? lands[i + 1] - 0.40 : T.given - 0.05;
      n.style.display = t >= a && t < b ? '' : 'none'; n.style.opacity = (1 - clamp01((t - b + 0.1) / 0.1)).toFixed(4);
      n.firstChild.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, a, 0.4)) * 104).toFixed(2)}%, 0)`; n.lastChild.style.opacity = clamp01((t - a - 0.05) / 0.2).toFixed(4);
    });
    const q = p, h = [112, 520, 1].map((v, i) => lerp(v, PIC_DESK[i], q));
    place(given, h[0], h[1], h[2], clamp01((t - T.given) / 0.3) * (had ? 0 : 1));
    givenSay.forEach((n, i) => rise(n, t, T.given + 0.1 + i * 0.12, T.desk + 0.05));
    fade(tags, t, T.swap + 2.1);
  }
  const two = between(t, T.pair, T.wall); s3.style.display = two ? '' : 'none';
  if (two) {
    const pair = t < T.grow, u = t - T.pair, gone = T.grow;
    for (const [s, n] of [[before, 'side_before'], [after, 'side_after']]) { s.node.style.display = pair ? '' : 'none'; if (pair) { jobs.push(s.draw(shot(n, u))); s.node.style.opacity = (clamp01(u / 0.25) * (1 - clamp01((t - gone + 0.15) / 0.15))).toFixed(4); } }
    rule.style.transform = `scaleY(${prog(t, T.pair + 0.1, 0.5).toFixed(4)})`; rule.style.opacity = (1 - clamp01((t - gone + 0.15) / 0.15)).toFixed(4);
    rise(sb[0], t, T.pair + 0.4, gone); rise(sa[0], t, T.pair + 0.5, gone); rise(sb[1], t, T.res, gone); rise(sa[1], t, T.res, gone);
    const a = prog(t, T.pair, 0.7, 'io'), r = PIC_TOP.map((v, i) => lerp(PIC_FROM[i], v, a)); place(pic3, r[0], r[1], r[2], 1 - clamp01((t - gone + 0.15) / 0.15));
    place(picG, ...PIC_GROW, clamp01((t - T.grow) / 0.2));
    const w = t >= T.grow; [picG, fails, grow.node, minute, graph, endRuns, endSame, ax0, ax1, ax2].forEach((n) => { n.style.display = w ? '' : 'none'; });
    if (w) {
      const v = t - T.grow, each = K.each * BEAT, i = Math.min(K.curve.length - 1, Math.floor(v / each)), c = K.curve[i];
      const last = i === K.curve.length - 1, run = last ? 0 : prog(v, (i + 1) * each - 0.38, 0.38, 'smooth'), n = K.curve[Math.min(i + 1, K.curve.length - 1)], now = (key) => Math.round(lerp(c[key], n[key], run));
      jobs.push(grow.draw(shot('grow', v))); grow.node.style.opacity = clamp01((v - 0.05) / 0.2).toFixed(4);
      minute.textContent = i || run > 0.02 ? `Minute ${Math.max(1, now('min'))}` : 'Untrained'; minute.style.opacity = clamp01((v - 0.05) / 0.2).toFixed(4);      // the minute, the dots and the figures run together
      const from = K.curve.findIndex((x) => !x.ok), to = K.curve.findIndex((x, j) => j > from && x.ok);
      rise(fails, t, T.grow + from * each + 0.1, T.grow + to * each);
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#c9c5ea'; g.fillRect(G.x0, G.y0 + 6, (G.x1 - G.x0) * prog(t, T.grow + 0.1, 0.6), 4);
      const p = i + run;
      graph.style.opacity = clamp01((v - 0.05) / 0.2).toFixed(4);
      const e1 = line(p, 'ran', '#9d9cf1'), e2 = line(p, 'iou', '#301c8c');
      const y2 = Math.min(e2[1] - 62, G.y0 - 172), y1 = Math.min(e1[1] - 62, y2 - 180);     // the two words touch neither each other nor the axis
      [[endRuns, 'ran', 'code runs', e1, y1], [endSame, 'iou', 'shape match', e2, y2]].forEach(([n, key, word, e, top]) => {
        n.innerHTML = `${now(key)}%<small>${word}</small>`; n.style.left = `${e[0] + 38}px`; n.style.top = `${top}px`; n.style.opacity = clamp01((v - 0.05) / 0.2).toFixed(4);
      });
      fade(ax0, t, T.grow + 0.05); fade(ax1, t, T.grow + 0.05); fade(ax2, t, T.grow + 0.05);
    }
  }
  const six = between(t, T.wall, T.end); s6.style.display = six ? '' : 'none';
  if (six) {
    const u = t - T.wall, len = T.end - T.wall, all = (K.shots.wall - 1) / FPS, slow = 2 * (len - all);      // half speed while the number is read, then the camera pulls back
    jobs.push(wall.draw(shot('wall', u < slow ? u / 2 : u - slow / 2)));
    rise(num[0], t, T.wall - 0.05, T.say); rise(num[1], t, T.wall + 0.15, T.say); fade(wallTag, t, T.say + 0.05);
    cols.forEach((c, i) => { c.style.transform = `scaleY(${prog(t, T.end - 0.36 + i * 0.014, 0.19, 'outCubic').toFixed(4)})`; });
  }
  const seven = t >= T.end; s7.style.display = seven ? '' : 'none';
  if (seven) { rise(name, t, T.end - 0.05); rise(for1, t, T.end + BEAT); rise(for2, t, T.end + 2 * BEAT); fade(price, t, T.end + 3 * BEAT); rise(site, t, T.site - 0.1); }        // the address lands on the track's last hit
  return Promise.all(jobs);
}
window.renderAt = renderAt;

// ---- the preview's player ------------------------------------------------------------------------------------------------
const seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
seek.max = String(T.stop);
const fit = () => { stage.style.transform = RENDER ? '' : `scale(${Math.min(innerWidth / W, (innerHeight - 40) / H)})`; }; addEventListener('resize', fit); fit();
let playing = false, t0 = 0, busy = false;
async function tick() { if (!playing) return; const t = (performance.now() - t0) / 1000; if (t >= T.stop) { playing = false; return; } if (!busy) { busy = true; seek.value = String(t); clk.textContent = t.toFixed(2); await renderAt(t).catch(() => {}); busy = false; } requestAnimationFrame(tick); }
play.onclick = () => { playing = !playing; t0 = performance.now() - Number(seek.value) * 1000; if (playing) tick(); };
seek.oninput = () => { playing = false; clk.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
Promise.all([document.fonts.load('480 100px Geist'), document.fonts.load('460 40px "Geist Mono"'), ...[...document.images].map((i) => i.decode().catch(() => {}))]).then(() => renderAt(0)).then(() => { window.OVERLAY_READY = true; }, (e) => console.error(String(e)));
