// Fluid Sandboxes: full GPU desktops, and a swarm of them rendering one video. A launch film, no voice.
// Big light type on the indigo sheet, then real footage: a Fluid desktop running Blender, forked into eight, nine
// windows rendering one flight over Yosemite Valley, the frames joined; then the same video on a laptop against the
// swarm, as fluid.sh draws a race; then what else the sandboxes are for. Every picture of a desktop is a recording
// of the measured take (take.js, made by assets.py); every number comes from STORY (lib.js).
// Nothing shakes and nothing flashes: lines rise out of their own edge, screens glide, scenes change behind a
// stepped wipe. The whole film is a function of the time passed to renderAt(t); it returns a promise that settles
// when every picture that time needs has been drawn.

const W = 1920, H = 1080;
const stage = document.getElementById('stage'), world = document.getElementById('world');
const RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
const A = '/render-swarm/out/assets';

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
function show(node, opacity, transform = '') { node.style.opacity = clamp01(opacity).toFixed(4); node.style.transform = transform; }
/** A line of type that rises out of its own lower edge (the line's box clips it). */
function line(parent, cls, text) { const n = el(parent, `line ${cls}`, '<span></span>'); n.firstChild.textContent = text; return n; }
function rise(node, t, t0, dur = 0.62) {
  const p = prog(t, t0, dur);
  node.firstChild.style.transform = `translate3d(0, ${((1 - p) * 104).toFixed(3)}%, 0)`;
  node.style.visibility = t >= t0 ? 'visible' : 'hidden';
}
/** A thing that settles in: a short glide up and a fade. */
function settle(node, t, t0, { dur = 0.5, dy = 26, until = Infinity } = {}) {
  if (t < t0 || t >= until) { node.style.opacity = '0'; return; }
  const p = prog(t, t0, dur);
  node.style.opacity = clamp01((t - t0) / (dur * 0.5)).toFixed(4);
  node.style.transform = `translate3d(0, ${((1 - p) * dy).toFixed(3)}px, 0)`;
}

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

// ---- 1. the title -----------------------------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const t1 = [line(s1, 'huge l1', STORY.line1), line(s1, 'huge dim l2', STORY.line2), line(s1, 'huge l3', STORY.line3)];
// ---- 3. the ask ------------------------------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const t3 = [line(s3, 'huge l1', STORY.give1), line(s3, 'huge l2', STORY.give2), line(s3, 'huge dim l3', STORY.give3), line(s3, 'huge accent l4', STORY.give4)];

// ---- 2, 4, 5: the source desktop, and the wall it becomes ----------------------------------------------------------
const s2 = el(world, 'scene s2');
const wallBox = el(s2, 'wallbox');
const CELL = { w: 432, h: 243, gap: 16, x0: 72, y0: 176 };
const cellXY = (c) => [CELL.x0 + (c % 3) * (CELL.w + CELL.gap), CELL.y0 + Math.floor(c / 3) * (CELL.h + CELL.gap)];
const ORDER = [0, 1, 2, 3, 5, 6, 7, 8];                   // the eight copies around the middle cell; the source keeps it
const tiles = K.tiles.map((k, i) => {
  const sc = screen(wallBox, `tile${k.source ? ' src' : ''}`, k.whole ? 1920 : 960, k.whole ? 1080 : 540);
  const head = el(sc.node, 'thead', `<b>${k.source ? 'source' : `copy ${i + 1}`}</b><span>frames ${k.range[0]}–${k.range[1]}</span><i></i>`);
  const bar = el(sc.node, 'tbar', '<u></u>');
  return { k, sc, cell: k.source ? 4 : ORDER[i], src: k.source, big: k.whole, stat: head.querySelector('i'), fill: bar.querySelector('u') };
});
const main = screen(s2, 'mainscr', 1920, 1080);
const mainTop = el(main.node, 'mtop');
const chips = ['A real Linux desktop', 'One NVIDIA T4', `Running in ${K.source_start_s.toFixed(1)} s`].map((x, i) => el(s2, `pill c${i}`, x));
const cap2 = line(s2, 'cap', 'A full desktop, inside a sandbox.');
const jobPill = el(s2, 'pill jobpill', `One video · ${STORY.frames} frames · 1080p`);
const jobSide = el(s2, 'side', `<div class="stat"><div class="v">1</div><div class="k">desktop rendering</div></div><div class="rule"></div><div class="stat"><div class="v" data-k="one"></div><div class="k">a frame on its T4</div></div><div class="rule"></div><div class="stat"><div class="v">${STORY.frames}</div><div class="k">frames to render</div></div>`);
const forkWord = line(s2, 'forkword', 'fork()');
const forkCode = el(s2, 'pill code', `POST /v1/sandboxes/{id}/fork &nbsp;{ "count": ${STORY.sandboxes - 1} }`);
const wallHead = line(s2, 'wallhead', `${STORY.sandboxes} sandboxes render it in parallel.`);
const hud = el(s2, 'side hud', `<div class="stat"><div class="v" data-k="clock"></div><div class="k">real time <em data-k="lapse"></em></div></div><div class="rule"></div><div class="stat"><div class="v"><span data-k="n"></span><small>/ ${STORY.frames}</small></div><div class="k">frames rendered</div></div><div class="rule"></div><div class="stat"><div class="v" data-k="usd"></div><div class="k">cost so far</div></div>`);
const find = (root, k) => root.querySelector(`[data-k="${k}"]`);

