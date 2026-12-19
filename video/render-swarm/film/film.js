// Fluid desktops: fork and swarm. A 30 second film in the Sandbox film's world (same kit, same floor,
// same type). One prompt; an agent builds a scene in Blender on a GPU desktop; one sandbox renders it
// slowly; the desktop is snapshotted and forked into a wall of sixteen; the swarm renders; the film is done.
//
// Everything on screen is a pure function of the time passed to renderAt(t), cut on the music (lib.js).

import { THREE, W, H, COL, machine, monitor, box, at, mesh, surface, faceMat } from '/fluid-sandbox/edit/overlay/kit3d.js';
import { world, camTrack, el, place, project, fly, pulseRing } from '/fluid-sandbox/edit/overlay/figs/common.js';
import { path } from '/fluid-sandbox/edit/overlay/kit3d.js';
import { drawArt, frameImage, buildingAt, BUILDINGS, FRAMES } from './art.js';

const mode = new URLSearchParams(location.search).get('mode') || 'preview';
const stage = document.getElementById('stage'), front = document.getElementById('front'), glCanvas = document.getElementById('gl');
const flat = document.getElementById('flat'), fc = flat.getContext('2d');
const T = Object.fromEntries(Object.entries(CUTS).map(([k, b]) => [k, beat(b)]));
const N = STORY.copies, PER = STORY.frames / N;

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(W, H, false);
renderer.setClearColor(COL.ground, 1);

// ---- the world: one desktop, then a wall of them ------------------------------------------------------
const SX = 15, SZ = 11.5, WALL = [SX * 1.5 - SX, 0, SZ * 1.5 - SZ];            // tile pitch; the wall's centre (the first desktop is tile 1,1)
const w = world(renderer, { floor: 150, shadow: 52, map: 4096, hazeFar: 5.2 });
w.lamp.key.position.x += WALL[0]; w.lamp.key.position.z += WALL[2]; w.lamp.key.target.position.set(WALL[0], 0, WALL[2]);

const MX = -4.1, DX = 3.3;                                                       // machine and monitor, inside a tile
const hero = machine(); at(hero.root, MX, 0, 0); w.scene.add(hero.root);
const heroMon = monitor(1280, 760); at(heroMon.root, DX, 0, 0.3); heroMon.root.rotation.y = -0.1; w.scene.add(heroMon.root);
const plate = () => at(box(13.4, 0.02, 9.2, { wire: true, op: 0.7, lw: 2 }), -0.4, 0.01, 0);
const glowPlate = () => at(box(13.8, 0.02, 9.6, { wire: true, edge: COL.lilac, lw: 3.4 }), -0.4, 0.02, 0);
const heroPlate = plate(), heroGlow = glowPlate(); w.scene.add(heroPlate, heroGlow);

/** A copy: the same silhouette as the machine (a dark tower with its lit GPU) and its own screen. */
function copy() {
  const g = new THREE.Group(), led = surface(COL.lilac, { glow: 2.2, rough: 0.35 });
  const tower = new THREE.Group();
  tower.add(at(box(4.76, 4.7, 2.0, { face: COL.faceDeep }), 0, 2.47, 0), at(box(3.7, 1.3, 0.4, { r: 0.07 }), -0.15, 1.84, 0.82));
  tower.add(at(mesh(new THREE.BoxGeometry(2.3, 0.05, 0.05), led, false), -0.5, 2.5, 1.0));
  for (const x of [-1.2, 0.9]) { const r = mesh(new THREE.TorusGeometry(0.5, 0.03, 10, 40), led, false); tower.add(at(r, x, 1.84, 1.04)); }
  tower.add(at(box(0.03, 4.3, 0.1, { face: COL.lilac, glow: 0.25 }), 2.385, 2.47, 0.82));
  g.add(at(tower, MX, 0, 0));
  const mon = monitor(640, 380); at(mon.root, DX, 0, 0.3); mon.root.rotation.y = -0.1; g.add(mon.root);
  const glow = glowPlate(); g.add(plate(), glow);
  return { g, mon, glow, led };
}
// tiles: index 0 is the first desktop (tile 1,1); wave 1 completes the 2 x 2 around it; wave 2 the rest
const tiles = [];
for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) tiles.push({ i, j, wave: i === 1 && j === 1 ? 0 : (i === 1 || i === 2) && (j === 1 || j === 2) ? 1 : 2 });
tiles.sort((a, b) => a.wave - b.wave || Math.hypot(a.i - 1, a.j - 1) - Math.hypot(b.i - 1, b.j - 1));
tiles.forEach((tl, k) => { tl.k = k; tl.x = (tl.i - 1) * SX; tl.z = (tl.j - 1) * SZ; if (k) { Object.assign(tl, copy()); w.scene.add(tl.g); } });
const ring = pulseRing(w.scene, THREE, path, COL.white);

