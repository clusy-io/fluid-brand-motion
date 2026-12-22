// The film: a pure function of time (window.renderAt(seconds)). It is about the GPU sandbox; the chess is what ran in it.
// Every board is a saved game of the run, played back by the viewer (../viewer); take.js holds the games, from the run's files.
import { Stage, Game, THREE } from '../viewer/view.js';
import { xz, sq } from '../viewer/game.js';
import { W, H, TALL, clamp01, lerp, EASE, thousands, el, rise, poster, fitPosters, tags, tagIn, wipeAt, nameLine } from './kit.js';

const K = window.TAKE, RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
// ---- the clock: "The Snail" (Eugenio Mininni) is a quick waltz, 129 beats a minute; three beats are a bar -----------
const RING = 1.2;                                              // the last note rings out
const FPS = 60, BEAT = 60 / 129, BAR = 3 * BEAT, B0 = 0.0, at = (bars, beats = 0) => B0 + bars * BAR + beats * BEAT;
const T = { hook: at(0), ask: at(3), open: at(5), watch: at(6, 1.5), wall: at(8), dive: at(12), graph: at(17), end: at(22), stop: at(24) + RING };
const CUTS = [T.ask, T.wall, T.graph, T.end];
const HOOK = TALL ? ['The best', 'GPU VMs', 'for model', 'training.'] : ['The best GPU VMs', 'for model training.'];              // the words over the first picture, the second half in the white box
{ const f = new URLSearchParams(location.search).get('fall'); if (f) K.win.fall = +f; const r = new URLSearchParams(location.search).get('turn'); if (r) K.win.turn = +r; }
window.TIMELINE = { fps: FPS, duration: T.stop };

