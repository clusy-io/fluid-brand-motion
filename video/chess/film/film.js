// The film: a pure function of time (window.renderAt(seconds)). Every board in it is a saved game of the model, played
// back by the viewer (../viewer); take.js holds the games, the ratings and the texts, made from the run's files.
import { Stage, Game, THREE } from '../viewer/view.js';
import { xz, sq } from '../viewer/game.js';
import { W, H, clamp01, lerp, EASE, prog, thousands, el, rise, poster, fitPosters, tags, tagIn, wipeAt, nameLine } from './kit.js';

const K = window.TAKE, RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
// ---- the clock: "The Snail" (Eugenio Mininni) is a quick waltz, 129 beats a minute; three beats are a bar -----------
const RING = 1.2;                                              // the last note rings out
const FPS = 60, BEAT = 60 / 129, BAR = 3 * BEAT, B0 = 0.0, at = (bars, beats = 0) => B0 + bars * BAR + beats * BEAT;
const T = { mate: at(0), zero: at(3), desk: at(7), split: at(9), chart: at(12), dive: at(16), end: at(22), stop: at(24) + RING };
const CUTS = [T.zero, T.desk, T.split, T.chart, T.end];
{ const f = new URLSearchParams(location.search).get('fall'); if (f) K.win.fall = +f; const r = new URLSearchParams(location.search).get('turn'); if (r) K.win.turn = +r; }
window.TIMELINE = { fps: FPS, duration: T.stop };

const world = document.getElementById('world'), nearC = document.getElementById('near'), farC = document.getElementById('far');
const near = new Stage(nearC, { boards: 26, tiles: 4400 }), far = new Stage(farC, { boards: 700, tiles: 4400, shadow: 2048, fine: false });
const scene = (id) => { const n = el(world, 'scene'); n.id = id; return n; };
/** The camera from where it looks: the width of the view there, how high it stands (90 is straight above), its turn. */
function camera(x, y, z, width, height, turn = 0, fov = 28) {
  const d = width / 2 / (Math.tan(fov * Math.PI / 360) * W / H), e = Math.min(89.9, height) * Math.PI / 180, a = turn * Math.PI / 180;
  return { pos: [x + d * Math.cos(e) * Math.sin(a), y + d * Math.sin(e), z + d * Math.cos(e) * Math.cos(a)], look: [x, y, z], fov, reach: Math.max(6, Math.min(60, width * 0.75)) };
}
function show(stage) { nearC.style.visibility = stage === near ? 'visible' : 'hidden'; farC.style.visibility = stage === far ? 'visible' : 'hidden'; }
/** Moves made at the time t when move i begins at times[i]; a move takes `take` seconds. */
function plyAt(times, t, take) { let n = 0; while (n < times.length && t >= times[n]) n++; if (!n) return 0; return n - 1 + clamp01((t - times[n - 1]) / take); }

// ==== 1. the mate the film ends with, first of all =============================================================
const S1 = scene('s-mate'), WIN = new Game(K.win), nWin = WIN.steps.length;
const s1a = poster(S1, [['A small language model'], ['learned to play chess']], { width: 1560, cap: 150, top: 70 });
const s1b = tags(S1, 'low', K.words.opening); s1b.style.top = '962px';
const kingAt = WIN.last.at[WIN.king], [kx, kz] = xz(kingAt), matePly = WIN.steps[nWin - 1], [mx, mz] = xz(matePly.to);
const SUN = (K.win.turn + 28) * Math.PI / 180;
function mateCam(p, wide = 9.6) { return { ...camera(lerp(kx, mx, 0.4) * 0.8, 0.5, lerp(kz, mz, 0.4) * 0.8 - 0.4, wide - 1.2 * p, 20 + 3 * p, K.win.turn + 7 * p), sun: SUN }; }
function sceneMate(t) {
  const u = t - T.mate, p = clamp01(u / 4.4), up = EASE.io(clamp01((u - BEAT * 1.6) / (BEAT * 2)));      // the mate fills the frame, then makes room for the words
  const ply = plyAt([-1, BEAT * 0.15], u, BEAT * 0.95) + nWin - 2;
  show(near); near.draw([{ game: WIN, ply: Math.min(nWin, ply), fall: clamp01((u - BEAT * 1.25) / 0.85), fallTo: K.win.fall }], lift(mateCam(EASE.smooth(p), lerp(8.3, 9.6, up)), lerp(0.03, 0.17, up)));
  rise(s1a[0], u, at(1) - 0.1); rise(s1a[1], u, at(1, 1) - 0.1); tagIn(s1b, u, at(2) - 0.1);
}
/** The picture moved down by a part of its height, so that words have room above it. */
function lift(c, part) { return { ...c, shift: part }; }