// ---- 6. the frames joined: the finished video ------------------------------------------------------------------------
const s6 = el(world, 'scene s6');
const player = screen(s6, 'player', 1920, 1080);
const strip = el(s6, 'strip');
const segs = K.tiles.slice().sort((a, b) => a.range[0] - b.range[0]).map((k) => {
  const n = el(strip, 'seg', `<u></u><span>${k.source ? 'source' : `copy ${K.tiles.indexOf(k) + 1}`}</span>`);
  n.style.flex = String(k.range[1] - k.range[0] + 1);
  return { k, n, fill: n.querySelector('u') };
});
const playPill = el(s6, 'pill playpill', `Joined · ${STORY.frames} frames from ${STORY.sandboxes} sandboxes`);

// ---- 7. the race: the same video on a laptop and on the swarm, as fluid.sh draws one -----------------------------------
const s7 = el(world, 'scene s7', `<div class="paper"></div>
<div class="rlabel">Rendering the same video</div>
<div class="rclock"><span data-k="now"></span><em>one clock, sped up</em></div>
<div class="rrule r1"></div>
<div class="lane a"><div class="who">A laptop<small>${K.laptop_label}</small></div><div class="run"><i></i><b data-k="la"></b></div></div>
<div class="lane b"><div class="who">${STORY.sandboxes} Fluid sandboxes<small>${STORY.sandboxes} × NVIDIA T4</small></div><div class="run"><i></i><b data-k="lb"></b></div></div>
<div class="rrule r2"></div>
<div class="cells"><div class="cell big"><div class="v">${STORY.speedup}× faster</div><div class="k">the whole video</div></div><div class="cell"><div class="v">${span(STORY.swarmS)}</div><div class="k">instead of ${span(STORY.laptopS)}</div></div><div class="cell"><div class="v">${usd(STORY.usd)}</div><div class="k">for all ${STORY.sandboxes} sandboxes, at ${usd(STORY.usdPerHour)} an hour each</div></div></div>`);
const lanes = { a: s7.querySelector('.lane.a i'), b: s7.querySelector('.lane.b i') };
const cells = [...s7.querySelectorAll('.cell')];

// ---- 8. what else they are for, and the lockup -----------------------------------------------------------------------
const s8 = el(world, 'scene s8');
const o1 = line(s8, 'huge o1', 'Fluid Sandboxes');
const o2 = el(s8, 'forline', '<span class="for">for</span><span class="term"><b></b></span>');
const term = o2.querySelector('.term b');
const lock = el(s8, 'lock', `<img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""><div class="url"></div>`);
lock.querySelector('.url').textContent = STORY.url;

// ---- the take, as a function of the run's own seconds ------------------------------------------------------------
/** Film time -> seconds since the fork was asked. The fork and the starts play near their own speed; the render
 *  is a time-lapse that ends on the run's last frame. */