const world = document.getElementById('world'), nearC = document.getElementById('near'), farC = document.getElementById('far');
for (const c of [nearC, farC]) { c.width = W; c.height = H; }
const near = new Stage(nearC, { boards: TALL ? 220 : 80, tiles: 4400 }), far = new Stage(farC, { boards: TALL ? 900 : 700, tiles: 4400, shadow: 2048, fine: false });
const scene = (id) => { const n = el(world, 'scene'); n.id = id; return n; };
/** The camera from where it looks: the width of the view there, how high it stands (90 is straight above), its turn. */
function camera(x, y, z, width, height, turn = 0, fov = TALL ? 46 : 28) {
  const d = width / 2 / (Math.tan(fov * Math.PI / 360) * W / H), e = Math.min(89.9, height) * Math.PI / 180, a = turn * Math.PI / 180;
  return { pos: [x + d * Math.cos(e) * Math.sin(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(a)], look: [x, y, z], fov, reach: TALL ? Math.max(8, Math.min(90, width * 1.25)) : Math.max(6, Math.min(60, width * 0.75)) };
}
function show(stage) { nearC.style.visibility = stage === near ? 'visible' : 'hidden'; farC.style.visibility = stage === far ? 'visible' : 'hidden'; }
/** Moves made at the time t when move i begins at times[i]; a move takes `take` seconds. */
function plyAt(times, t, take) { let n = 0; while (n < times.length && t >= times[n]) n++; if (!n) return 0; return n - 1 + clamp01((t - times[n - 1]) / take); }

// ==== 1. the hook: the words whole in the first picture, over the king that falls ================================
const S1 = scene('s-hook'), WIN = new Game(K.win), nWin = WIN.steps.length;
el(S1, 'shade');
if (TALL) {                                                    // the same words in four lines, the last two in one block
  const [l] = poster(S1, [[HOOK[0]], [HOOK[1]]], { width: 950, cap: 184, top: 262, lead: 1.1 }), b = el(S1, 'pline box', `<span>${HOOK[2]}<br>${HOOK[3]}</span>`);
  l.firstChild.innerHTML = HOOK[0].replace(/^T/, '<i>T</i>'); b.style.fontSize = '184px'; b.style.top = '676px';
} else poster(S1, [[HOOK[0]], [HOOK[1], 'box']], { width: 1700, cap: 177.7, top: 64, lead: 1.2 })[0].firstChild.innerHTML = HOOK[0].replace(/^T/, '<i>T</i>');   // the block stays clear of the king
const kingAt = WIN.last.at[WIN.king], [kx, kz] = xz(kingAt), matePly = WIN.steps[nWin - 1], [mx, mz] = xz(matePly.to);
const SUN = (K.win.turn + 28) * Math.PI / 180;
// how wide the first picture is, how high its camera stands, how far down it lies; then the same of the flight's end
const SHOT = TALL ? { wide: 7.4, high: 27, low: 0.23, from: 13, to: 7.4, tilt: 54, end: 36, lift: 0.17, rest: -0.03, close: 0.86 } : { wide: 9.9, high: 20, low: 0.2, from: 17, to: 9.8, tilt: 42, end: 23, lift: 0.17, rest: 0, close: 1 };
function mateCam(p, wide = 9.6) { return { ...camera(lerp(kx, mx, 0.4) * 0.8, 0.5, lerp(kz, mz, 0.4) * 0.8 - 0.4, wide - 1.2 * p, SHOT.high + 3 * p, K.win.turn + 7 * p), sun: SUN }; }
function sceneHook(t) {
  const u = t - T.hook, ply = plyAt([-1, BEAT * 0.15], u, BEAT * 0.95) + nWin - 2;
  show(near); near.draw([{ game: WIN, ply: Math.min(nWin, ply), fall: clamp01((u - BEAT * 1.25) / 0.85), fallTo: K.win.fall }], lift(mateCam(EASE.smooth(clamp01(u / 4.6)), SHOT.wide), SHOT.low));
}
/** The picture moved down by a part of its height, so that words have room above it. */
function lift(c, part) { return { ...c, shift: part }; }

// ==== 2. one ask; the block it is typed in opens into the recorded desktop ======================================
const S2 = scene('s-ask'), D = K.desk, ASK = TALL ? 'Teach a small model\nto play chess.' : 'Teach a small model to play chess.';
const DESK = TALL ? { x: 0, y: 660, w: 1080, h: 607.5 } : { x: 232, y: 226, w: 1456, h: 819 }, BLOCK = TALL ? { x: 65, y: 776, w: 950, h: 350 } : { x: 232, y: 500, w: 1456, h: 212 };
const a1 = TALL ? poster(S2, [['One ask'], ['to an agent.']], { width: 940, cap: 206, top: 262 }) : poster(S2, [['One ask to an agent.']], { width: 1640, cap: 220, top: 172 });
const [a2, a3] = TALL ? [['Its own', 'GPU sandbox.'], ['Watch it on', 'a GPU desktop.']].map((l) => poster(S2, l.map((x) => [x]), { width: 940, cap: 158, top: 262 }))
  : ['Its own GPU sandbox.', 'Watch it on a GPU desktop.'].map((x) => poster(S2, [[x]], { width: 1500, cap: 138, top: 42 }));
const rises = (nodes, ...a) => nodes.forEach((n) => rise(n, ...a));
const pane = el(S2, 'pane', `<canvas width="${TALL ? 1080 : 1920}" height="${TALL ? 1260 : 1080}"></canvas><div class="typed"><span></span><i></i></div>`), deskCtx = pane.firstChild.getContext('2d'), typed = pane.lastChild;
const pics = new Map();
const pic = (url) => { if (!pics.has(url)) { pics.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then(createImageBitmap)); if (pics.size > 60) { const k = pics.keys().next().value; pics.get(k).then((b) => b.close()).catch(() => {}); pics.delete(k); } } return pics.get(url); };
async function sceneAsk(t) {
  const u = t - T.ask, o = EASE.io(clamp01((t - T.open) / 0.6)); show(null);
  rises(a1, u, 0.05, { until: T.open - T.ask + 0.1 }); rises(a2, t, T.open + 0.25, { until: T.watch }); rises(a3, t, T.watch + 0.02);
  const come = EASE.outQuint(clamp01((u - BEAT) / 0.4)), top = lerp(BLOCK.y, DESK.y, o), left = lerp(BLOCK.x, DESK.x, o);
  // in the tall film the desktop stands whole across the width, then the picture goes to the board in it and fills the rest of the frame
  const near = TALL ? EASE.io(clamp01((t - T.watch + BEAT) / 0.95)) : 0, zoom = Math.exp(lerp(Math.log(1080 / 1920), Math.log(1260 / 1080), near)), h = lerp(BLOCK.h, TALL ? 1080 * zoom : DESK.h, o);
  pane.style.left = `${left.toFixed(2)}px`; pane.style.width = `${lerp(BLOCK.w, DESK.w, o).toFixed(2)}px`; pane.firstChild.style.left = `${(DESK.x - left).toFixed(2)}px`;
  pane.style.top = `${(top + (1 - come) * 60).toFixed(2)}px`; pane.style.height = `${h.toFixed(2)}px`; pane.style.opacity = clamp01((u - BEAT) / 0.15);
  pane.firstChild.style.top = `${(DESK.y - top).toFixed(2)}px`;
  const n = Math.max(0, Math.min(ASK.length, Math.floor((u - BEAT * 1.6) / 0.028)));
  typed.firstChild.textContent = ASK.slice(0, n); typed.firstChild.style.opacity = 1 - clamp01((t - T.open) / 0.12); typed.style.opacity = 1 - clamp01((t - T.open - 0.16) / 0.3); typed.lastChild.style.visibility = t < T.open ? 'visible' : 'hidden';
  if (D && t >= T.open - 0.05) { const i = Math.max(1, Math.min(D.frames, 1 + Math.floor((t - T.open) * D.fps))); deskCtx.imageSmoothingQuality = 'high'; const p = await pic(`/chess/out/assets/desk/${String(i).padStart(4, '0')}.jpg`), see = 1080 / zoom;
    if (TALL) deskCtx.drawImage(p, Math.max(0, 1188 - 925.7) * (1 - (see - 925.7) / (1920 - 925.7)), 0, see, 1080, 0, 0, 1080, 1080 * zoom); else deskCtx.drawImage(p, 0, 0, 1920, 1080); }
}