// ==== 2. what it writes before training, and after two minutes ================================================
const S2 = scene('s-zero'), Z = K.zero, zGame = new Game({ moves: Z.game.moves, why: '', result: '*' }), nZ = zGame.steps.length;
const z1 = poster(S2, [['Before training']], { width: 1500, cap: 118, top: 50 })[0], z1b = poster(S2, [[`After ${Z.game.minute} minutes`]], { width: 1500, cap: 118, top: 50 })[0];
const z2 = el(S2, 'writes', '<span><b></b><i></i><u></u></span>'); z2.style.top = '196px'; z2.style.fontSize = '122px';
const z3 = tags(S2, 'low', [`${K.cks[0].games.length} games, ${K.cks[0].games.length} lost`]), z4 = tags(S2, 'low', ['Two illegal moves lose the game']); z3.style.top = z4.style.top = '972px'; for (const n of [z3, z4]) n.firstElementChild.classList.add('dark');
// what is typed, when (in beats), when it is struck out, and the piece that goes with it: to where, how far it gets
const SAID = [...Z.texts.map((wrote, i) => ({ wrote, at: [0.8, 2.9][i], out: [2.2, 5.0][i], till: [2.8, 5.9][i] })),
  ...Z.game.illegal.map((m, i) => ({ wrote: m, at: [6.9, 9.0][i], go: [7.4, 9.5][i], out: [8.1, 10.4][i], till: [8.9, 99][i], who: zGame.last.at.indexOf(sq(m)), to: sq(m.slice(2)), far: i ? 1 : 0.42, high: i ? 1.35 : 0.1 }))];
function sceneZero(t) {
  const u = t - T.zero, b = u / BEAT, s = SAID.find((x) => b < x.till), v = b - s.at, two = b >= 5.95;
  let stray = null;
  if (s.go && b > s.go) { const up = EASE.io(clamp01((b - s.go) / 0.85)), back = EASE.io(clamp01((b - s.out - 0.25) / 0.7)), p = up * (1 - back); stray = { who: s.who, to: s.to, p: p * s.far, lift: p * s.high }; }
  const p = EASE.smooth(clamp01(u / at(4)));
  show(near); near.draw([{ game: zGame, ply: nZ * clamp01((b - 5.9) / 1.0) * 0.9999 + (b > 6.9 ? 0.001 : 0), stray, marks: false }], lift(camera(lerp(0, -0.6, p), 0.2, lerp(1.0, 0.9, p), lerp(13.6, 12.6, p), lerp(30, 33, p), lerp(-16, 10, p)), lerp(0.2, 0.235, p)));
  rise(z1, u, 0.05, { until: at(2) + 0.02 }); rise(z1b, u, at(2) + 0.02);
  const text = s.wrote.trim(), typed = Math.min(text.length, Math.max(0, Math.floor(v * BEAT / 0.032))), [tb, , ts] = z2.firstChild.children;
  tb.textContent = text.slice(0, typed); z2.style.opacity = v < -0.05 ? 0 : 1; ts.style.transform = `scaleX(${EASE.outCubic(clamp01((b - s.out) / 0.4)).toFixed(4)})`;
  tagIn(z3, u, BEAT * 3.6); z3.style.opacity = two ? 0 : 1; tagIn(z4, u, BEAT * 8.2);
}