const BOOT_S = Math.min(K.all_running_s + 2, 18);
function runAt(t) {
  if (t < T.fork) return -1;
  if (t < T.wall) return lerp(0, BOOT_S, (t - T.fork) / (T.wall - T.fork));
  return lerp(BOOT_S, STORY.swarmS + 0.5, clamp01((t - T.wall) / (T.wallEnd - T.wall)));
}
const LAPSE = Math.round((STORY.swarmS - BOOT_S) / (T.wallEnd - T.wall));
function tileAt(tl, s) {
  const k = tl.k, done = k.frame_done_at_s.filter((x) => x <= s).length, total = k.range[1] - k.range[0] + 1;
  const state = s < k.running_s ? 'forking' : s < k.range_at_s ? 'starting' : s >= k.done_at_s ? 'done' : 'rendering';
  const n = Math.max(0, Math.min(k.pictures - 1, Math.floor((s - k.rec_start_s) * K.tile_fps)));
  // until its own window is up, a copy shows what it is a copy of: the source's screen at the fork
  const url = s < k.range_at_s + 0.4 ? `${A}/before.jpg` : `${A}/${tl.big ? 'whole' : 'tile'}/s${k.tile}/${pad4(n + 1)}.jpg`;
  return { done, total, state, url };
}

// ---- one frame ---------------------------------------------------------------------------------------------------
const lerpRect = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const R_DESK = [240, 104, 1440], R_JOB = [72, 214, 1240], R_PLAY = [160, 64, 1600];
const HERO = K.hero;
function heroUrl(sec) { return `${A}/hero/${pad4(Math.max(1, Math.min(HERO.pictures, Math.round(sec * HERO.fps) + 1)))}.jpg`; }
const ZOOM_CELL = (tiles.find((x) => x.big && !x.src) || tiles[0]).cell;
const between = (t, a, b) => t >= a && t < b;

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  // 1. the title
  s1.style.display = t < T.desk ? '' : 'none';
  if (t < T.desk) { rise(t1[0], t, T.title); rise(t1[1], t, T.t2); rise(t1[2], t, T.t3); }

  // 3. the ask
  const in3 = between(t, T.give, T.job); s3.style.display = in3 ? '' : 'none';
  if (in3) { rise(t3[0], t, T.give + 0.1); rise(t3[1], t, T.g2); rise(t3[2], t, T.g3); rise(t3[3], t, T.g4); }

  // 2, 4, 5: the desktop, the render on one, the fork, the wall
  const in2 = between(t, T.desk, T.give) || between(t, T.job, T.play);
  s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const s = runAt(t), desk = t < T.give, job = between(t, T.job, T.fork), forked = t >= T.fork;
    // --- the main screen
    let rect = R_DESK, mo = 1;
    if (desk) {
      rect = lerpRect([288, 131, 1344], R_DESK, prog(t, T.desk, 1.2));
      jobs.push(main.draw(heroUrl(HERO.loaded_at_s + 0.4 + (t - T.desk) * 1.4)));      // Blender open on the scene
      mainTop.textContent = `sandbox ${K.source_id}  ·  desktop  ·  1920 × 1080`;
    } else if (job) {
      rect = lerpRect([120, 187, 1340], R_JOB, prog(t, T.job, 1.0));
      jobs.push(main.draw(heroUrl(HERO.first_pixels_s + 0.2 + (t - T.job))));         // frame 1 arriving, at its own speed
      mainTop.textContent = `yosemite.blend  ·  Blender ${K.blender}  ·  frame 1 of ${STORY.frames}`;
    } else if (forked) {
      const [cx, cy] = cellXY(4);
      rect = lerpRect(R_JOB, [cx, cy, CELL.w], prog(t, T.fork, 0.9, 'io'));
      mo = 1 - clamp01((t - T.fork - 0.8) / 0.12);                                    // the middle tile takes over
      jobs.push(main.draw(heroUrl(HERO.first_pixels_s + 0.2 + (T.fork - T.job))));
    }
    place(main.node, rect[0], rect[1], rect[2], 1920, forked ? mo : 1);
    mainTop.style.opacity = forked ? (1 - clamp01((t - T.fork) / 0.2)).toFixed(3) : '1';
    // --- the desktop's words
    chips.forEach((c, i) => settle(c, t, T.desk + 0.5 + i * 2 * BEAT, { until: T.give }));
    cap2.style.display = desk ? '' : 'none'; if (desk) rise(cap2, t, T.desk + 1.7);
    // --- the render on one desktop
    settle(jobPill, t, T.job + 0.25, { until: T.fork });
    if (job) {
      show(jobSide, prog(t, T.job + 0.5, 0.5), `translate3d(${lerp(60, 0, prog(t, T.job + 0.5, 0.8)).toFixed(3)}px, 0, 0)`);
      find(jobSide, 'one').textContent = `${K.frame_mean_s.toFixed(0)} s`;
    } else show(jobSide, 0);
    // --- the fork
    const forking = between(t, T.fork, T.wall + 0.3);
    forkWord.style.display = forking ? '' : 'none';
    if (forking) { rise(forkWord, t, T.fork + 0.05); forkWord.style.opacity = (1 - clamp01((t - T.wall + 0.25) / 0.3)).toFixed(4); }
    settle(forkCode, t, T.fork + 0.35, { until: T.wall + 0.3 });
    if (t >= T.wall - 0.25 && forking) forkCode.style.opacity = (1 - clamp01((t - T.wall + 0.25) / 0.3)).toFixed(4);
    // --- the wall
    wallBox.style.display = forked ? '' : 'none';
    let zoom = '';
    if (forked) {
      // the frame goes into one window and comes back, slowly enough to follow
      const zin = (a, b, cell) => {
        if (t < a || t >= b + 0.7) return null;
        const p = t < b ? prog(t, a, 0.8, 'io') : 1 - prog(t, b, 0.7, 'io');
        const [x, y] = cellXY(cell), S = lerp(1, 3.9, p);
        return { tr: `translate3d(${lerp(0, 960 - (x + CELL.w / 2) * 3.9, p).toFixed(3)}px, ${lerp(0, 540 - (y + CELL.h / 2) * 3.9, p).toFixed(3)}px, 0) scale(${S.toFixed(5)})`, p };
      };
      const z = zin(T.zoom1, T.back1, ZOOM_CELL) || zin(T.zoom2, T.back2, 4);
      zoom = z ? z.tr : '';
      const zp = z ? z.p : 0;
      let k = 0;
      tiles.forEach((tl) => {
        const at = tileAt(tl, s);
        const born = tl.src ? T.fork + 0.8 : T.copies + (k++) * 0.07;
        const [x, y] = cellXY(tl.cell), [cx, cy] = cellXY(4);
        const p = tl.src ? 1 : prog(t, born, 0.7);
        place(tl.sc.node, lerp(cx, x, p), lerp(cy, y, p), CELL.w, CELL.w, tl.src ? (t >= born ? 1 : 0) : clamp01((t - born) / 0.25));
        tl.sc.node.dataset.state = at.state;
        tl.stat.textContent = at.state === 'done' ? `done in ${clock(tl.k.done_at_s)}` : at.state === 'rendering' ? `${at.done} / ${at.total}` : at.state;
        tl.fill.style.width = `${(100 * at.done / at.total).toFixed(2)}%`;
        if (t >= born) jobs.push(tl.sc.draw(at.url));
      });
      wallHead.style.display = t >= T.wall - 0.1 ? '' : 'none';
      if (t >= T.wall - 0.1) { rise(wallHead, t, T.wall); wallHead.style.opacity = (1 - zp).toFixed(4); }
      const up = prog(t, T.wall + 0.15, 0.8);
      show(hud, clamp01((t - T.wall - 0.15) / 0.3) * (1 - zp), `translate3d(${lerp(60, 0, up).toFixed(3)}px, 0, 0)`);
      const ss = Math.min(STORY.swarmS, Math.max(0, s)), n = tiles.reduce((a, tl) => a + tileAt(tl, s).done, 0);
      find(hud, 'clock').textContent = clock(ss); find(hud, 'n').textContent = String(n); find(hud, 'usd').textContent = usd(costAt(ss));
      find(hud, 'lapse').textContent = `· time-lapse ×${LAPSE}`;
    } else { wallHead.style.display = 'none'; show(hud, 0); }
    s2.style.transform = zoom;
  }

  // 6. the finished video
  const in6 = between(t, T.play, T.race); s6.style.display = in6 ? '' : 'none';
  if (in6) {
    const p = clamp01((t - T.play - 0.15) / (T.race - T.play - 0.45)), f = Math.max(1, Math.min(STORY.frames, 1 + Math.floor(p * STORY.frames)));
    const inP = prog(t, T.play, 1.1);
    place(player.node, lerp(R_PLAY[0] + 64, R_PLAY[0], inP), lerp(R_PLAY[1] + 36, R_PLAY[1], inP), lerp(R_PLAY[2] - 128, R_PLAY[2], inP), 1920);
    jobs.push(player.draw(`${A}/final/${pad4(f)}.jpg`));
    segs.forEach((sg) => { sg.fill.style.width = `${(100 * clamp01((f - sg.k.range[0] + 1) / (sg.k.range[1] - sg.k.range[0] + 1))).toFixed(2)}%`; sg.n.classList.toggle('on', f >= sg.k.range[0] && f <= sg.k.range[1]); });
    show(strip, prog(t, T.play + 0.2, 0.4)); settle(playPill, t, T.play + 0.3);
  }

  // 7. the race
  const in7 = between(t, T.race, T.outro); s7.style.display = in7 ? '' : 'none';
  if (in7) {
    // one clock for both: it runs to the swarm's finish, then on to the laptop's
    const a = T.race + 0.35, mid = a + 0.75, end = T.faster - 0.15;
    const now = t < mid ? lerp(0, STORY.swarmS, EASE.outCubic(clamp01((t - a) / (mid - a)))) : lerp(STORY.swarmS, STORY.laptopS, EASE.io(clamp01((t - mid) / (end - mid))));
    find(s7, 'now').textContent = now < 3600 ? clock(now) : hms(now);
    lanes.a.style.transform = `scaleX(${clamp01(now / STORY.laptopS).toFixed(5)})`;
    lanes.b.style.transform = `scaleX(${clamp01(now / STORY.swarmS).toFixed(5)})`;
    find(s7, 'lb').textContent = now >= STORY.swarmS ? span(STORY.swarmS) : ''; find(s7, 'la').textContent = now >= STORY.laptopS - 1 ? span(STORY.laptopS) : '';
    find(s7, 'lb').style.left = `${(100 * clamp01(now / STORY.swarmS)).toFixed(3)}%`; find(s7, 'la').style.left = `${(100 * clamp01(now / STORY.laptopS)).toFixed(3)}%`;
    s7.querySelector('.r1').style.transform = `scaleX(${prog(t, T.race + 0.1, 0.8).toFixed(4)})`;
    s7.querySelector('.r2').style.transform = `scaleX(${prog(t, T.faster - 0.1, 0.8).toFixed(4)})`;
    settle(cells[0], t, T.faster, { dy: 34 }); settle(cells[1], t, T.faster + BEAT, { dy: 34 }); settle(cells[2], t, T.cost, { dy: 34 });
  }

  // 8. what else they are for, and the lockup
  const in8 = t >= T.outro; s8.style.display = in8 ? '' : 'none';
  if (in8) {
    const leave = prog(t, T.lockup - 0.3, 0.3, 'in');
    rise(o1, t, T.outro + 0.1); o1.style.opacity = (1 - leave).toFixed(4);
    const i = Math.min(STORY.terms.length - 1, Math.max(0, Math.floor((t - T.terms) / (BEAT * 1.15))));
    const since = t - T.terms - i * BEAT * 1.15;
    term.textContent = STORY.terms[i];
    term.style.transform = `translate3d(0, ${((1 - EASE.outQuint(clamp01(since / 0.22))) * 100).toFixed(3)}%, 0)`;
    show(o2, clamp01((t - T.terms + 0.25) / 0.25) * (1 - leave));
    settle(lock, t, T.lockup, { dy: 30, dur: 0.7 });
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
document.fonts.ready.then(() => renderAt(0)).then(() => { window.OVERLAY_READY = true; }, (e) => { console.error(String(e)); });