// ==== 3. every game that ran in the sandbox, each a board: 84 by 44 of them (44 by 84 in the tall film), which from far are one board ==========
const S5 = scene('s-wall'), PITCH = 9.4, [COLS, ROWS, FULLW] = TALL ? [44, 84, 471] : [84, 44, 838];
const all = K.cks.flatMap((c, k) => c.games.map((g, i) => ({ g, win: k === K.win.k && i === K.win.index, n: g[4] ? g[4].split(' ').length : 0 }))), TOTAL = all.length;
if (TOTAL !== COLS * ROWS) throw new Error(`${TOTAL} games do not fill the wall`);
const cells = []; for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) cells.push({ col, row, x: (col - (COLS - 1) / 2) * PITCH, z: (row - (ROWS - 1) / 2) * PITCH });
const cellAt = (col, row) => cells[row * COLS + col], HERO = TALL ? cellAt(17, 38) : cellAt(31, 25), GOAL = TALL ? cellAt(25, 48) : cellAt(47, 19), dHero = (c) => Math.hypot(c.x - HERO.x, c.z - HERO.z);
{ // the games of a good length lie where the flight begins; a game that ended after a few moves lies far out
  const rest = all.filter((a) => !a.win).sort((a, b) => Math.abs(a.n - 60) - Math.abs(b.n - 60)); let i = 0;
  const far = Math.log1p(Math.max(...cells.map(dHero)) / 9);
  [...cells].sort((a, b) => dHero(a) - dHero(b)).forEach((c, j) => { Object.assign(c, c === GOAL ? all.find((a) => a.win) : rest[i++]); c.h = (j * 0.61803) % 1; c.born = (TALL ? 5.85 : 4.0) * Math.log1p(dHero(c) / 9) / far - (TALL ? 2.6 : 0.75) + 0.08 * c.h; });
}
const born = cells.map((c) => c.born + 0.1).sort((a, b) => a - b);
/** The camera on the wall never stops: along the first boards, then out over all of them. */
function wallCam(u) {
  const p = clamp01(u / (T.dive - T.wall)), e = 1 - Math.pow(1 - p, 1.7), w = Math.exp(lerp(Math.log(TALL ? 11 : 15), Math.log(FULLW), e)), f = EASE.smooth(clamp01((e - 0.3) / 0.7));
  return [camera(lerp(HERO.x + lerp(-9, 9, clamp01(u / 1.8)), 0, f), 0, lerp(HERO.z, 0, f), w, lerp(38, 90, EASE.smooth(clamp01(p * 1.15))), lerp(-20, 0, EASE.smooth(clamp01(p * 1.1)))), w];
}
const count = el(S5, 'count', '<span><b></b> games in one sandbox</span>');
/** Whether a board at (x, z) can be in the tall picture: the picture's edges laid on the ground, seen along the camera's own turn. */
function seen(cam, width) {
  const [dx, dy, dz] = cam.pos.map((v, i) => v - cam.look[i]), out = Math.hypot(dx, dz) || 1e-6, d = Math.hypot(out, dy), e = Math.atan2(dy, out), k = Math.tan(cam.fov * Math.PI / 360), s = dx / out, c = dz / out;
  const top = Math.max(0.09, e - Math.atan(k * 1.3)), low = e + Math.atan(k), away = dy / Math.tan(top) - out + 8, back = out - dy / Math.tan(low) + 8, wide = (far) => width / 2 * Math.max(1, Math.hypot(out + far, dy) / d) + 8;
  return (x, z) => { const X = x - cam.look[0], Z = z - cam.look[2], far = -(X * s + Z * c), across = X * c - Z * s; return far < away && far > -back && Math.abs(across) < wide(far); };
}
const RIM = new THREE.Color(0x1c1060), TILE = [new THREE.Color(0xc4bffa), new THREE.Color(0x5a48cc)], tint = new THREE.Color(), games = new Map(), gameOf = (c) => { if (!games.has(c)) games.set(c, new Game({ moves: c.g[4] ? c.g[4].split(' ') : [], why: '', result: '*' })); return games.get(c); };
/** What a board looks like from a height: its men, then its squares, then one square of the whole wall. */
const lookOf = (c, ppu) => { const q = EASE.smooth(clamp01((ppu - 4.4) / 3)); return { cover: q, edge: tint.copy(TILE[(c.col + c.row) % 2]).lerp(RIM, q).getHex(), men: EASE.smooth(clamp01((ppu - 7) / 5)) }; };
const stageFor = (ppu) => (ppu > 34 ? near : far);
function wallBoards(u, cam, width, skip = null) {
  const list = [], ppu = W / width, cx = cam.look[0], cz = cam.look[2], hw = width * 0.72 + 8, hh = width * 0.8 + 8, inside = TALL ? seen(cam, width) : (x, z) => Math.abs(x - cx) < hw && Math.abs(z - cz) < hh, room = [];
  for (const c of cells) {
    if (c === skip) continue;
    const on = clamp01((u - c.born) / 0.25); if (on <= 0) continue;
    const b = { ...lookOf(c, ppu), scale: EASE.outCubic(on), pos: [c.x, 0, c.z], bare: true }; list.push(b);
    if (b.men > 0 && inside(c.x, c.z)) room.push([Math.hypot(c.x - cx, c.z - cz), c, b]);
  }
  const st = stageFor(ppu); room.sort((a, b) => a[0] - b[0]); if (TALL && room.length >= st.cap) console.warn(`${room.length} boards near the picture, men for ${st.cap - 1}`);
  for (const [, c, b] of room.slice(0, st.cap - 1)) { b.bare = false; b.game = gameOf(c); b.marks = ppu > 30; b.ply = Math.min(b.game.steps.length, (0.1 + 0.3 * c.h) * b.game.steps.length + (4 + 3 * c.h) * u); }
  return [st, list];
}
/** The number of boards on the wall: it stands before the camera has seen all of it. */
function overlay(u, on) {
  let got = 0; while (got < TOTAL && born[got] <= u) got++;
  count.firstChild.firstChild.textContent = thousands(got); rise(count, u, BEAT * 2.4); count.style.opacity = on;
}
function sceneWall(t) {
  const u = t - T.wall, [cam, w] = wallCam(u);
  const [st, list] = wallBoards(u, cam, w); show(st); st.draw(list, cam); overlay(u, 1);
}