// ==== 3. the desktop: a recorded screen, the model playing live ================================================
const S3 = scene('s-desk'), D = K.desk;
const deskBox = el(S3, 'desk', '<canvas width="1920" height="1080"></canvas>'), deskCtx = deskBox.firstChild.getContext('2d');
const d1 = tags(S3, 'low', K.words.desk); d1.style.top = '972px';
const pics = new Map();
const pic = (url) => { if (!pics.has(url)) { pics.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then(createImageBitmap)); if (pics.size > 60) { const k = pics.keys().next().value; pics.get(k).then((b) => b.close()).catch(() => {}); pics.delete(k); } } return pics.get(url); };
async function sceneDesk(t) {
  const u = t - T.desk; show(null);
  // the whole screen first; then the camera is at the line when the move is being written (e5g5, 15.5 s into the recording), and stands still
  const q = EASE.io(clamp01((u - 0.78) / 0.56)), [x, y, w] = D ? D.close.map((v, i) => lerp([0, 0, 1920][i], v, q)) : [0, 0, 1920];
  if (D) { const n = Math.max(1, Math.min(D.frames, 1 + Math.floor((u + 0.36) * D.fps))); deskCtx.imageSmoothingQuality = 'high'; deskCtx.drawImage(await pic(`/chess/out/assets/desk/${String(n).padStart(4, '0')}.jpg`), x, y, w, w * 9 / 16, 0, 0, 1920, 1080); }
  tagIn(d1, u, BEAT, BEAT * 2);
}

// ==== 4. one position, two answers ============================================================================
const S4 = scene('s-split'), P = K.split;
const gA = new Game({ fen: P.fen, moves: P.before.moves, result: P.before.result || '*', why: P.before.why || '' }), gB = new Game({ fen: P.fen, moves: P.after.moves, result: P.after.result || '*', why: P.after.why || '' });
el(S4, 'mid');
const half = (x, big, says, foot) => { const h = el(S4, 'half', `<div class="big">${big}</div><div class="says">writes <span class="mono" style="color:#fff">${says}</span></div><div class="foot"><span class="tag">${foot}</span></div>`); h.style.left = `${x}px`; return h; };
const hA = half(0, `After ${P.before.minute} minutes`, P.before.said, P.before.foot), hB = half(960, `After ${P.after.minute} minutes`, P.after.said, P.after.foot);
function sceneSplit(t) {
  const u = t - T.split, tA = P.before.moves.map((_, i) => BEAT * (2 + i * 2)), tB = P.after.moves.map((_, i) => BEAT * (2 + i * 2));
  const c = camera(0, 0, 0.15, 20.9, 50, 0);
  show(near); near.draw([
    { game: gA, ply: plyAt(tA, u, 0.55), pos: [-5.05, 0, 0], fall: gA.king >= 0 ? clamp01((u - tA[tA.length - 1] - 0.55) / 0.8) : 0, fallTo: P.fall },
    { game: gB, ply: plyAt(tB, u, 0.55), pos: [5.05, 0, 0], fall: gB.king >= 0 ? clamp01((u - tB[tB.length - 1] - 0.55) / 0.8) : 0, fallTo: P.fall }], lift(c, 0.06));
  for (const h of [hA, hB]) { h.children[1].style.opacity = clamp01((u - BEAT * 1.4) / 0.15); h.children[2].style.opacity = clamp01((u - (h === hA ? tA : tB)[(h === hA ? tA : tB).length - 1] - 0.6) / 0.15); }
}

