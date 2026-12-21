// Fluid Sandboxes: an architect's 3D model rendered by 22 GPU sandboxes at once. A film for people who render, no voice.
// Large light type on the indigo sheet (one size a block, the longest line as wide as the frame, all centred), then real
// pictures: a Fluid desktop with the model open in Blender, one view rendered in its window, the sandbox forked into
// 22, each rendering one view, the finished pictures large; then one GPU against the 22 as two bars that grow
// together; then what else the sandboxes are for, and the price. The desktop is a recording of the source sandbox,
// every picture on the wall is the file its own sandbox wrote and appears at that sandbox's measured end (take.js,
// made by assets.py), and every number comes from STORY (lib.js).
// Nothing shakes: a thing appears, by a rise out of its own edge or a fade, and then holds still. Labels are square
// tags that only fade. Scenes change behind a stepped wipe. The whole film is a function of the time passed to
// renderAt(t); it returns a promise that settles when every picture that time needs has been drawn.

const W = 1920, H = 1080;
const stage = document.getElementById('stage'), world = document.getElementById('world');
const RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
const A = '/model-render/out/assets';

// ---- pictures ------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v; }
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b));
  cache.set(url, p);
  if (cache.size > 90) { const first = cache.keys().next().value; cache.get(first).then((b) => b.close && b.close()).catch(() => {}); cache.delete(first); }
  return p;
}
const pad4 = (n) => String(n).padStart(4, '0');
/** A canvas that shows one picture; draw() returns a promise and skips a picture it already shows. */
function screen(parent, cls, w, h) {
  const node = document.createElement('div'); node.className = `scr ${cls}`;
  const c = document.createElement('canvas'); c.width = w; c.height = h; node.appendChild(c);
  parent.appendChild(node);
  const ctx = c.getContext('2d'); let shown = null;
  return {
    node, canvas: c,
    draw(url) {
      if (url === shown) return Promise.resolve();
      return bitmap(url).then((b) => { ctx.drawImage(b, 0, 0, w, h); shown = url; });
    },
  };
}
function el(parent, cls, html = '') { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; }
/** Position and size by transform alone (the node's own box is w0 wide). */
function place(node, x, y, w, w0, opacity = 1) {
  node.style.opacity = clamp01(opacity).toFixed(4);
  node.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${(w / w0).toFixed(5)})`;
}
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
/** lines: [text, class?]. Sizes are worked out once the type is loaded (fitPosters). top: where the block begins;
 *  left out, the block is centred in the frame's height. */
function poster(parent, lines, { width = 1640, cap = 230, top = null, lead = 1.1 } = {}) {
  const nodes = lines.map(([text, cls]) => { const n = el(parent, `pline ${cls || ''}`, '<span></span>'); n.firstChild.textContent = text; return n; });
  posters.push({ nodes, width, cap, top, lead });
  return nodes;
}
function fitPosters() {
  for (const p of posters) {
    const size = Math.min(p.cap, ...p.nodes.map((n) => {
      n.style.fontSize = '100px';
      return 100 * p.width / (n.firstChild.offsetWidth + (n.classList.contains('box') ? 40 : 0));
    }));
    let y = p.top === null ? (H - p.nodes.length * size * p.lead) / 2 : p.top;
    p.nodes.forEach((n) => { n.style.fontSize = `${size.toFixed(2)}px`; n.style.top = `${y.toFixed(1)}px`; y += size * p.lead; });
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
const nameLine = (parent, cls) => el(parent, `nameline ${cls}`, `<span><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""><img src="${SANDBOXES}" alt=""></span>`);

// ---- the ground: the indigo sheet and its grid, still ------------------------------------------------------------
const grid = document.getElementById('grid');
{
  grid.width = W; grid.height = H;
  const g = grid.getContext('2d');
  for (let x = 0; x <= W; x += 48) { g.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(x, 0, 1.5, H); }
  for (let y = 24; y <= H; y += 48) { g.fillStyle = (y - 24) % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(0, y, W, 1.5); }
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
const tag = (parent, cls, html) => el(parent, `row ${cls}`, html.map((x) => `<span class="tag">${x}</span>`).join(''));

// ---- 1. the title; 3a. the ask; 3b. what for ------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const name1 = el(s1, 'nameline n1', '<span><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""></span>');
const t1 = poster(s1, [[STORY.line2], [STORY.line3]], { top: 418, cap: 200 });
const s3 = el(world, 'scene s3');
const t3 = poster(s3, STORY.give.map((x) => [x]));
const s4 = el(world, 'scene s4');
const t4 = poster(s4, [[STORY.fast1], [STORY.fast2, 'box']], { cap: 250, lead: 1.18 });

// ---- 2, 5: the source desktop, one view rendered on it, and the wall it becomes ----------------------------------------
const s2 = el(world, 'scene s2');
const wallBox = el(s2, 'wallbox');
const CELL = { w: 288, h: 162, gap: 12, y0: 176 };
const ROWS = [5, 6, 6, 5];
const POS = ROWS.flatMap((n, r) => Array.from({ length: n }, (_, c) => [(W - (n * CELL.w + (n - 1) * CELL.gap)) / 2 + c * (CELL.w + CELL.gap), CELL.y0 + r * (CELL.h + CELL.gap)]));
const SRC_CELL = 7;                                       // the source keeps a cell near the middle; the copies fill the rest in order
const ORDER = POS.map((_, i) => i).filter((i) => i !== SRC_CELL);
const tiles = K.tiles.map((k, i) => {
  const sc = screen(wallBox, `tile${k.source ? ' src' : ''}`, 576, 324);
  const head = el(sc.node, 'thead', `<b>${k.name}</b><i></i>`);
  const bar = el(sc.node, 'tbar', '<u></u>');
  return { k, sc, cell: k.source ? SRC_CELL : ORDER[i - 1], src: k.source, stat: head.querySelector('i'), fill: bar.querySelector('u') };
});
const main = screen(s2, 'mainscr', 1920, 1080);
const deskLabel = el(s2, 'corner', 'desktop · 1920 × 1080');
const millions = (n) => `${(n / 1e6).toFixed(1)} million`;
const deskTags = tag(s2, 'desktags', ['An architect’s model in Blender', `${millions(K.triangles)} triangles`, 'One NVIDIA T4']);
const jobTags = tag(s2, 'jobtags', [`${STORY.sandboxes} views to render · ${K.size[0]} × ${K.size[1]}`]);
const jobCap = el(s2, 'pline cap', '<span>One GPU renders one view at a time</span>');
const forkWord = el(s2, 'pline forkword', '<span>fork()</span>');
const forkTags = tag(s2, 'forktags code', ['POST /v1/sandboxes/{id}/fork', `${STORY.sandboxes - 1} copies`]);
const wallHead = el(s2, 'pline wallhead', `<span>${STORY.sandboxes} sandboxes, one view each</span>`);
// the one thing that counts under the wall: a bar, the time at its left end, the finished views at its right
const meter = el(s2, 'meter', `<div class="mt" data-k="clock"></div><div class="mbar"><u></u></div><div class="mf"><span data-k="n"></span> / ${STORY.sandboxes} views</div>`);
const find = (root, k) => root.querySelector(`[data-k="${k}"]`);

// ---- 6. four of the finished pictures, large ---------------------------------------------------------------------------
const s6 = el(world, 'scene s6');
const player = screen(s6, 'player', 1920, 1080);
const playTags = tag(s6, 'playtags', [`${K.size[0]} × ${K.size[1]} · ${K.samples} samples`, `All ${STORY.sandboxes} done in ${span(STORY.swarmS)}`]);
const showName = el(s6, 'showname', '');

// ---- 7. the race: two bars that start together and grow at one speed, so their lengths are the two times ---------------
const BAR = { tall: 700 };
const s7 = el(world, 'scene s7', `<div class="paper"></div>
<div class="racecap">${STORY.sandboxes} views · ${K.size[0]} × ${K.size[1]}</div>
<div class="bar a"><i></i><b data-k="la"></b></div><div class="bar b"><i></i><b data-k="lb"></b></div>
<div class="who a">Your computer<small>one T4</small></div><div class="who b">Fluid Sandboxes<small>${STORY.sandboxes} T4s</small></div>
<div class="times"><div class="pline big"><span>${STORY.speedup}×</span></div><div class="pline word"><span>faster</span></div></div>`);
const bars = { a: s7.querySelector('.bar.a'), b: s7.querySelector('.bar.b') };
const fasterLines = [...s7.querySelectorAll('.times .pline')];

// ---- 8. what else they are for, and the price -------------------------------------------------------------------------
const s8 = el(world, 'scene s8');
const name8 = nameLine(s8, 'n8');
const o2 = el(s8, 'pline forword', '<span>for</span>');
const term = el(s8, 'pline term box', '<span></span>');
const price = el(s8, 'price', `<b>${STORY.price}</b><span>${STORY.priceOf}</span>`);

// ---- the run on the wall: a time-lapse of the 22 sandboxes' own clocks ------------------------------------------------
/** Film time -> seconds since the 22 were started. The time-lapse runs fast until just before the first picture, slowly
 *  while most of them arrive, and fast again to the last (K.lapse: film seconds after T.wall against run seconds). */
function runAt(t) {
  const x = t - T.wall, L = K.lapse;
  if (x <= 0) return 0;
  for (let i = 0; i < L.length - 1; i++) if (x < L[i + 1][0]) return lerp(L[i][1], L[i + 1][1], (x - L[i][0]) / (L[i + 1][0] - L[i][0]));
  return STORY.swarmS;
}

// ---- one frame ---------------------------------------------------------------------------------------------------
const lerpRect = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const R_DESK = [270, 112, 1380], R_JOB = [330, 172, 1260], R_PLAY = [270, 132, 1380];
const HERO = K.hero;
function heroUrl(sec) { return `${A}/hero/${pad4(Math.max(1, Math.min(HERO.pictures, Math.round(sec * HERO.fps) + 1)))}.jpg`; }
const between = (t, a, b) => t >= a && t < b;

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  // 1. the title
  s1.style.display = t < T.desk ? '' : 'none';
  if (t < T.desk) { rise(name1, t, T.title); rise(t1[0], t, T.t2); rise(t1[1], t, T.t3); }
  // 3a. the ask, one frame
  const in3 = between(t, T.give, T.fast); s3.style.display = in3 ? '' : 'none';
  if (in3) t3.forEach((n, i) => rise(n, t, T.give + 0.08 + i * BEAT));
  // 3b. what for, a frame of its own, held long enough to read
  const in4 = between(t, T.fast, T.job); s4.style.display = in4 ? '' : 'none';
  if (in4) { rise(t4[0], t, T.fast + 0.08); rise(t4[1], t, T.fast + 0.08 + BEAT); }

  // 2, 5: the desktop, the run on one, the fork, the wall
  const in2 = between(t, T.desk, T.give) || between(t, T.job, T.show[0]);
  s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const desk = t < T.give, job = between(t, T.job, T.fork), forked = t >= T.fork;
    // --- the main screen: the desktop's recording at its own speed; it moves only for its one glide into the wall
    let rect = R_DESK, mo = 1;
    if (desk) jobs.push(main.draw(heroUrl(HERO.desk_at_s + (t - T.desk))));
    else if (job) { rect = R_JOB; jobs.push(main.draw(heroUrl(HERO.job_at_s + (t - T.job)))); }
    else if (forked) {
      const [cx, cy] = POS[SRC_CELL];
      rect = lerpRect(R_JOB, [cx, cy, CELL.w], prog(t, T.fork, 1.0, 'io'));
      mo = 1 - clamp01((t - T.fork - 0.95) / 0.1);                                               // the middle tile takes over
      jobs.push(main.draw(heroUrl(HERO.job_at_s + (T.fork - T.job))));
    }
    place(main.node, rect[0], rect[1], rect[2], 1920, forked ? mo : 1);
    // --- the desktop's labels: square tags that only fade
    deskLabel.style.opacity = desk ? '1' : '0';
    fade(deskTags, t, T.desk + 0.5, { until: T.give });
    [...deskTags.children].forEach((c, i) => { c.style.opacity = clamp01((t - T.desk - 0.5 - i * 2 * BEAT) / 0.3).toFixed(4); });
    // --- the run on one desktop
    fade(jobTags, t, T.job + 0.3, { until: T.fork + 0.15 });
    jobCap.style.display = job ? '' : 'none'; if (job) rise(jobCap, t, T.job + 0.5);
    // --- the fork
    const forking = between(t, T.fork, T.wall + 0.1);
    forkWord.style.display = forking ? '' : 'none';
    if (forking) { rise(forkWord, t, T.fork + 0.1); forkWord.style.opacity = (1 - clamp01((t - T.wall + 0.3) / 0.3)).toFixed(4); }
    fade(forkTags, t, T.fork + 0.4, { until: T.wall, out: 0.3 });
    // --- the wall
    wallBox.style.display = forked ? '' : 'none';
    if (forked) {
      const s = runAt(t), walled = t >= T.wall - 0.05;
      let k = 0, n = 0;
      tiles.forEach((tl) => {
        const born = tl.src ? T.fork + 0.95 : T.copies + (k++) * 0.028;
        const [x, y] = POS[tl.cell], [cx, cy] = POS[SRC_CELL];
        const p = tl.src ? 1 : prog(t, born, 0.8);
        place(tl.sc.node, lerp(cx, x, p), lerp(cy, y, p), CELL.w, CELL.w, tl.src ? (t >= born ? 1 : 0) : clamp01((t - born) / 0.25));
        const done = t >= T.wall && s >= tl.k.done_s;
        if (done) n++;
        tl.sc.node.dataset.state = t < T.wall ? 'forking' : done ? 'done' : 'rendering';
        tl.stat.textContent = t < T.wall ? '' : done ? clock(tl.k.done_s) : 'rendering';
        tl.fill.style.transform = `scaleX(${(t < T.wall ? 0 : clamp01(s / tl.k.done_s)).toFixed(5)})`;
        // a copy shows what it is a copy of, the source's screen at the fork, until its own picture is written
        if (t >= born) jobs.push(tl.sc.draw(done ? `${A}/tile/${tl.k.view}.jpg` : heroUrl(HERO.job_at_s + (T.fork - T.job))));
      });
      wallHead.style.display = walled ? '' : 'none';
      if (walled) rise(wallHead, t, T.wall);
      meter.style.opacity = clamp01((t - T.wall) / 0.4).toFixed(4);
      find(meter, 'clock').textContent = clock(Math.min(s, STORY.swarmS)); find(meter, 'n').textContent = String(n);
      meter.querySelector('u').style.transform = `scaleX(${(n / STORY.sandboxes).toFixed(5)})`;
    } else { wallHead.style.display = 'none'; meter.style.opacity = '0'; }
  }

  // 6. four of the finished pictures, large: each holds still, the next takes its place on a beat
  const in6 = between(t, T.show[0], T.race); s6.style.display = in6 ? '' : 'none';
  if (in6) {
    let i = 0; T.show.forEach((x, j) => { if (t >= x) i = j; });
    const view = K.show[i], tile = K.tiles.find((x) => x.view === view);
    place(player.node, R_PLAY[0], R_PLAY[1], R_PLAY[2], 1920);
    jobs.push(player.draw(`${A}/big/${view}.jpg`));
    showName.textContent = `${tile.name} · rendered in ${clock(tile.done_s - tile.start_s)} on one T4`;
    fade(playTags, t, T.show[0] + 0.3);
    fade(showName, t, T.show[0] + 0.3);
  }

  // 7. the race
  const in7 = between(t, T.race, T.outro); s7.style.display = in7 ? '' : 'none';
  if (in7) {
    // both bars begin at the same moment and climb at the same speed: the swarm's stops almost at once
    const a = T.race + 0.4, end = T.faster - 0.24;
    const now = STORY.oneGpuS * clamp01((t - a) / (end - a));
    const ha = BAR.tall * Math.min(now, STORY.oneGpuS) / STORY.oneGpuS, hb = BAR.tall * Math.min(now, STORY.swarmS) / STORY.oneGpuS;
    bars.a.querySelector('i').style.height = `${ha.toFixed(2)}px`; bars.b.querySelector('i').style.height = `${hb.toFixed(2)}px`;
    find(s7, 'la').style.bottom = `${(ha + 18).toFixed(2)}px`; find(s7, 'lb').style.bottom = `${(hb + 18).toFixed(2)}px`;
    find(s7, 'la').textContent = span(Math.min(now, STORY.oneGpuS)); find(s7, 'lb').textContent = span(Math.min(now, STORY.swarmS));
    find(s7, 'lb').style.opacity = now >= STORY.swarmS ? '1' : '0';
    find(s7, 'la').style.opacity = clamp01((ha - 150) / 60).toFixed(4);           // once it has cleared the other bar's figure
    rise(fasterLines[0], t, T.faster); rise(fasterLines[1], t, T.faster + BEAT);
  }

  // 8. what else they are for, and the price: the name holds still, what is under it changes
  const in8 = t >= T.outro; s8.style.display = in8 ? '' : 'none';
  if (in8) {
    const gone = t >= T.lockup;
    rise(name8, t, T.outro + 0.1);
    o2.style.display = gone ? 'none' : ''; if (!gone) rise(o2, t, T.terms - 0.3, 0.3);
    const i = Math.min(STORY.terms.length - 1, Math.max(0, Math.floor((t - T.terms) / BEAT)));
    term.firstChild.textContent = STORY.terms[i];
    term.style.display = !gone && t >= T.terms ? '' : 'none';
    if (!gone && t >= T.terms) rise(term, t, T.terms + i * BEAT, 0.2);
    fade(price, t, T.lockup, { dur: 0.35 });
  }
  return Promise.all(jobs);
}
window.renderAt = renderAt;

// ---- the preview's player ----------------------------------------------------------------------------------------
const seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
seek.max = String(T.stop);
function fit() { const s = Math.min(innerWidth / W, (innerHeight - (RENDER ? 0 : 40)) / H); stage.style.transform = RENDER ? '' : `scale(${s})`; }
addEventListener('resize', fit); fit();
let playing = false, t0 = 0, busy = false;
async function tick() {
  if (!playing) return;
  const t = (performance.now() - t0) / 1000;
  if (t >= T.stop) { playing = false; play.textContent = 'Play'; return; }
  if (!busy) { busy = true; seek.value = String(t); clk.textContent = t.toFixed(2); await renderAt(t).catch(() => {}); busy = false; }
  requestAnimationFrame(tick);
}
play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; t0 = performance.now() - Number(seek.value) * 1000; if (playing) tick(); };
seek.oninput = () => { playing = false; play.textContent = 'Play'; clk.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
Promise.all([document.fonts.load('400 100px Geist'), document.fonts.load('500 100px Geist')]).then(() => document.fonts.ready).then(() => {
  // the closing word is one size for every term: the size at which the longest fills the block
  let longest = STORY.terms[0];
  for (const x of STORY.terms) { term.firstChild.textContent = x; term.style.fontSize = '100px'; if (term.firstChild.offsetWidth > (term._w || 0)) { term._w = term.firstChild.offsetWidth; longest = x; } }
  term.style.fontSize = `${Math.min(230, 100 * 1500 / (term._w + 40)).toFixed(2)}px`;
  fitPosters();
  return renderAt(0);
}).then(() => { window.OVERLAY_READY = true; }, (e) => { console.error(String(e)); });