// ==== 4. into one of them, to its mate; no words over the mate ========================================
const S6 = scene('s-dive');
const v0 = TALL ? poster(S6, [['On its own'], ['NVIDIA L4.']], { width: 940, cap: 186, top: 262 }) : poster(S6, [['On its own NVIDIA L4.']], { width: 1640, cap: 170, top: 54 }), v2 = tags(S6, 'low', ['Chess, trained in this sandbox']); v2.style.top = TALL ? '712px' : '958px';
const SLOW = Math.min(5, nWin - 1), diveTimes = WIN.steps.map((_, i) => { const e = at(3, 2), n = nWin - 1 - SLOW; return i >= n ? e - (nWin - 1 - i) * BEAT : lerp(at(0, 1.4), e - SLOW * BEAT, i / n); });   // the mate on bar 15, beat 2
function sceneDive(t) {
  const u = t - T.dive, p = EASE.io(clamp01(u / at(1, 1))), q = EASE.smooth(clamp01((u - at(1)) / at(2, 2)));
  const m = mateCam(1, 9.8), full = [0, 0, FULLW, 90], w = Math.exp(lerp(Math.log(FULLW), Math.log(lerp(SHOT.from, SHOT.to, q)), p)) * lerp(1, SHOT.close, EASE.smooth(clamp01((u - diveTimes[nWin - 1]) / 1.3)));
  const nx = lerp(0, m.look[0], q), nz = lerp(0, m.look[2], q), cam = camera(lerp(full[0], GOAL.x + nx, Math.min(1, p * 1.0 + (1 - w / FULLW) * (1 - p))), lerp(0, 0.5, q), lerp(full[1], GOAL.z + nz, Math.min(1, p + (1 - w / FULLW) * (1 - p))), w, lerp(90, lerp(SHOT.tilt, SHOT.end, q), p), lerp(0, lerp(K.win.turn - 16, K.win.turn + 7, q), p));
  const [st, list] = wallBoards(99, cam, w, GOAL), own = lookOf(GOAL, W / w), i = Math.max(0, diveTimes.findIndex((x) => x > u) - 1), slow = i >= nWin - 2 - SLOW;
  const mated = diveTimes[nWin - 1];
  for (const b of list) { const d = Math.hypot(b.pos[0] - GOAL.x, b.pos[2] - GOAL.z), s = 1 - EASE.io(clamp01((u - at(0, 2.3) - Math.min(0.4, d * 0.003)) / 0.4)); b.scale = s; if (s <= 0.001) b.pos = [0, -1e4, 0]; }     // the others make room
  list.push({ pos: [GOAL.x, 0, GOAL.z], game: WIN, ...own,
    ply: plyAt(diveTimes, u, slow ? 0.4 : Math.min(0.3, (diveTimes[1] - diveTimes[0]) * 0.9)), marks: W / w > 30, fall: clamp01((u - diveTimes[nWin - 1] - 0.4) / 0.85), fallTo: K.win.fall });
  cam.sun = SUN * p; show(st); st.draw(list, lift(cam, lerp(0.1 * p, SHOT.lift, q) - (SHOT.lift - SHOT.rest) * EASE.smooth(clamp01((u - mated) / 1.3)))); overlay(99, 1 - clamp01(u / 0.3)); S5.style.display = u < 0.35 ? '' : 'none';
  rises(v0, u, at(1, 1), { until: mated - 0.05 }); tagIn(v2, u, at(1, 2.5)); v2.style.opacity = 1 - clamp01((u - mated + 0.25) / 0.2);       // nothing is written over the mate
}