// ---- what a screen shows ---------------------------------------------------------------------------------
// One function draws every screen: Blender's window with the scene in it. st: { mode, p, frame, k, range }.
const BUCKET = [8, 5];
function drawScreen(c, cw, ch, st) {
  const u = ch / 760, top = 54 * u, left = 60 * u, right = st.mode === 'build' ? 250 * u : 0, bottom = 70 * u;
  c.fillStyle = '#0d0a2e'; c.fillRect(0, 0, cw, ch);
  if (st.mode === 'boot') {
    c.fillStyle = '#9d9cf1'; c.font = `500 ${34 * u}px "Geist Mono", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Fluid Sandbox  ·  desktop', cw / 2, ch / 2 - 10 * u);
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(cw * 0.3, ch * 0.6, cw * 0.4, 6 * u); c.fillStyle = '#fff'; c.fillRect(cw * 0.3, ch * 0.6, cw * 0.4 * clamp01(st.p), 6 * u);
    return;
  }
  // window chrome
  c.fillStyle = '#150c4a'; c.fillRect(0, 0, cw, top); c.fillRect(0, top, left, ch - top); c.fillRect(0, ch - bottom, cw, bottom);
  if (right) c.fillRect(cw - right, top, right, ch - top - bottom);
  for (let i = 0; i < 3; i++) { c.fillStyle = i ? 'rgba(157,156,241,0.6)' : '#fff'; c.beginPath(); c.arc((26 + i * 26) * u, top / 2, 7 * u, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.font = `500 ${24 * u}px "Geist Mono", monospace`; c.textAlign = 'left'; c.textBaseline = 'middle';
  const title = st.mode === 'build' ? 'Blender  ·  city.blend' : `Render  ·  frame ${String(st.frame).padStart(3, '0')} / ${STORY.frames}`;
  c.fillText(title, 110 * u, top / 2 + 1);
  if (st.range) { c.textAlign = 'right'; c.fillStyle = '#9d9cf1'; c.fillText(st.range, cw - 20 * u, top / 2 + 1); c.textAlign = 'left'; }
  for (let i = 0; i < 7; i++) { c.fillStyle = i === (st.mode === 'build' ? 1 + (Math.floor(st.p * 9) % 4) : 5) ? '#9d9cf1' : 'rgba(157,156,241,0.28)'; c.fillRect(14 * u, top + (16 + i * 46) * u, 32 * u, 32 * u); }
  if (right) for (let i = 0; i < 11; i++) { c.fillStyle = 'rgba(157,156,241,0.22)'; c.fillRect(cw - right + 18 * u, top + (22 + i * 44) * u, (right - 36 * u) * (0.45 + 0.5 * ((i * 37) % 10) / 10), 12 * u);
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(cw - right + 18 * u, top + (40 + i * 44) * u, (right - 36 * u) * clamp01(st.p * 1.6 - i * 0.09), 6 * u); }
  const vx = left, vy = top, vw = cw - left - right, vh = ch - top - bottom;
  if (st.mode === 'build') {
    const n = st.p * BUILDINGS.length, built = Math.min(BUILDINGS.length, Math.floor(n) + 1), grow = EASE.outQuint(clamp01((n % 1) * 1.6));
    drawArt(c, vx, vy, vw, vh, 0, 'wire', built, st.p >= 1 ? 1 : grow);
    // the agent's pointer: on the building it is placing
    const a = buildingAt(built - 1, 0, vx, vy, vw, vh), b = buildingAt(Math.max(0, built - 2), 0, vx, vy, vw, vh), e = EASE.outQuint(clamp01((n % 1) * 2.2));
    const px = lerp(b[0], a[0], e), py = lerp(b[1], a[1], e);
    c.save(); c.translate(px, py); c.fillStyle = '#fff'; c.strokeStyle = '#0d0a2e'; c.lineWidth = 2 * u;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30 * u); c.lineTo(8 * u, 23 * u); c.lineTo(14 * u, 36 * u); c.lineTo(19 * u, 34 * u); c.lineTo(13 * u, 21 * u); c.lineTo(23 * u, 21 * u); c.closePath(); c.fill(); c.stroke();
    c.font = `500 ${20 * u}px "Geist Mono", monospace`; const tw = c.measureText('agent').width;
    c.fillStyle = '#9d9cf1'; c.fillRect(22 * u, 34 * u, tw + 18 * u, 30 * u); c.fillStyle = '#0d0a2e'; c.textBaseline = 'middle'; c.fillText('agent', 31 * u, 50 * u); c.restore();
    // timeline
    c.fillStyle = 'rgba(157,156,241,0.3)'; for (let i = 0; i < 48; i++) c.fillRect(left + 20 * u + i * ((cw - left - 40 * u) / 48), ch - bottom + 24 * u, 2 * u, (i % 6 ? 12 : 24) * u);
  } else {
    // the render: the frame arrives bucket by bucket over a faint drawing of itself
    drawArt(c, vx, vy, vw, vh, st.k, 'wire');
    c.fillStyle = 'rgba(13,10,46,0.5)'; c.fillRect(vx, vy, vw, vh);
    const total = BUCKET[0] * BUCKET[1], done = Math.min(total, Math.floor(st.p * total)), bw = vw / BUCKET[0], bh = vh / BUCKET[1], img = frameImage(st.k);
    for (let n = 0; n < done; n++) { const bx = n % BUCKET[0], by = Math.floor(n / BUCKET[0]);
      c.drawImage(img, (bx / BUCKET[0]) * img.width, (by / BUCKET[1]) * img.height, img.width / BUCKET[0], img.height / BUCKET[1], vx + bx * bw - 0.5, vy + by * bh - 0.5, bw + 1, bh + 1); }
    if (done < total && st.mode !== 'frozen') { const bx = done % BUCKET[0], by = Math.floor(done / BUCKET[0]); c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.strokeRect(vx + bx * bw + 2, vy + by * bh + 2, bw - 4, bh - 4); }
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(left + 20 * u, ch - bottom + 30 * u, cw - left - 40 * u, 10 * u);
    c.fillStyle = st.mode === 'frozen' ? '#9d9cf1' : '#fff'; c.fillRect(left + 20 * u, ch - bottom + 30 * u, (cw - left - 40 * u) * clamp01(st.p), 10 * u);
    if (st.mode === 'frozen') { c.fillStyle = 'rgba(48,28,140,0.35)'; c.fillRect(vx, vy, vw, vh); }
  }
}

// ---- the render, as a function of time -------------------------------------------------------------------
const tGo = beat(35.5), tDone = beat(51);                                        // the swarm starts and finishes
const SLOW_P = (t) => clamp01((t - T.slow - 0.3) / (T.fork - T.slow - 0.3)) * 0.42;   // one sandbox: under half of frame 1 by the fork
/** Copy k at time t: which of its frames it is on, how far into it, how many it has finished. */
function work(k, t) {
  const q = clamp01((t - tGo - k * 0.035) / (tDone - tGo - N * 0.035)), f = q * PER, done = Math.min(PER, Math.floor(f));
  return { q, done, frame: Math.min(STORY.frames, k * PER + Math.min(PER - 1, done) + 1), p: q >= 1 ? 1 : f % 1, k: Math.round(k * PER + Math.min(PER - 1, done)) };
}
const doneAt = (t) => { let n = 0; for (let k = 0; k < N; k++) n += work(k, t).done; return n; };
/** When copy k finishes its j-th frame (for the cards that fly to the strip). */
const finishTime = (k, j) => tGo + k * 0.035 + ((j + 1) / PER) * (tDone - tGo - N * 0.035);

// ---- cameras: one track per scene, cut hard between them --------------------------------------------------
const camHook = camTrack(w.cam, [
  { t: 0, dur: 0, tgt: [0, 0.5, 0], d: 58, az: -0.9, el: 0.5 },
  { t: 0.05, dur: T.desk, tgt: [0, 1.5, 0], d: 34, az: -0.25, el: 0.3 },
], 0.03);
const camDesk = camTrack(w.cam, [
  { t: T.desk, dur: 0, tgt: [-0.4, 2.2, 0], d: 26, az: 0.62, el: 0.2 },
  { t: T.desk + 0.1, dur: 1.5, tgt: [-0.4, 2.5, 0], d: 21, az: 0.46, el: 0.16 },
  { t: beat(12.5), dur: 1.7, tgt: [DX, 3.35, 0.3], d: 10.4, az: 0.04, el: 0.05 },             // in on the screen: the agent at work
  { t: T.slow, dur: 1.2, tgt: [DX - 0.4, 3.3, 0.3], d: 12.2, az: -0.2, el: 0.07 },            // the slow render
], 0.012);
const camFork = camTrack(w.cam, [
  { t: T.fork, dur: 0, tgt: [DX - 0.4, 3.3, 0.3], d: 12.2, az: -0.27, el: 0.07 },
  { t: T.fork + 0.02, dur: 1.1, tgt: [-0.4, 2.2, 0], d: 25, az: 0.5, el: 0.3 },               // back: the whole desktop, snapshotted
  { t: beat(29) - 0.1, dur: 1.3, tgt: [SX / 2 - 0.4, 1.2, SZ / 2], d: 52, az: 0.5, el: 0.5 }, // four
  { t: beat(31) - 0.1, dur: 1.9, tgt: [WALL[0] - 0.4, 0.4, WALL[2] + 1], d: 92, az: 0.4, el: 0.64 }, // sixteen
  { t: beat(35), dur: 2.6, tgt: [WALL[0] - 0.4, 0.6, WALL[2]], d: 84, az: 0.3, el: 0.58 },
], 0.016);
const camSwarm = camTrack(w.cam, [
  { t: T.swarm, dur: 0, tgt: [WALL[0] + 5, 1.5, WALL[2] - 1], d: 60, az: -0.42, el: 0.36 },   // low across the wall: every screen working
  { t: T.swarm + 0.05, dur: 2.8, tgt: [WALL[0] + 7, 1.2, WALL[2]], d: 74, az: -0.2, el: 0.5 },
  { t: beat(46), dur: 2.8, tgt: [WALL[0] + 9, 0.5, WALL[2] + 1], d: 96, az: 0.08, el: 0.7 },
], 0.02);

// ---- words over the picture ---------------------------------------------------------------------------------
const cap = el(front, 'cap'), step = el(front, 'step'), big = el(front, 'big'), typed = el(front, 'typed', '<i>&gt;</i><span></span><b></b>');
const count = el(front, 'count'), stat = el(front, 'stat', `<div class="row"><div class="k">1 sandbox</div><div class="v a"></div><div class="bar"><u class="ab"></u></div></div>
  <div class="row l"><div class="k">${N} sandboxes</div><div class="v b"></div><div class="bar"><u class="bb"></u></div></div>`);
const tagM = el(front, 'tag', 'Fluid Sandbox  ·  T4'), tagD = el(front, 'tag w', 'desktop'), tagS = el(front, 'tag w', 'snapshot  ✓');
const end = el(front, 'end', `<div class="logo"><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""></div><div class="title"></div><div class="url"></div>`);
end.querySelector('.title').textContent = STORY.title; end.querySelector('.url').textContent = STORY.url;
const CAPS = [
  [T.desk + 0.5, T.slow, 'An agent builds the scene on a GPU desktop.'],
  [T.slow + 0.15, T.fork, `One GPU. ${STORY.frames} frames. ${Math.round(STORY.oneS / 60)} minutes to render.`],
  [beat(29), beat(34), 'Snapshot the desktop. Fork it.'],
  [beat(34), T.swarm, `${N} copies of the same instant.`],
  [T.swarm + 0.2, beat(46.5), 'Every copy renders its own frames.'],
  [beat(46.5), T.result, `${STORY.speedup}× faster.`],
];
const STEPS = [[T.desk, T.slow, '01', 'Build'], [T.slow, T.fork, '02', 'Render'], [T.fork, T.swarm, '03', 'Fork'], [T.swarm, T.result, '04', 'Swarm'], [T.result, T.end, '05', 'Film']];
const show = (node, on) => { node.style.display = on ? 'block' : 'none'; return on; };
/** A word that lands: scales down onto the frame and settles. */
const slam = (node, t, t0, hold, x, y, size, text) => {
  if (!show(node, t >= t0 && t < t0 + hold)) return;
  const p = clamp01((t - t0) / 0.32), out = clamp01((t - (t0 + hold - 0.14)) / 0.14);
  node.textContent = text; node.style.fontSize = size + 'px';
  place(node, x, y, clamp01(p * 3) * (1 - out), 0, lerp(1.5, 1, EASE.outQuint(p)));
};

// ---- the strip: 240 frames along the bottom, filled by cards that fly in from the screens ---------------------
const STRIP = { x: 150, y: 866, w: 1620, h: 34 };
function drawStrip(t, filled, head = -1) {
  const sw = STRIP.w / STORY.frames;
  fc.fillStyle = 'rgba(13,10,46,0.55)'; fc.fillRect(STRIP.x - 14, STRIP.y - 12, STRIP.w + 28, STRIP.h + 24);
  for (let n = 0; n < STORY.frames; n++) {
    fc.fillStyle = filled(n) ? (n === head ? '#ffffff' : n % PER === 0 ? '#ffffff' : '#c9c8ff') : 'rgba(157,156,241,0.2)';
    fc.fillRect(STRIP.x + n * sw + 0.6, STRIP.y + (n === head ? -8 : 0), sw - 1.2, STRIP.h + (n === head ? 16 : 0));
  }
}

// ---- end card: the same stepped water as the Sandbox film ------------------------------------------------------
function drawEnd(t) {
  const CW = 69, CH = 121, COLS = Math.ceil(W / CW) + 1, ROWS = Math.ceil(H / CH) + 1, LV = [0, 0.3, 0.52, 0.76, 1];
  const push = lerp(-0.45, 0, EASE.outQuint(clamp01((t - T.end) / 1.1)));
  fc.fillStyle = '#301c8c'; fc.fillRect(0, 0, W, H);
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
    const a = i / 14, b = j / (ROWS - 1);
    const wave = 0.055 * Math.sin(2 * Math.PI * (b * 1.7 + t * 0.16) + i * 0.85) + 0.025 * Math.sin(2 * Math.PI * (b * 3.1 + t * 0.29) - i * 0.4);
    const x = a / 0.86 + b * 0.46 + wave - push, l = x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4);
    if (!l) continue;
    fc.fillStyle = `rgba(255,255,255,${LV[l]})`; fc.fillRect(Math.round(W - (i + 1) * CW), Math.round(H - (j + 1) * CH), CW, CH);
  }
  [['.logo', 0.1], ['.title', 0.32], ['.url', 0.5]].forEach(([q, d]) => {
    const n = end.querySelector(q);
    n.style.opacity = clamp01((t - T.end - d) / 0.2).toFixed(4);
    n.style.transform = `translate3d(0, ${((1 - EASE.outQuint(clamp01((t - T.end - d) / 0.6))) * 30).toFixed(3)}px, 0)`;
  });
}

// ---- one frame ------------------------------------------------------------------------------------------------
const PARTS = ['chassis', 'board', 'psu', 'disk', 'cpu', 'ram', 'gpu'];
function renderAt(t) {
  t = Math.max(0, Math.min(T.stop - 1e-4, t));
  const in3d = t < T.result;
  glCanvas.style.display = in3d ? 'block' : 'none';
  fc.clearRect(0, 0, W, H);

  if (in3d) {
    // the first desktop: its parts fly in on the cut, its screen boots, the agent builds, the render crawls
    const live = t >= T.desk;
    hero.root.visible = heroMon.root.visible = live;
    PARTS.forEach((name, n) => fly(hero.part[name], t, T.desk - 0.02 + n * 0.07, [n % 2 ? 7 : -7, 5 + n, n % 3 ? 4 : -3], 0.75));
    heroMon.root.position.y = lerp(-7, 0, EASE.outQuint(clamp01((t - T.desk - 0.42) / 0.7)));
    heroMon.root.visible = t >= T.desk + 0.42;
    const frozen = t >= T.fork && t < tGo;
    hero.live(!live ? 0 : frozen ? lerp(1, 0.15, clamp01((t - T.fork) / 0.5)) : clamp01((t - T.desk - 0.6) / 0.5));
    hero.spin((frozen ? T.fork : t) * 13);
    const bootP = (t - T.desk - 0.6) / 0.9, buildP = clamp01((t - T.desk - 1.5) / (T.slow - T.desk - 1.75));
    const st = t < T.desk + 1.5 ? { mode: 'boot', p: bootP }
      : t < T.slow ? { mode: 'build', p: buildP }
      : t < T.fork ? { mode: 'render', p: SLOW_P(t), frame: 1, k: 0 }
      : t < tGo ? { mode: 'frozen', p: SLOW_P(T.fork), frame: 1, k: 0 }
      : (() => { const x = work(0, t); return { mode: 'render', p: x.p, frame: x.frame, k: x.k, range: `1–${PER}` }; })();
    drawScreen(heroMon.ctx2d, 1280, 760, st); heroMon.refresh();

    // the copies: they slide out of the first one, frozen on its exact picture, then each takes its frames
    const tW1 = beat(29), tW2 = beat(31), tSame = beat(34);
    heroPlate.visible = t >= T.fork; heroGlow.visible = false;
    const pulse = Math.max(Math.sin(Math.PI * clamp01((t - tSame) / 0.5)), Math.sin(Math.PI * clamp01((t - tSame - BEAT) / 0.5)), Math.sin(Math.PI * clamp01((t - T.fork) / 0.6)));
    heroGlow.visible = pulse > 0.02 && t >= T.fork; heroGlow.scale.setScalar(1 + 0.04 * pulse);
    for (const tl of tiles) {
      if (!tl.k) continue;
      const born = (tl.wave === 1 ? tW1 : tW2) + 0.03 * tl.k, e = EASE.outQuint(clamp01((t - born) / 0.95));
      tl.g.visible = t >= born;
      const fromX = tl.wave === 2 ? Math.max(0, Math.min(1, tl.i - 1)) * SX : 0, fromZ = tl.wave === 2 ? Math.max(0, Math.min(1, tl.j - 1)) * SZ : 0;
      tl.g.position.set(lerp(fromX, tl.x, e), 0, lerp(fromZ, tl.z, e));
      const x = work(tl.k, t), running = t >= tGo + tl.k * 0.035;
      tl.led.emissiveIntensity = running ? 2.2 : 0.35;
      tl.glow.visible = pulse > 0.02 && t >= tSame - 0.1; tl.glow.scale.setScalar(1 + 0.04 * pulse);
      if (tl.g.visible) {
        drawScreen(tl.mon.ctx2d, 640, 380, running ? { mode: 'render', p: x.p, frame: x.frame, k: x.k, range: `${tl.k * PER + 1}–${(tl.k + 1) * PER}` } : { mode: 'frozen', p: SLOW_P(T.fork), frame: 1, k: 0 });
        tl.mon.refresh();
      }
    }
    ring(-0.4, 0.05, 0, t, T.fork, 1.1, 2, 16);
    (t < T.desk ? camHook : t < T.fork ? camDesk : t < T.swarm ? camFork : camSwarm)(t);
    w.bloom = 0.42 + 0.5 * Math.max(0, 1 - (t - T.fork) / 0.5) * (t >= T.fork ? 1 : 0);
    w.render();
  }

  // ---- words ----
  const c = CAPS.find((x) => t >= x[0] && t < x[1]);
  if (show(cap, !!c)) { cap.textContent = c[2]; place(cap, 0, 0, Math.min(clamp01((t - c[0]) / 0.1), clamp01((c[1] - t) / 0.08)), (1 - EASE.outQuint(clamp01((t - c[0]) / 0.35))) * 14); }
  const s = STEPS.find((x) => t >= x[0] && t < x[1]);
  if (show(step, !!s)) { step.innerHTML = `<b>${s[2]}</b>${s[3]}`; place(step, 0, 0, clamp01((t - s[0]) / 0.15)); }

  // hook: the two lines and the prompt, typed
  slam(big, t, 0.12, beat(5.4), 0, 250, 190, 'One prompt.');
  if (t >= beat(5.6) && t < T.desk) slam(big, t, beat(5.6), T.desk - beat(5.6), 0, 250, 190, 'One GPU desktop.');
  if (show(typed, t >= beat(1.6) && t < T.desk)) {
    const n = Math.max(0, Math.min(STORY.prompt.length, Math.floor((t - beat(2)) * 30)));
    typed.querySelector('span').textContent = STORY.prompt.slice(0, n);
    typed.querySelector('b').style.opacity = n >= STORY.prompt.length ? (Math.floor(t * 2.6) % 2 ? 0 : 1) : 1;
    place(typed, 0, 0, clamp01((t - beat(1.6)) / 0.15), (1 - EASE.outQuint(clamp01((t - beat(1.6)) / 0.4))) * 20);
  }
  // fork: the word, then the count
  if (t >= T.fork && t < T.fork + BEAT * 1.0) slam(big, t, T.fork, BEAT, 0, 380, 330, 'Fork');
  if (show(count, t >= beat(29) && t < T.swarm)) {
    const n = t < beat(31) ? 4 : N, since = t < beat(31) ? beat(29) : beat(31);
    count.innerHTML = `×${n}<small>desktops</small>`;
    place(count, 0, 0, 1, 0, lerp(1.25, 1, EASE.outQuint(clamp01((t - since) / 0.3))));
  }
  // labels that sit on things
  const lab = (node, on, x, y, z, a) => { if (show(node, on)) { const [px, py] = project(w.cam, x, y, z); place(node, px - node.offsetWidth / 2, py - 30, a); } };
  lab(tagM, t >= T.desk + 1.0 && t < beat(12.3), MX, 5.6, 0, Math.min(clamp01((t - T.desk - 1.0) / 0.15), clamp01((beat(12.3) - t) / 0.12)));
  lab(tagD, t >= T.desk + 1.3 && t < beat(12.3), DX, 5.9, 0.3, Math.min(clamp01((t - T.desk - 1.3) / 0.15), clamp01((beat(12.3) - t) / 0.12)));
  lab(tagS, t >= T.fork + 0.25 && t < beat(31), DX, 6.0, 0.3, Math.min(clamp01((t - T.fork - 0.25) / 0.12), clamp01((beat(31) - t) / 0.12)));

  // the snapshot's flash
  if (t >= T.fork && t < T.fork + 0.22) { fc.fillStyle = `rgba(255,255,255,${(0.8 * (1 - (t - T.fork) / 0.22)).toFixed(3)})`; fc.fillRect(0, 0, W, H); }

  // swarm: the strip fills from the screens; one sandbox against sixteen
  if (show(stat, t >= T.swarm + 0.25 && t < T.result)) {
    const Q = clamp01((t - tGo) / (tDone - tGo)), sim = Q * STORY.manyS;
    stat.querySelector('.a').textContent = clock(STORY.oneS); stat.querySelector('.ab').style.width = (100 * sim / STORY.oneS).toFixed(2) + '%';
    stat.querySelector('.b').textContent = clock(sim); stat.querySelector('.bb').style.width = (100 * Q).toFixed(2) + '%';
    place(stat, 0, 0, clamp01((t - T.swarm - 0.25) / 0.2), (1 - EASE.outQuint(clamp01((t - T.swarm - 0.25) / 0.5))) * 24);
  }
  if (t >= T.swarm && t < T.result) {
    const sw = STRIP.w / STORY.frames;
    drawStrip(t, (n) => { const k = Math.floor(n / PER); return t >= finishTime(k, n % PER) + 0.42; });
    // cards on their way from a screen to their place in the strip
    for (const tl of tiles) {
      const [sx, sy] = project(w.cam, tl.x + DX, 3.35, tl.z + 0.3);
      for (let j = 0; j < PER; j++) {
        const a = (t - finishTime(tl.k, j)) / 0.42;
        if (a <= 0 || a >= 1) continue;
        const e = EASE.io(a), n = tl.k * PER + j, tx = STRIP.x + n * sw + sw / 2, ty = STRIP.y + STRIP.h / 2;
        const x = lerp(sx, tx, e), y = lerp(sy, ty, e) - 90 * Math.sin(Math.PI * e), cw2 = lerp(34, sw, e), ch2 = lerp(20, STRIP.h, e);
        fc.fillStyle = `rgba(255,255,255,${0.95 - 0.2 * e})`; fc.fillRect(x - cw2 / 2, y - ch2 / 2, cw2, ch2);
      }
    }
    fc.fillStyle = '#fff'; fc.font = '500 26px "Geist Mono", monospace'; fc.textAlign = 'left'; fc.textBaseline = 'alphabetic';
    fc.fillText(`${String(doneAt(t)).padStart(3, '0')} / ${STORY.frames} frames`, STRIP.x, STRIP.y - 26);
  }

  // result: the film itself, played through, over the full strip
  if (t >= T.result && t < T.end) {
    fc.fillStyle = '#301c8c'; fc.fillRect(0, 0, W, H);
    fc.strokeStyle = 'rgba(255,255,255,0.07)'; fc.lineWidth = 1;
    for (let x = 0; x <= W; x += 48) { fc.beginPath(); fc.moveTo(x + 0.5, 0); fc.lineTo(x + 0.5, H); fc.stroke(); }
    for (let y = 0; y <= H; y += 48) { fc.beginPath(); fc.moveTo(0, y + 0.5); fc.lineTo(W, y + 0.5); fc.stroke(); }
    const u = clamp01((t - T.result) / (T.end - T.result)), k = Math.round(u * (FRAMES - 1));
    const z = lerp(1.06, 1, EASE.outQuint(clamp01((t - T.result) / 0.5))), fw = 1056 * z, fh = 594 * z, fx = 96, fy = 170 - (fh - 594) / 2;
    drawArt(fc, fx, fy, fw, fh, k, 'shaded');
    fc.strokeStyle = '#fff'; fc.lineWidth = 3; fc.strokeRect(fx, fy, fw, fh);
    drawStrip(t, () => true, k);
    fc.fillStyle = '#9d9cf1'; fc.font = '500 26px "Geist Mono", monospace'; fc.textAlign = 'left'; fc.textBaseline = 'alphabetic';
    fc.fillText(`${STORY.frames} FRAMES  ·  ${N} SANDBOXES`, 1230, 300);
    fc.fillStyle = '#fff'; fc.font = '640 190px Geist, sans-serif'; fc.fillText(span(STORY.manyS), 1222, 500);
    fc.fillStyle = '#c9c8ff'; fc.font = '480 44px Geist, sans-serif'; fc.fillText(`not ${span(STORY.oneS)}`, 1232, 578);
  }
  if (show(end, t >= T.end)) drawEnd(t);
}
window.renderAt = renderAt;

// ---- preview: fit the stage to the window, play in real time ---------------------------------------------------
if (mode === 'render') document.body.classList.add('render');
else {
  const fit = () => { const k = Math.min(innerWidth / W, (innerHeight - 40) / H); stage.style.transform = `scale(${k})`; };
  addEventListener('resize', fit); fit();
  const seek = document.getElementById('seek'), clockEl = document.getElementById('clock'), playBtn = document.getElementById('play');
  seek.max = T.stop; let playing = false, t0 = 0, at0 = 0;
  const audio = new Audio('../out/music.wav');
  const tick = () => { if (!playing) return; const t = at0 + (performance.now() - t0) / 1000; if (t >= T.stop) { playing = false; playBtn.textContent = 'Play'; return; }
    seek.value = t; clockEl.textContent = t.toFixed(2); renderAt(t); requestAnimationFrame(tick); };
  const toggle = () => { playing = !playing; playBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) { at0 = Number(seek.value) >= T.stop - 0.05 ? 0 : Number(seek.value); t0 = performance.now(); audio.currentTime = at0; audio.play().catch(() => {}); tick(); } else audio.pause(); };
  playBtn.onclick = toggle; addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); toggle(); } });
  seek.oninput = () => { playing = false; audio.pause(); playBtn.textContent = 'Play'; clockEl.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
}
document.fonts.ready.then(async () => {
  await Promise.all(['640 190px Geist', '500 26px "Geist Mono"'].map((f) => document.fonts.load(f)));
  renderAt(Number(new URLSearchParams(location.search).get('t') || 0));
  window.OVERLAY_READY = true;
});