// ==== 5. every game, and the line they draw ===================================================================
const S5 = scene('s-chart'), PITCH = 9.4, BW = 7, BH = 6, GX = 15, GZ = 13, NC = K.cks.length, NR = K.ladder.length;
const colX = (k) => k * (BW * PITCH + GX), rowZ = (r) => -r * (BH * PITCH + GZ);
const LEFT = -BW * PITCH / 2, midZ = rowZ((NR - 1) / 2);
const cells = [];                                                             // every game played, in its place: wins fill a block from the left
K.cks.forEach((c, k) => { const n = {}; [...c.games].sort((a, b) => b[2] - a[2]).forEach((g) => { const i = n[g[0]] = (n[g[0]] ?? -1) + 1; cells.push({ k, r: g[0], i, score: g[2], g, x: colX(k) + (Math.floor(i / BH) - (BW - 1) / 2) * PITCH, z: rowZ(g[0]) + (i % BH - (BH - 1) / 2) * PITCH }); }); });
const WON = K.cks.map((c) => c.games.filter((g) => g[2] === 2).length);
const TOTAL = cells.length, order = K.cks.map((_, k) => cells.filter((c) => c.k === k).sort((a, b) => ((a.i * 7919 + a.r * 104729) % 97) - ((b.i * 7919 + b.r * 104729) % 97)));
order.forEach((list) => list.forEach((c, j) => { c.late = j / list.length; }));
const DONE = [1.5, 2.6, 3.5, 4.3, 5, 5.7, 6.4, 7.1, 7.8, 8.5, 9.2].slice(0, NC).map((b) => b * BEAT);     // when a checkpoint's games are over
const HERO = cells.find((c) => c.k === 0 && c.r === 4 && c.i === 21), GOAL = cells.find((c) => c.k === K.win.k && c.g === K.cks[K.win.k].games[K.win.index]);
const FULLW = 1000, FULLX = (colX(0) + colX(NC - 1)) / 2, FULLZ = midZ;                                      // the whole wall, from edge to edge
/** The camera on the wall never stops: out from one board, along the columns as they are played, to all of them. */
function wallCam(u) {
  const p = clamp01(u / (T.dive - T.chart)), e = 1 - Math.pow(1 - p, 3), w = Math.exp(lerp(Math.log(14), Math.log(FULLW), e));
  const front = Math.min(NC - 1, u / BEAT * 1.2 - 0.6), right = colX(front) + (BW * PITCH + GX) * 0.75, x = lerp(HERO.x, Math.min(FULLX, right - w / 2), EASE.smooth(clamp01(u / (BEAT * 2.2))));
  return [camera(lerp(x, FULLX, EASE.smooth(clamp01((p - 0.55) / 0.45))), 0, lerp(HERO.z, FULLZ, EASE.smooth(e)), w, lerp(44, 90, EASE.smooth(clamp01(p * 1.25))), lerp(-14, 0, EASE.smooth(clamp01(p * 1.1)))), w];
}
const NAMES = K.ladder.map((l, r) => (l.show ? el(S5, 'who', `<span class="tag dark">${l.show}</span>`) : null)).map((n, r) => [n, r]).filter((x) => x[0]);
const big = [0, 1, 2].map((i) => { const n = el(S5, 'num'); n.style.left = `${[610, 1090, 1492][i]}px`; n.style.width = `${[462, 384, 402][i]}px`; n.innerHTML = '<b></b><small></small>'; return n; });
const TINT = { 2: 0xffffff, 1: 0x8d84ea, 0: 0x0a0428 }, games = new Map(), gameOf = (c) => { if (!games.has(c)) games.set(c, new Game({ moves: c.g[4] ? c.g[4].split(' ') : [], why: '', result: '*' })); return games.get(c); };
const tint = new THREE.Color();
function chartBoards(u, cam, width, skip = null) {
  const list = [], ppu = W / width, cx = cam.look[0], cz = cam.look[2], hw = width * 0.62 + 6, hh = width * 0.5 + 8, room = [];
  for (const c of cells) {
    if (c === skip) continue;
    const born = clamp01((u - (c.k < 3 ? -1 : DONE[c.k] - 1.9 * BEAT) - c.i * 0.004) / 0.22); if (born <= 0) continue;          // a column comes when its games begin
    const end = DONE[c.k] - 0.75 + c.late * 0.75, p = clamp01((u - end) / 0.22), b = { scale: EASE.outCubic(born), pos: [c.x, 0, c.z], cover: 1 - EASE.outCubic(p), edge: tint.setHex(0x1c1060).lerp(new THREE.Color(TINT[c.score]), p).getHex(), bare: true };
    list.push(b);
    if (p < 1 && ppu > 2.2 && Math.abs(c.x - cx) < hw && Math.abs(c.z - cz) < hh) room.push([Math.hypot(c.x - cx, c.z - cz), c, b, end, p]);
  }
  const st = ppu > 22 ? near : far; room.sort((a, b) => a[0] - b[0]);
  for (const [, c, b, end, p] of room.slice(0, st.cap - 1)) { const g = gameOf(c), n = g.steps.length, span = Math.min(1.9, 0.25 + n * 0.05); b.bare = false; b.game = g; b.marks = ppu > 30; b.ply = n * clamp01((u - (end - span)) / span) * 0.9999; b.men = (1 - EASE.outCubic(p)) * EASE.smooth(clamp01((ppu - 2.2) / 2)); }
  return [st, list];
}
/** Three opponents by name, at their rows, and three numbers over the rows where nothing was won. */
function overlay(st, u, on) {
  const come = (b) => on * EASE.outCubic(clamp01((u - b * BEAT) / 0.35)), at0 = DONE.reduce((n, x, k) => (u >= x - 0.5 ? k : n), 0), q = clamp01((u - DONE[at0] + 0.5) / 0.5);
  const legal = lerp(at0 ? K.cks[at0 - 1].legal : 0, K.cks[at0].legal, EASE.smooth(q)), won = Math.round(lerp(WON[Math.max(0, at0 - 1)], WON[at0], q));
  const got = cells.reduce((n, c) => n + (u >= DONE[c.k] - 0.5 + c.late * 0.5 ? 1 : 0), 0);
  [[thousands(got), `games by<br>minute ${K.cks[at0].min}`], [`${Math.round(legal)}%`, 'legal at the<br>first try'], [won, `of ${K.cks[0].games.length}<br>games won`]].forEach(([v, say], i) => { const n = big[i]; n.children[0].textContent = v; n.children[1].innerHTML = say; n.style.opacity = come([0.6, 1.5, 2.2][i]); });
  for (const [n, r] of NAMES) { const y = st.at(0, 0, rowZ(r))[1] - 43; n.style.opacity = come(4) * clamp01((y - 2) / 14) * clamp01((990 - y) / 14); n.style.transform = `translate(10px, ${y.toFixed(2)}px)`; }
}
function sceneChart(t) {
  const u = t - T.chart, [cam, w] = wallCam(u);
  const [st, list] = chartBoards(u, cam, w); show(st); st.draw(list, cam); overlay(st, u, 1);
}