// ==== 5. the fact: the hourly price times the hours, one L4, from zero and to scale; a rule and a price, not a run of ours ====================================
// modal.com/pricing, 22 Dec 2026: L4 $0.000206/s, 4 cores (8 vCPU) at $0.00003942/s, 16 GiB at $0.00000667/s; its limit: modal.com/docs/guide/sandbox-lifecycle
const S7 = scene('s-graph'), MODAL = (0.000206 + 4 * 0.00003942 + 16 * 0.00000667) * 3600, FLUID = 1.35, [X0, Y0, PXH, PXD] = TALL ? [92, 1084, 11.8, 6.1] : [200, 890, 20.4, 6.3], gx = (h) => X0 + h * PXH, gy = (d) => Y0 - d * PXD, usd = (d) => `$${d.toFixed(2)}`;
el(S7, 'sheet');
const plot = el(S7, 'plot', `<svg width="${W}" height="${H}"><defs><linearGradient id="on" gradientUnits="userSpaceOnUse" x1="${gx(72)}" x2="${gx(79)}" y1="0" y2="0"><stop offset="0" stop-color="#301c8c"/><stop offset="1" stop-color="#301c8c" stop-opacity="0"/></linearGradient></defs>
<path d="M${X0} ${Y0}H${gx(79)}" stroke="#c9c9cf" stroke-width="3"/>${[24, 48, 72].map((h) => `<path d="M${gx(h)} ${Y0}v14" stroke="#c9c9cf" stroke-width="3"/>`).join('')}
<path id="g24" d="M${gx(24)} ${Y0}V${gy(MODAL * 24)}" stroke="#8a8a8a" stroke-width="3" stroke-dasharray="4 12"/>
<path id="gm" fill="none" stroke="#8a8a8a" stroke-width="13"/><path id="gf" fill="none" stroke="#301c8c" stroke-width="13"/><path id="gg" fill="none" stroke="url(#on)" stroke-width="13"/>
<rect id="em" x="${gx(24) - 17}" y="${gy(MODAL * 24) - 17}" width="34" height="34" fill="#8a8a8a"/><rect id="ef" x="${gx(24) - 17}" y="${gy(FLUID * 24) - 17}" width="34" height="34" fill="#301c8c"/><rect id="ez" x="${gx(72) - 17}" y="${gy(FLUID * 72) - 17}" width="34" height="34" fill="#301c8c"/></svg>`);
const G = Object.fromEntries(['g24', 'gm', 'gf', 'gg', 'em', 'ef', 'ez'].map((id) => [id, plot.querySelector(`#${id}`)]));
const lab = (cls, text, x, y, right) => { const n = el(S7, `lab ${cls}`, `<span>${text}</span>`); n.style.top = `${y}px`; if (right) { n.style.left = 'auto'; n.style.right = `${W - x}px`; n.classList.add('right'); } else n.style.left = `${x}px`; return n; };
[['0', 0], ['24 h', 24], ['48 h', 48], ['72 h', 72]].forEach(([s, h]) => { const n = lab('tick', s, 0, Y0 + (TALL ? 14 : 20)); n.style.left = `${gx(h) - 100}px`; });
el(S7, 'gtag', '<span class="tag ink">Price of one NVIDIA L4 sandbox</span>');
el(S7, 'small', 'Hourly price × hours. 1 GPU, 8 vCPU, 16 GB reserved. Modal sandbox list price, 22 Dec 2026.'.replace('reserved. ', TALL ? 'reserved.<br>' : 'reserved. '));
// the two prices to compare stand at 24 hours, one size, one above the grey end and one under ours; where ours goes on to there is no price
const gm1 = lab('pair grey', `<i>Modal</i>${usd(MODAL * 24)}`, gx(24) + 20, gy(MODAL * 24) - (TALL ? 274 : 250), true), gm2 = lab('say grey', '24-hour limit', gx(24) + 20, gy(MODAL * 24) - (TALL ? 92 : 106), true);
const gf1 = lab('pair', `<i>Fluid</i>${usd(FLUID * 24)}`, gx(24) + 34, gy(FLUID * 24) + (TALL ? 8 : 22)), gf2 = lab('pair far', 'No time limit', gx(72) - 40, gy(FLUID * 72) - (TALL ? 114 : 172), true);
// both lines reach 24 hours together, with both prices; then the grey one stops; then ours goes on, past 72
const G24 = BEAT * 3, GSTOP = BEAT * 4.5, GON = BEAT * 6, G72 = BEAT * 9;
function sceneGraph(t) {
  const u = t - T.graph, h = u < GON ? 24 * clamp01((u - 0.3) / (G24 - 0.3)) : 24 + 48 * (u - GON) / (G72 - GON), line = (rate, a, b) => (b > a ? `M${gx(a)} ${gy(rate * a)}L${gx(b).toFixed(2)} ${gy(rate * b).toFixed(2)}` : 'M0 0'), on = (n, at) => { n.style.opacity = u >= at ? 1 : 0; }; show(null);
  G.gm.setAttribute('d', line(MODAL, 0, Math.min(24, h))); G.gf.setAttribute('d', line(FLUID, 0, Math.min(72, h))); G.gg.setAttribute('d', line(FLUID, 72, Math.min(79, h)));
  on(G.g24, G24); on(G.em, G24); on(G.ef, G24); on(G.ez, G72);
  rise(gm1, u, G24 - 0.05); rise(gf1, u, G24 - 0.05); rise(gm2, u, GSTOP - 0.05); rise(gf2, u, G72 - 0.05);
}

