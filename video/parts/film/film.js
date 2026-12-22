// A GPU sandbox worked through the night, and its owner slept. The parts it taught a model to build, as a drawing on the indigo sheet;
// the one ask; the desktop you watch it on, a recording of the desktop's own screen; the part taken from that window, apart and
// together again; all the parts; what happened while we slept, with the clock times of the sandbox's records; the name and the price.
// Every solid is what the trained model's own code built. Every word and number comes from take.js, which numbers.py makes from the records.
// ?shape=tall: the same film laid out again for a phone held upright, 1080x1920; what must be read stands between 14% and 65% of the height.
const Q = new URLSearchParams(location.search), TALL = Q.get('shape') === 'tall', W = TALL ? 1080 : 1920, H = TALL ? 1920 : 1080, K = window.TAKE;
const world = document.getElementById('world'), stage = document.getElementById('stage');
const RENDER = Q.get('mode') === 'render';
document.body.classList.toggle('render', RENDER); document.body.classList.toggle('tall', TALL);
const A = '/parts/out/assets';

// ---- the clock: "Cat Walk", 130 beats a minute, from 82.4275 s of the track, one beat before a bar; everything begins on a beat ---------------------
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
  return { node, async blend(a, b, p) { const [x, y] = await Promise.all([bitmap(a), bitmap(b)]); shown = null; g.globalAlpha = 1; g.drawImage(x, 0, 0, w, h); if (p > 0.004) { g.globalAlpha = p; g.drawImage(y, 0, 0, w, h); g.globalAlpha = 1; } }, draw(url) { return url === shown ? Promise.resolve() : bitmap(url).then((b) => { g.drawImage(b, 0, 0, w, h); shown = url; }); } };
}
const pad = (n, k) => String(n).padStart(k, '0');
const shot = (name, sec) => `${A}/${name}${TALL ? '_tall' : ''}/${pad(Math.max(0, Math.min(K.shots[name] - 1, Math.round(sec * FPS))), 5)}.jpg`;
const desk = (sec) => `${A}/desk/${pad(Math.max(1, Math.min(K.shots.desk, 1 + Math.round(sec * FPS))), 5)}.jpg`;

/** The film's own words, broken before the words given (only where the picture is tall): never other words. */
const split = (text, ...at) => at.reduce((x, a) => { if (!x.includes(` ${a}`)) throw new Error(`no "${a}" in "${text}"`); return x.replace(` ${a}`, ` \n${a}`); }, text).split('\n'), tall = (text, ...at) => (TALL ? split(text, ...at) : [text]);

// ---- the indigo sheet: 1 the hook, 2 the ask, 3 the desktop --------------------------------------------------------------------
function sheet(parent) {
  const n = document.createElement('canvas'); n.width = W; n.height = H; n.className = 'grid'; parent.appendChild(n); const c = n.getContext('2d');
  for (let x = 0; x <= W; x += 48) { c.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; c.fillRect(x, 0, 1.5, H); }
  for (let y = 24; y <= H; y += 48) { c.fillStyle = (y - 24) % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; c.fillRect(0, y, W, 1.5); }
  return n;
}
const s1 = el(world, 'scene sheet'), grid1 = sheet(s1), drawn = screen(s1, W, H), hook = el(s1, 'mid hook', `<div>${tall(K.hook[0], 'an').join('<br>')}</div><b>${tall(K.hook[1], 'on').join('<br>')}</b><div>${tall(K.hook[2], 'to').join('<br>')}</div>`); drawn.node.classList.add('drawn');
const clear = TALL ? screen(s1, W, H) : null; if (clear) clear.node.classList.add('clear');                    // upright, under the words: the parts as they are, the tint fades out downwards
const one = tall(K.one, 'to').map((x, i) => up(s1, `mid one o${i}`, x)), paper = el(s1, 'paper'), ask = el(s1, 'ask'), got = up(s1, 'mid got', K.got), watch = tall(K.watch.join(' '), 'a GPU').map((x, i) => up(s1, `mid watch w${i}`, x)), deskScr = screen(s1, 1920, 1080);
const ASK = TALL ? split(K.prompt, 'to turn', 'into') : split(K.prompt, 'pictures');
const PAPER = TALL ? { x: 65, y: 676, w: 950, h: 408 } : { x: 250, y: 372, w: 1420, h: 344 };
const box = (x, y, k) => ({ x, y, w: 1920 * k, h: 1080 * k, k }), DESK = TALL ? box(0, 640, W / 1920) : box((W - W * 0.71) / 2, 254, 0.71), NEAR = TALL ? box(-151, 640, 0.72) : DESK;       // the desktop whole; upright it then comes nearer, until its window is as wide as the picture