// ==== 6. into one of them: the model beats Stockfish's weakest setting ========================================
const S6 = scene('s-dive');
const v0 = poster(S6, [[K.words.last]], { width: 1640, cap: 116, top: 60 })[0], v1 = poster(S6, [[K.words.win]], { width: 1640, cap: 116, top: 60 })[0], v2 = tags(S6, 'low large', K.words.win_tags), v3 = tags(S6, 'low large', K.words.win_note); v2.style.top = v3.style.top = '204px';
const SLOW = Math.min(5, nWin - 1), diveTimes = WIN.steps.map((_, i) => { const e = at(3, 2), n = nWin - 1 - SLOW; return i >= n ? e - (nWin - 1 - i) * BEAT : lerp(at(0, 1.4), e - SLOW * BEAT, i / n); });   // the mate on bar 19, beat 2
function sceneDive(t) {
  const u = t - T.dive, p = EASE.io(clamp01(u / at(1, 1))), q = EASE.smooth(clamp01((u - at(1)) / at(2, 2)));
  const m = mateCam(1, 9.8), full = [FULLX, FULLZ, FULLW, 90], w = Math.exp(lerp(Math.log(FULLW), Math.log(lerp(17, 9.8, q)), p));
  const nx = lerp(0, m.look[0], q), nz = lerp(0, m.look[2], q), cam = camera(lerp(full[0], GOAL.x + nx, Math.min(1, p * 1.0 + (1 - w / FULLW) * (1 - p))), lerp(0, 0.5, q), lerp(full[1], GOAL.z + nz, Math.min(1, p + (1 - w / FULLW) * (1 - p))), w, lerp(90, lerp(42, 23, q), p), lerp(0, lerp(K.win.turn - 16, K.win.turn + 7, q), p));
  const [st0, list] = chartBoards(99, cam, w, GOAL), st = W / w > 22 ? near : far, i = Math.max(0, diveTimes.findIndex((x) => x > u) - 1), slow = i >= nWin - 2 - SLOW;
  const open = EASE.outCubic(clamp01((u - 0.25) / 0.5)), last = u >= diveTimes[nWin - 1];
  for (const b of list) { const d = Math.hypot(b.pos[0] - GOAL.x, b.pos[2] - GOAL.z), s = 1 - EASE.io(clamp01((u - at(0, 2.3) - Math.min(0.4, d * 0.003)) / 0.4)); b.scale = s; if (s <= 0.001) b.pos = [0, -1e4, 0]; }     // the others make room
  list.push({ pos: [GOAL.x, 0, GOAL.z], game: WIN, cover: open, edge: tint.setHex(0xffffff).lerp(new THREE.Color(0x1c1060), open).getHex(), men: EASE.smooth(clamp01((u - 0.45) / 0.45)),
    ply: plyAt(diveTimes, u, slow ? 0.4 : Math.min(0.3, (diveTimes[1] - diveTimes[0]) * 0.9)), marks: W / w > 30, fall: clamp01((u - diveTimes[nWin - 1] - 0.4) / 0.85), fallTo: K.win.fall });
  cam.sun = SUN * p; show(st); st.draw(list, lift(cam, lerp(0.1 * p, 0.17, q))); overlay(st, 99, 1 - clamp01(u / 0.3)); S5.style.display = u < 0.35 ? '' : 'none';
  const mated = diveTimes[nWin - 1] + 0.42;                       // with the mate, what it is: how many of these games it won
  rise(v0, u, at(1, 1), { until: diveTimes[nWin - 1] + 0.3 }); rise(v1, u, diveTimes[nWin - 1] + 0.42); tagIn(v2, u, at(1, 2.5)); v2.style.opacity = 1 - clamp01((u - mated + 0.32) / 0.2); tagIn(v3, u, mated);
}