// ==== 6. the name =============================================================================================
const S8 = scene('s-end'), lock = nameLine(S8, ''); lock.style.top = TALL ? '269px' : '170px';
const e1 = TALL ? poster(S8, [['GPU sandboxes'], ['for long runs.']], { width: 940, cap: 152, top: 574 }) : poster(S8, [['GPU sandboxes for long runs.']], { width: 1560, cap: 124, top: 366 }), e3 = el(S8, 'pline price', '<span><b>$1.35</b> an hour, NVIDIA L4</span>'), e2 = el(S8, 'pline site', '<span>fluid.sh</span>');
function sceneEnd(t) { const u = t - T.end; show(null); rise(lock, u, 0.05); rises(e1, u, BEAT); rise(e3, u, BEAT * 2); rise(e2, u, BEAT * 3); }

// ---- the whole film ------------------------------------------------------------------------------------------
const SCENES = [[T.hook, T.ask, S1, sceneHook], [T.ask, T.wall, S2, sceneAsk], [T.wall, T.dive, S5, sceneWall], [T.dive, T.graph, S6, sceneDive], [T.graph, T.end, S7, sceneGraph], [T.end, 1e9, S8, sceneEnd]];
window.renderAt = async (t) => {
  for (const [a, b, node, draw] of SCENES) { const on = t >= a && t < b; node.style.display = on ? '' : 'none'; if (on) await draw(t); }
  if (t >= T.dive + 0.35 || t < T.wall) S5.style.display = 'none'; else S5.style.display = '';
  wipeAt(t, CUTS);
};

const stageEl = document.getElementById('stage'), seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
seek.max = String(T.stop);
const fit = () => { stageEl.style.transform = RENDER ? '' : `scale(${Math.min(innerWidth / W, (innerHeight - 40) / H)})`; }; addEventListener('resize', fit); fit();
let playing = false, t0 = 0;
async function tick() { if (!playing) return; const t = (performance.now() - t0) / 1000; if (t >= T.stop) { playing = false; return; } seek.value = String(t); clk.textContent = t.toFixed(2); await window.renderAt(t); requestAnimationFrame(tick); }
play.onclick = () => { playing = !playing; t0 = performance.now() - Number(seek.value) * 1000; tick(); };
seek.oninput = () => { playing = false; clk.textContent = Number(seek.value).toFixed(2); window.renderAt(Number(seek.value)); };
await Promise.all(['450 100px Geist', '500 100px Geist', '550 30px Geist', '500 100px "Geist Mono"'].map((f) => document.fonts.load(f))); await document.fonts.ready;
fitPosters(); await window.renderAt(0); window.OVERLAY_READY = true;
