// Fluid Sandboxes: full GPU desktops, and a swarm of them rendering one job. A launch film, no voice.
// Big type on the indigo ground, then real footage: a Fluid desktop running Blender, forked into eight, nine
// windows rendering one animation, the frames joined, the time and the price. Every picture of a desktop is a
// recording of the measured take (take.js, made by assets.py); every number comes from STORY (lib.js).
// The whole film is a function of the time passed to renderAt(t); it returns a promise that settles when every
// picture that time needs has been drawn.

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
function place(node, x, y, w, w0, opacity = 1, extra = '') {
  node.style.opacity = clamp01(opacity).toFixed(4);
  node.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) ${extra} scale(${(w / w0).toFixed(5)})`;
}
function show(node, opacity, transform = '') { node.style.opacity = clamp01(opacity).toFixed(4); node.style.transform = transform; }
/** A word that lands on a hit: over-sized and gone, then its size. */
function slam(node, t, t0, { from = 1.35, dur = 0.26, until = Infinity, rot = 0 } = {}) {
  if (t < t0 || t >= until) { node.style.opacity = '0'; return false; }
  const p = EASE.outQuint(clamp01((t - t0) / dur));
  node.style.opacity = clamp01((t - t0) / 0.05).toFixed(4);
  node.style.transform = `rotate(${rot}deg) scale(${lerp(from, 1, p).toFixed(5)})`;
  return true;
}

// ---- the ground: the indigo sheet and its grid ----------------------------------------------------------------
const grid = document.getElementById('grid');
{
  grid.width = W + 480; grid.height = H + 480;
  const g = grid.getContext('2d');
  for (let x = 0; x <= grid.width; x += 48) { g.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(x, 0, 1.5, grid.height); }
  for (let y = 0; y <= grid.height; y += 48) { g.fillStyle = y % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(0, y, grid.width, 1.5); }
}
const flash = document.getElementById('flash');
const HITS = [T.title, T.t2, T.t3, T.punch, T.desk, T.give, T.g2, T.g3, T.job, T.laptop, T.fork, ...T.stabs, T.wall, T.zoom1, T.back1, T.zoom2, T.back2, T.done, T.play, T.result, T.faster, T.cost, T.end];
const CUTS = [T.desk, T.give, T.job, T.fork, T.done, T.play, T.result, T.end];

// ---- 1. the title -----------------------------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const t1a = el(s1, 'huge l1', STORY.line1), t1b = el(s1, 'mid l2', STORY.line2), t1c = el(s1, 'huge box l3', STORY.line3);
// ---- 3. the ask ------------------------------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const ghosts = el(s3, 'ghosts');
for (let i = 0; i < 40; i++) el(ghosts, 'ghost');
const t3a = el(s3, 'mid l1', STORY.give1), t3b = el(s3, 'huge l2', STORY.give2), t3c = el(s3, 'huge box l3', STORY.give3);

// ---- 2, 4, 5: the main screen (the source desktop), and the wall it becomes -------------------------------------
const s2 = el(world, 'scene s2');
const wallBox = el(s2, 'wallbox');
const CELL = { w: 432, h: 243, gap: 16, x0: 72, y0: 176 };
const cellXY = (c) => [CELL.x0 + (c % 3) * (CELL.w + CELL.gap), CELL.y0 + Math.floor(c / 3) * (CELL.h + CELL.gap)];
// the eight copies take the cells around the middle one in reading order; the source keeps the middle
const ORDER = [0, 1, 2, 3, 5, 6, 7, 8];
const tiles = K.tiles.map((k, i) => {
  const sc = screen(wallBox, `tile${k.source ? ' src' : ''}`, k.whole ? 1920 : 960, k.whole ? 1080 : 540);
  const head = el(sc.node, 'thead', `<b>${k.source ? 'source' : `copy ${i + 1}`}</b><span>frames ${k.range[0]}–${k.range[1]}</span><i></i>`);
  const bar = el(sc.node, 'tbar', '<u></u>');
  return { k, sc, cell: k.source ? 4 : ORDER[i], src: k.source, big: k.whole, stat: head.querySelector('i'), fill: bar.querySelector('u') };
});
const main = screen(s2, 'mainscr', 1920, 1080);           // the source desktop, large (scenes 2 and 4)
const mainTop = el(main.node, 'mtop');
const chips = ['A real Linux desktop', 'One NVIDIA T4', `Running in ${K.source_start_s.toFixed(1)} s`].map((x, i) => el(s2, `chip c${i}`, x));
const cap2 = el(s2, 'cap', 'A full desktop. Inside a sandbox.');
// the job and the laptop
const jobTag = el(s2, 'tagline', `<b>The job</b>${STORY.frames} frames · Cycles · 1080p`);
const lap = el(s2, 'lapcard', `<div class="k">On a laptop</div><div class="v"></div><div class="bar"><u></u></div><div class="s"></div><div class="f">MacBook Pro M5 · CPU render · same file</div>`);
// the fork
const forkWord = el(s2, 'huge forkword', 'fork()');
const forkCode = el(s2, 'code', `POST /v1/sandboxes/{id}/fork &nbsp;{ "count": ${STORY.sandboxes - 1} }`);
// the wall's own numbers
const wallHead = el(s2, 'wallhead', `<b>${STORY.sandboxes} sandboxes.</b> One render.`);
const hud = el(s2, 'hud', `<div class="row"><div class="k">Real time</div><div class="v" data-k="clock"></div></div>
<div class="row"><div class="k">Frames</div><div class="v"><span data-k="n"></span><small>/ ${STORY.frames}</small></div></div>
<div class="row"><div class="k">Cost so far</div><div class="v" data-k="usd"></div></div><div class="lapse" data-k="lapse"></div>`);
const hudOf = (k) => hud.querySelector(`[data-k="${k}"]`);
const allDone = el(s2, 'huge alldone box', `${STORY.frames} frames. Done.`);

// ---- 6. the frames joined: the finished animation ----------------------------------------------------------------
const s6 = el(world, 'scene s6');
const player = screen(s6, 'player', 1920, 1080);
const strip = el(s6, 'strip');
const segs = K.tiles.slice().sort((a, b) => a.range[0] - b.range[0]).map((k) => {
  const n = el(strip, 'seg', `<u></u><span>${k.source ? 'source' : `copy ${K.tiles.indexOf(k) + 1}`}</span>`);
  n.style.flex = String(k.range[1] - k.range[0] + 1);
  return { k, n, fill: n.querySelector('u') };
});
const playTag = el(s6, 'tagline', `<b>Joined</b>${STORY.frames} frames from ${STORY.sandboxes} sandboxes`);

// ---- 7. the result ----------------------------------------------------------------------------------------------
const LAPTOP = `<svg viewBox="0 0 260 170" width="260" height="170" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><rect x="40" y="10" width="180" height="116" rx="6"/><path d="M12 150h236l-22-24H34z"/><path d="M108 138h44"/></svg>`;
const s7 = el(world, 'scene s7');
const colA = el(s7, 'col a', `<div class="k">One laptop</div><div class="art">${LAPTOP}</div><div class="v">${span(STORY.laptopS)}<div class="strike"></div></div><div class="f">MacBook Pro M5 · CPU</div>`);
const colB = el(s7, 'col b', `<div class="k">${STORY.sandboxes} Fluid sandboxes</div><div class="art"><div class="mini">${'<i></i>'.repeat(STORY.sandboxes)}</div>${LAPTOP}</div><div class="v">${span(STORY.swarmS)}</div><div class="f">${STORY.sandboxes} × NVIDIA T4</div>`);
const faster = el(s7, 'huge box faster', `${STORY.speedup}× faster`);
const costLine = el(s7, 'costline', `<b>${usd(STORY.usd)}</b> for the whole render.`);
const fine = el(s7, 'fineprint', `T4 sandbox: ${usd(STORY.usdPerHour)} an hour, billed by the second`);

// ---- 8. the end card ----------------------------------------------------------------------------------------------
const s8 = el(world, 'scene end', `<div class="logo"><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""></div><div class="title"></div><div class="url"></div>`);
s8.querySelector('.title').textContent = STORY.title; s8.querySelector('.url').textContent = STORY.url;

// ---- the take, as a function of the run's own seconds ------------------------------------------------------------
/** Film time -> seconds since the fork was asked. The fork and the starts play near their own speed; the render
 *  is a time-lapse that ends on the run's last frame. */
const BOOT_S = Math.min(K.all_running_s + 2, 16);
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
  const url = s < k.rec_start_s + 0.6 ? `${A}/before.jpg` : `${A}/${tl.big ? 'whole' : 'tile'}/s${k.tile}/${pad4(n + 1)}.jpg`;
  return { done, total, state, url };
}

// ---- one frame ---------------------------------------------------------------------------------------------------
const lerpRect = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const R_DESK = [240, 96, 1440], R_JOB = [60, 214, 1160], R_PLAY = [160, 56, 1600];
const HERO = K.hero;
function heroUrl(sec) { return `${A}/hero/${pad4(Math.max(1, Math.min(HERO.pictures, Math.round(sec * HERO.fps) + 1)))}.jpg`; }
const ZOOM_CELL = (tiles.find((x) => x.big && !x.src) || tiles[0]).cell;

function renderAt(t) {
  const jobs = [];
  // the ground drifts; every beat nudges the frame, every hit flashes it
  grid.style.transform = `translate3d(${(-240 + ((t * 14) % 240)).toFixed(3)}px, ${(-240 + ((t * 9) % 240)).toFixed(3)}px, 0)`;
  const sinceBeat = ((t - BEAT0) % (2 * BEAT) + 2 * BEAT) % (2 * BEAT);
  let sinceHit = 9; for (const h of HITS) if (t >= h) sinceHit = Math.min(sinceHit, t - h);
  let sinceCut = 9; for (const h of CUTS) if (t >= h) sinceCut = Math.min(sinceCut, t - h);
  const kick = 0.004 * Math.exp(-9 * sinceBeat) + 0.022 * Math.exp(-11 * sinceHit);
  world.style.transform = `scale(${(1 + kick).toFixed(5)})`;
  flash.style.opacity = (0.5 * Math.exp(-16 * sinceCut) + 0.1 * Math.exp(-20 * sinceHit)).toFixed(4);

  // 1. the title
  s1.style.display = t < T.desk ? '' : 'none';
  if (t < T.desk) {
    slam(t1a, t, T.title); slam(t1b, t, T.t2, { from: 1.6 }); slam(t1c, t, T.t3, { from: 1.5 });
    if (t >= T.punch) t1c.style.transform += ` scale(${(1 + 0.07 * Math.exp(-9 * (t - T.punch))).toFixed(5)})`;
  }
  // 3. the ask
  const in3 = t >= T.give && t < T.job; s3.style.display = in3 ? '' : 'none';
  if (in3) {
    slam(t3a, t, T.give, { from: 1.6 }); slam(t3b, t, T.g2); slam(t3c, t, T.g3, { from: 1.5 });
    [...ghosts.children].forEach((g, i) => { const a = T.give + 0.1 + i * 0.05; g.style.opacity = t >= a ? (0.22 + 0.6 * Math.exp(-7 * (t - a))).toFixed(4) : '0'; });
  }

  // 2, 4, 5: the desktop, the job, the fork, the wall
  const in2 = (t >= T.desk && t < T.give) || (t >= T.job && t < T.play);
  s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const s = runAt(t), desk = t < T.give, job = t >= T.job && t < T.fork, forked = t >= T.fork;
    // --- the main screen
    let rect = R_DESK, mo = 1, tilt = '';
    if (desk) {
      const p = prog(t, T.desk, 0.7, 'outQuint');
      rect = lerpRect([384, 258, 1152], R_DESK, p);
      // the bare desktop, then (on the first chip's hit) Blender open on the scene: its six seconds of loading are cut
      const cut = T.desk + 0.62;
      jobs.push(main.draw(heroUrl(t < cut ? 0.6 + (t - T.desk) * 2 : HERO.loaded_at_s + 0.3 + (t - cut) * 1.6)));
      mainTop.textContent = `sandbox ${K.source_id}  ·  desktop  ·  1920 × 1080`;
    } else if (job) {
      rect = lerpRect([150, 130, 1620], R_JOB, prog(t, T.job, 0.6, 'outQuint'));
      jobs.push(main.draw(heroUrl(HERO.first_pixels_s + 0.2 + (t - T.job))));
      mainTop.textContent = `classroom.blend  ·  Blender ${K.blender}`;
    } else if (forked) {
      const [cx, cy] = cellXY(4);
      rect = lerpRect(R_JOB, [cx, cy, CELL.w], prog(t, T.fork, 0.42, 'outQuint'));
      mo = 1 - clamp01((t - T.fork - 0.36) / 0.08);        // the middle tile takes over
      jobs.push(main.draw(heroUrl(HERO.first_pixels_s + 0.2 + (T.fork - T.job))));
    }
    place(main.node, rect[0], rect[1], rect[2], 1920, forked ? mo : 1, tilt);
    mainTop.style.opacity = forked ? '0' : '1';
    // --- the desktop's words
    chips.forEach((c, i) => slam(c, t, T.desk + 0.62 + i * 2 * BEAT, { from: 1.3, until: T.give }));
    show(cap2, desk ? prog(t, T.desk + 1.85, 0.3) : 0, `translate3d(0, ${lerp(26, 0, prog(t, T.desk + 1.85, 0.5, 'outQuint')).toFixed(3)}px, 0)`);
    // --- the job and the laptop
    show(jobTag, job ? prog(t, T.job + 0.1, 0.2) : 0);
    if (job) {
      const p = prog(t, T.laptop, 0.5, 'outQuint');
      show(lap, clamp01((t - T.laptop) / 0.08), `translate3d(${lerp(160, 0, p).toFixed(3)}px, 0, 0)`);
      const left = STORY.laptopS - Math.max(0, t - T.laptop);
      lap.querySelector('.v').textContent = span(STORY.laptopS);
      lap.querySelector('.s').textContent = `frame 1 of ${STORY.frames}  ·  ${Math.floor(left / 3600)}:${String(Math.floor((left % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')} left`;
      lap.querySelector('u').style.width = `${(0.4 + 0.25 * Math.max(0, t - T.laptop)).toFixed(3)}%`;
    } else show(lap, 0);
    // --- the fork
    if (slam(forkWord, t, T.fork, { from: 1.8, until: T.wall - 0.1 })) forkWord.style.opacity = (1 - clamp01((t - T.stabs[2]) / 0.34)).toFixed(4);
    show(forkCode, forked && t < T.wall + 0.6 ? prog(t, T.fork + 0.12, 0.15) * (1 - clamp01((t - T.wall - 0.3) / 0.3)) : 0);
    // --- the wall
    wallBox.style.display = forked ? '' : 'none';
    let zoom = '';
    if (forked) {
      // the punch-ins: the frame goes into one window and comes back
      const zin = (a, b, cell) => {
        if (t < a || t >= b + 0.3) return null;
        const p = t < b ? prog(t, a, 0.34, 'outQuint') : 1 - prog(t, b, 0.3, 'outQuint');
        const [x, y] = cellXY(cell), S = lerp(1, 3.9, p);
        return { tr: `translate3d(${lerp(0, 960 - (x + CELL.w / 2) * 3.9, p).toFixed(3)}px, ${lerp(0, 540 - (y + CELL.h / 2) * 3.9, p).toFixed(3)}px, 0) scale(${S.toFixed(5)})`, p };
      };
      const z = zin(T.zoom1, T.back1, ZOOM_CELL) || zin(T.zoom2, T.back2, 4);
      zoom = z ? z.tr : '';
      const zp = z ? z.p : 0;
      const outP = t >= T.done ? prog(t, T.done + 0.5, 0.4, 'in') : 0;      // the tiles leave for the player
      tiles.forEach((tl, i) => {
        const at = tileAt(tl, s);
        const born = tl.src ? T.fork + 0.36 : T.stabs[Math.min(T.stabs.length - 1, Math.floor(i * T.stabs.length / (tiles.length - 1)))];
        const [x, y] = cellXY(tl.cell), [cx, cy] = cellXY(4);
        const p = tl.src ? 1 : EASE.back(clamp01((t - born) / 0.3));
        let r = [lerp(cx, x, p), lerp(cy, y, p), CELL.w * (tl.src ? 1 : lerp(0.3, 1, clamp01(p)))];
        if (outP > 0) r = lerpRect(r, [R_PLAY[0] + (R_PLAY[2] - CELL.w) / 2, R_PLAY[1] + 330, CELL.w], outP);
        place(tl.sc.node, r[0], r[1], r[2], CELL.w, t >= born ? 1 - outP : 0);
        tl.sc.node.dataset.state = at.state;
        tl.stat.textContent = at.state === 'done' ? `done ${clock(tl.k.done_at_s)}` : at.state === 'rendering' ? `${at.done} / ${at.total}` : at.state;
        tl.fill.style.width = `${(100 * at.done / at.total).toFixed(2)}%`;
        if (t >= born) jobs.push(tl.sc.draw(at.url));
      });
      const up = prog(t, T.wall - 0.3, 0.4, 'outQuint'), away = (1 - zp) * (1 - clamp01((t - T.done) / 0.15));
      show(wallHead, up * away, `translate3d(0, ${lerp(-20, 0, up).toFixed(3)}px, 0)`);
      show(hud, up * away, `translate3d(${lerp(120, 0, up).toFixed(3)}px, 0, 0)`);
      const ss = Math.min(STORY.swarmS, Math.max(0, s)), n = tiles.reduce((a, tl) => a + tileAt(tl, s).done, 0);
      hudOf('clock').textContent = clock(ss); hudOf('n').textContent = String(n); hudOf('usd').textContent = usd(costAt(ss));
      hudOf('lapse').textContent = t < T.wall ? 'the fork and the starts' : `time-lapse ×${LAPSE}`;
      slam(allDone, t, T.done, { from: 1.7, until: T.play });
    } else { show(wallHead, 0); show(hud, 0); allDone.style.opacity = '0'; }
    s2.style.transform = zoom;
  }

  // 6. the finished animation
  const in6 = t >= T.play && t < T.result; s6.style.display = in6 ? '' : 'none';
  if (in6) {
    const p = clamp01((t - T.play) / (T.result - T.play - 0.25)), f = Math.max(1, Math.min(STORY.frames, 1 + Math.floor(p * STORY.frames)));
    const inP = prog(t, T.play, 0.45, 'outQuint');
    place(player.node, lerp(R_PLAY[0] + 120, R_PLAY[0], inP), lerp(R_PLAY[1] + 68, R_PLAY[1], inP), lerp(R_PLAY[2] - 240, R_PLAY[2], inP), 1920);
    jobs.push(player.draw(`${A}/final/${pad4(f)}.jpg`));
    segs.forEach((sg) => { sg.fill.style.width = `${(100 * clamp01((f - sg.k.range[0] + 1) / (sg.k.range[1] - sg.k.range[0] + 1))).toFixed(2)}%`; sg.n.classList.toggle('on', f >= sg.k.range[0] && f <= sg.k.range[1]); });
    show(strip, inP); show(playTag, prog(t, T.play + 0.15, 0.2));
  }

  // 7. the result
  const in7 = t >= T.result && t < T.end; s7.style.display = in7 ? '' : 'none';
  if (in7) {
    slam(colA, t, T.result, { from: 1.25 }); slam(colB, t, T.result + BEAT, { from: 1.25 });
    colA.querySelector('.strike').style.transform = `scaleX(${prog(t, T.faster, 0.25, 'outQuint').toFixed(4)})`;
    colA.style.color = t >= T.faster ? 'rgba(201,200,255,0.6)' : '#fff';
    slam(faster, t, T.faster, { from: 2.2, rot: -4 });
    show(costLine, prog(t, T.cost, 0.12), `translate3d(0, ${lerp(40, 0, prog(t, T.cost, 0.4, 'outQuint')).toFixed(3)}px, 0)`);
    show(fine, prog(t, T.fine, 0.25));
  }

  // 8. the end card
  const in8 = t >= T.end; s8.style.display = in8 ? '' : 'none';
  if (in8) {
    [['.logo', 0.0], ['.title', 2 * BEAT], ['.url', 4 * BEAT]].forEach(([q, d]) => {
      const n = s8.querySelector(q);
      n.style.opacity = clamp01((t - T.end - d) / 0.12).toFixed(4);
      n.style.transform = `translate3d(0, ${((1 - EASE.outQuint(clamp01((t - T.end - d) / 0.6))) * 36).toFixed(3)}px, 0)`;
    });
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