// ==== 7. the name =============================================================================================
const S7 = scene('s-end'), lock = nameLine(S7, ''); lock.style.top = '212px';
const e0 = el(S7, 'pline forword', '<span>for</span>'), e1 = el(S7, 'pline term box', `<span>${K.words.end}</span>`), e2 = el(S7, 'pline site', '<span>fluid.sh</span>');
const PRICE = null;                                              // the place for the price: { at, big, small }, for the day the GPU of this run can be had
function sceneEnd(t) { const u = t - T.end; show(null); rise(lock, u, 0.05); rise(e0, u, BEAT); rise(e1, u, BEAT * 1.5); rise(e2, u, BEAT * 2.5); }

// ---- the whole film ------------------------------------------------------------------------------------------
const SCENES = [[T.mate, T.zero, S1, sceneMate], [T.zero, T.desk, S2, sceneZero], [T.desk, T.split, S3, sceneDesk], [T.split, T.chart, S4, sceneSplit], [T.chart, T.dive, S5, sceneChart], [T.dive, T.end, S6, sceneDive], [T.end, 1e9, S7, sceneEnd]];
window.renderAt = async (t) => {
  for (const [a, b, node, draw] of SCENES) { const on = t >= a && t < b; node.style.display = on ? '' : 'none'; if (on) await draw(t); }
  if (t >= T.dive + 0.35 || t < T.chart) S5.style.display = 'none'; else if (t >= T.chart) S5.style.display = '';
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