// ---- 4: the part, taken out of the desktop's window --------------------------------------------------------------------------------
const s4 = el(world, 'scene pale'), build = screen(s4, W, H);
const own = [up(s4, 'say a', K.own[0]), up(s4, 'say b', `<b>${K.own[1]}</b>`)];
const does = [up(s4, 'say c', K.does[0]), up(s4, 'say d', K.does[1].split(' ')[0]), up(s4, 'say e', K.does[1].replace(' ', ' </i>').replace(/^/, '<i>')), up(s4, 'say f', `<b>${K.does[2]}</b>`)];
const P = K.pane, PANE = { x: NEAR.x + P.x * NEAR.k, y: NEAR.y + P.y * NEAR.k, w: P.w * NEAR.k, h: P.h * NEAR.k };                                      // the viewer's pane, on the film's picture
const B = TALL ? K.build.tall : { ...K.build, y: 0 }, FROM = { x: W / 2 * (1 + B.x), y: H / 2 * (1 - B.y), k: H / 2 / Math.tan(12 * Math.PI / 180) / B.dist }, TO = { x: PANE.x + PANE.w / 2, y: PANE.y + PANE.h / 2, k: P.k * NEAR.k };       // where the part stands: full picture, and in the pane

// ---- 5: all the parts; 6: while we slept; 7: the name ---------------------------------------------------------------------------------
const columns = (parent, colour) => Array.from({ length: 12 }, (_, i) => { const c = el(parent, 'col'); c.style.left = `${i * W / 12}px`; c.style.background = colour; return c; });
const step = (cols, t, to) => cols.forEach((c, i) => { c.style.transform = `scaleY(${prog(t, to - 0.36 + i * 0.014, 0.19, 'outCubic').toFixed(4)})`; });
const s5 = el(world, 'scene'), wall = screen(s5, W, H), all = K.wall.map((x, i) => up(s5, `num n${i}`, `<b>${x}</b>`)), tag = el(s5, 'tag', K.tag), toWhite = columns(s5, '#ffffff');
const ROW = TALL ? { y: 432, h: 88, dot: 33 } : { y: 226, h: 104, dot: 38 }, s6 = el(world, 'scene white'), slept = up(s6, 'slept', K.head), rail = el(s6, 'rail'), rows = K.rows.map(([clock, words], i) => {
  const y = ROW.y + i * ROW.h, r = { clock: up(s6, 'clock', clock), dot: el(s6, 'dot'), words: up(s6, 'words', words) }; r.clock.style.top = r.words.style.top = `${y}px`; r.dot.style.top = `${y + ROW.dot}px`; return r; });
const sum = tall(K.sum, '$').map((x, i) => up(s6, `sum u${i}`, `<b>${x}</b>`)), toIndigo = columns(s6, '#301c8c');
const s7 = el(world, 'scene sheet'); sheet(s7);
const GLYPH = { S: ['███████', '██     ', '███████', '     ██', '███████'], A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'], N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'], D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '], B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '], O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '], X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'], E: ['███████', '██     ', '█████  ', '██     ', '███████'] };
function cellWord(word) {                                                    // SANDBOXES in the wordmark's own cells, as in the earlier films
  const CW = 6, CH = 10.5, DX = 3, DY = 3.36, rows = [0, 1, 2, 3, 4].map((r) => [...word].map((c) => GLYPH[c][r]).join(' '));
  const runs = (ox, oy, o) => rows.map((row, y) => [...row.matchAll(/█+/g)].map((m) => `<rect x="${ox + m.index * CW}" y="${oy + y * CH}" width="${m[0].length * CW}" height="${CH}"${o === 1 ? '' : ` opacity="${o}"`}/>`).join('')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${[...rows[0]].length * CW + DX} ${5 * CH + DY}" shape-rendering="crispEdges" fill="#ffffff">${runs(DX, DY, 0.32)}${runs(0, 0, 1)}</svg>`;
}
const name = up(s7, 'mid name', `<img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg"><img src="data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}">`); name.firstChild.style.display = 'inline-flex';
const line = tall(K.end, 'for').map((x, i) => up(s7, `mid line l${i}`, x)), price = up(s7, 'mid price', K.price[0]), unit = up(s7, 'mid unit', K.price[1]), site = up(s7, 'mid site', 'fluid.sh');

const rect = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
const inset = (r, w = W, h = H) => `inset(${Math.max(0, r.y).toFixed(1)}px ${Math.max(0, w - r.x - r.w).toFixed(1)}px ${Math.max(0, h - r.y - r.h).toFixed(1)}px ${Math.max(0, r.x).toFixed(1)}px)`;
const FULL = { x: 0, y: 0, w: W, h: H };

function renderAt(t) {
  const jobs = [], show = (s, on) => { s.style.display = on ? '' : 'none'; return on; };
  const OUT = 1.15 * BEAT;                                                       // the part's way out of the window
  if (show(s1, t < T.out + OUT)) {
    const h = t < T.ask; drawn.node.style.display = hook.style.display = h ? '' : 'none'; if (clear) clear.node.style.display = h ? '' : 'none';
    if (h) {
      const all = K.shots.wall - 1, left = Math.max(0, T.ask * FPS - all), n = t * FPS, slow = clamp01((n - (all - left)) / (2 * left));      // the camera comes in at the footage's own speed and slows to a stop on the last beat
      const f = all - Math.min(n, all - left) - left * (1 - (1 - slow) ** 2), lo = Math.max(0, Math.floor(f + 1e-6)); for (const x of clear ? [drawn, clear] : [drawn]) jobs.push(x.blend(shot('wall', lo / FPS), shot('wall', (lo + 1) / FPS), clamp01(f - lo)));
      const o = (1 - clamp01((t - T.ask + 0.3) / 0.3)).toFixed(4); drawn.node.style.opacity = o; if (clear) clear.node.style.opacity = o; hook.style.opacity = (1 - clamp01((t - T.ask + 0.16) / 0.16)).toFixed(4);
    }
    grid1.style.opacity = clamp01((t - T.ask + 0.3) / 0.3).toFixed(4);
    one.forEach((x, i) => rise(x, t, T.ask - 0.05 + i * 0.08, T.open)); rise(got, t, T.got - 0.05, T.open);
    const on = prog(t, T.ask + 0.12, 0.35), p = prog(t, T.open, T.desk - T.open, 'io'), near = prog(t, T.near, 2 * BEAT, 'io'), D = { ...rect(DESK, NEAR, near), k: lerp(DESK.k, NEAR.k, near) }, r = rect(PAPER, D, p);
    paper.style.display = t >= T.ask + 0.12 ? '' : 'none'; Object.assign(paper.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, clipPath: on < 1 ? `inset(0 ${((1 - on) * 100).toFixed(2)}% 0 0)` : 'none' });
    const n = Math.max(0, Math.min(K.prompt.length, Math.floor((t - T.ask - 0.4) * 40))), caret = t < T.sent ? '<i></i>' : '';        // forty letters a second
    ask.style.display = t >= T.ask + 0.3 && t < T.open + 0.2 ? '' : 'none'; ask.style.opacity = (1 - clamp01((t - T.open) / 0.15)).toFixed(4);
    let left = n; ask.innerHTML = ASK.map((x) => { const part = left > 0 || x === ASK[0] ? x.slice(0, Math.max(0, left)) : null; left -= x.length; return part; }).filter((x) => x !== null).join('<br>') + caret;
    const d = t >= T.open; deskScr.node.style.display = d ? '' : 'none';
    if (d) {                                                                      // the block opens and is the desktop: its own screen, held still
      jobs.push(deskScr.draw(desk(t - T.open))); place(deskScr.node, D.x, D.y, D.k, clamp01((t - T.open - 0.28) / 0.16));
      deskScr.node.style.clipPath = p < 1 ? inset({ x: (r.x - D.x) / D.k, y: (r.y - D.y) / D.k, w: r.w / D.k, h: r.h / D.k }, 1920, 1080) : 'none';
    }
    watch.forEach((x, i) => rise(x, t, T.desk - 0.05 + i * 0.08, T.out + 0.1));
  }
  if (show(s4, t >= T.out - 0.1 && t < T.wall)) {
    const q = 1 - prog(t, T.out, OUT, 'io'), k = lerp(1, TO.k / FROM.k, q);
    s4.style.opacity = clamp01((t - T.out + 0.1) / 0.16).toFixed(4); s4.style.clipPath = q > 0 ? inset(rect(FULL, PANE, q)) : 'none';
    const last = K.shots.build - 1;
    const f = t < T.burst ? last : t < T.home ? last * (1 - EASE.smooth(clamp01((t - T.burst) / (T.home - T.burst)))) : t < T.two ? (t - T.home) * 2 * FPS : (T.two - T.home) * 2 * FPS + (t - T.two) * FPS;     // apart, together at double speed (a piece lands on every beat), then on at its own
    jobs.push(build.draw(shot('build', f / FPS))); place(build.node, lerp(0, TO.x - FROM.x * k, q), lerp(0, TO.y - FROM.y * k, q), k);
    own.forEach((n, i) => rise(n, t, T.burst - 0.05 + i * BEAT, T.two - 0.02));
    does.forEach((n, i) => rise(n, t, T.two - 0.05 + i * BEAT));
  }
  if (show(s5, between(t, T.wall, T.fact))) {
    jobs.push(wall.draw(shot('wall', t - T.wall))); all.forEach((n, i) => rise(n, t, T.wall - 0.05 + i * BEAT)); fade(tag, t, T.wall + 2 * BEAT);
    step(toWhite, t, T.fact);
  }
  if (show(s6, between(t, T.fact, T.end))) {
    rise(slept, t, T.fact - 0.05);
    let far = 0;
    rows.forEach((r, i) => { const a = T.fact + (i + 1) * BEAT; rise(r.clock, t, a - 0.05); rise(r.words, t, a - 0.05); const p = prog(t, a - 0.05, 0.3); r.dot.style.transform = `scale(${p.toFixed(4)})`; if (i) far += prog(t, a - 0.3, 0.3, 'smooth'); });
    rail.style.height = `${(far * ROW.h).toFixed(2)}px`;
    sum.forEach((x, i) => rise(x, t, T.sum - 0.05 + i * 0.08)); step(toIndigo, t, T.end);
  }
  if (show(s7, t >= T.end)) { rise(name, t, T.end - 0.05); line.forEach((x, i) => rise(x, t, T.end + BEAT - 0.05 + i * 0.08)); rise(price, t, T.end + 2 * BEAT - 0.05); rise(unit, t, T.end + 2.5 * BEAT - 0.05); rise(site, t, T.site - 0.1); }        // the address lands on the track's last hit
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
Promise.all([document.fonts.load('450 100px Geist'), ...[...document.images].map((i) => i.decode().catch(() => {}))]).then(() => renderAt(0)).then(() => { window.OVERLAY_READY = true; }, (e) => console.error(String(e)));
