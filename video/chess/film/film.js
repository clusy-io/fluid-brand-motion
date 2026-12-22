// The film: a pure function of time (window.renderAt(seconds)). Every board in it is a saved game of the model, played
// back by the viewer (../viewer); take.js holds the games, the ratings and the texts, made from the run's files.
import { Stage, Game, THREE } from '../viewer/view.js';
import { xz, sq } from '../viewer/game.js';
import { W, H, clamp01, lerp, EASE, prog, thousands, el, rise, poster, fitPosters, tags, tagIn, wipeAt, nameLine } from './kit.js';

const K = window.TAKE, RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
// ---- the clock: "The Snail" (Eugenio Mininni) is a quick waltz, 129 beats a minute; three beats are a bar -----------
const RING = 1.75;                                              // the last note rings out
const FPS = 60, BEAT = 60 / 129, BAR = 3 * BEAT, B0 = 0.0, at = (bars, beats = 0) => B0 + bars * BAR + beats * BEAT;
const T = { mate: at(0), zero: at(3), desk: at(7), split: at(9), chart: at(12), dive: at(17), end: at(23), stop: at(26) + RING };
const CUTS = [T.zero, T.desk, T.split, T.chart, T.end];
{ const f = new URLSearchParams(location.search).get('fall'); if (f) K.win.fall = +f; }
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
  tagIn(z3, u, BEAT * 3.6); z3.style.opacity = two ? 0 : 1; tagIn(z4, u, BEAT * 10.6);
}

// ==== 3. the desktop: a recorded screen, the model playing live ================================================
const S3 = scene('s-desk'), D = K.desk;
const deskBox = el(S3, 'desk', '<canvas width="1920" height="1080"></canvas>'), deskCtx = deskBox.firstChild.getContext('2d');
const d1 = tags(S3, 'low', K.words.desk); d1.style.top = '972px';
const pics = new Map();
const pic = (url) => { if (!pics.has(url)) { pics.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then(createImageBitmap)); if (pics.size > 60) { const k = pics.keys().next().value; pics.get(k).then((b) => b.close()).catch(() => {}); pics.delete(k); } } return pics.get(url); };
async function sceneDesk(t) {
  const u = t - T.desk; show(null);
  // the whole screen first; then the camera goes to where the model reads and writes, and stands still
  const q = EASE.io(clamp01((u - 1.02) / 0.62)), [x, y, w] = D ? D.close.map((v, i) => lerp([0, 0, 1920][i], v, q)) : [0, 0, 1920];
  if (D) { const n = Math.max(1, Math.min(D.frames, 1 + Math.floor((u + 0.36) * D.fps))); deskCtx.imageSmoothingQuality = 'high'; deskCtx.drawImage(await pic(`/chess/out/assets/desk/${String(n).padStart(4, '0')}.jpg`), x, y, w, w * 9 / 16, 0, 0, 1920, 1080); }
  tagIn(d1, u, BEAT, BEAT);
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
const DONE = [2, 3.5, 4.8, 5.7, 6.6, 7.5, 8.4, 9.3, 10.2, 11, 11.7].slice(0, NC).map((b) => b * BEAT);     // when a checkpoint's games are over
/** Where a rating stands on the picture: between the rows of the two opponents it lies between. */
function ratingZ(v) { if (v === null) return rowZ(0) + BH * PITCH * 0.3; const L = K.ladder; let i = 0; while (i < NR - 2 && v > L[i + 1].rating) i++; const p = (v - L[i].rating) / (L[i + 1].rating - L[i].rating); return Math.min(lerp(rowZ(i), rowZ(i + 1), p), rowZ(0) + BH * PITCH * 0.62); }
const HERO = cells.find((c) => c.k === 0 && c.r === 4 && c.i === 21), GOAL = cells.find((c) => c.k === K.win.k && c.g === K.cks[K.win.k].games[K.win.index]);
const PPU = Math.min(742 / (NR * (BH * PITCH + GZ) - GZ), 1160 / (NC * (BW * PITCH + GX) - GX)), FULLW = W / PPU, MIDX = 948, MIDY = 566, FULLX = (colX(0) + colX(NC - 1)) / 2 + (960 - MIDX) / PPU, FULLZ = midZ - (MIDY - 540) / PPU;   // the wall stands in a frame of its own
const key = (list, t) => { let i = 0; while (i < list.length - 2 && t >= list[i + 1][0]) i++; const a = list[i], b = list[i + 1], p = EASE.smooth(clamp01((t - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, j) => (j === 2 ? Math.exp(lerp(Math.log(v), Math.log(b[j + 1]), p)) : lerp(v, b[j + 1], p))); };
const CAM = [[-0.4, HERO.x, HERO.z, 15, 44], [BEAT * 0.9, HERO.x, HERO.z, 24, 48], [DONE[0] + 0.3, colX(0) + 38, HERO.z, 190, 66], [DONE[1], colX(1.6), rowZ(2.8), 420, 80], [DONE[2] + 0.2, FULLX, FULLZ, FULLW, 90], [99, FULLX, FULLZ, FULLW, 90]];
const bandT = el(S5, 'band'), bandL = el(S5, 'band'), bandR = el(S5, 'band'), bandB = el(S5, 'band'); bandT.style.cssText = 'height:192px'; bandL.style.cssText = `width:${MIDX - 594}px`; bandR.style.cssText = `width:${W - MIDX - 588}px;left:auto;right:0`; bandB.style.cssText = 'height:142px;top:auto;bottom:0';
const svg = el(S5, '', `<svg id="lines" width="${W}" height="${H}"><path id="l0" fill="none" stroke="#301c8c" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/><path id="l1" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><circle id="tip" r="17" fill="#fff" stroke="#301c8c" stroke-width="8"/><path id="to" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round" opacity="0.75"/></svg>`);
const yl = K.ladder.map((l) => el(S5, 'yl', l.rating > 0 ? `${l.name}<small>${thousands(l.rating)} Elo</small>` : l.name)), xl = K.cks.map((c) => el(S5, 'xl', `${c.min}`));
const xt = el(S5, 'xl', 'Minutes of training'); xt.style.cssText = 'width:360px;text-align:right;font-size:28px;color:#cfcbff';
const foot = el(S5, 'foot', K.words.foot), count = el(S5, 'count'), keyBox = el(S5, 'key', '<span style="--c:#fff">Won</span><span style="--c:#8d84ea">Drawn</span><span style="--c:#231d49">Lost</span>'), num = el(S5, 'num'), won = el(S5, 'num'), rate = el(S5, 'tag');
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
const above = K.cks.findIndex((c) => c.rating !== null && c.rating > K.ladder[0].rating), FIRST = above < 0 ? NC : above;   // before it there is no rating to speak of
function overlay(st, u, on) {
  const pt = (x, z) => st.at(x, 0, z), full = on * EASE.outCubic(clamp01((u - DONE[2] + 0.55) / 0.5)), live = DONE.map((x) => x - 0.12), side = on * EASE.outCubic(clamp01((u - DONE[0] - 0.05) / 0.4)), still = on * clamp01((u - DONE[2] - 0.12) / 0.2);      // the camera has come to rest
  bandL.style.transform = `translateX(${((full - 1) * 101).toFixed(2)}%)`; bandR.style.transform = `translateX(${((1 - side) * 101).toFixed(2)}%)`; bandB.style.transform = `translateY(${((1 - full) * 101).toFixed(2)}%)`; bandT.style.opacity = on;
  let d = '', tip = null, val = 0, y = pt(0, ratingZ(null))[1];
  for (let k = FIRST; k < NC; k++) {
    const r = ratingZ(K.cks[k].rating), p = k === FIRST ? clamp01((u - live[k]) / 0.35) : EASE.io(clamp01((u - live[k - 1] - (live[k] - live[k - 1]) * 0.35) / ((live[k] - live[k - 1]) * 0.65)));
    if (p <= 0) break;
    if (k === FIRST) { tip = [colX(k), r]; d = `M${pt(...tip)}`; val = lerp(0, K.cks[k].rating, EASE.smooth(p)); y = lerp(y, pt(...tip)[1], EASE.smooth(p)); } else { const r0 = ratingZ(K.cks[k - 1].rating); tip = [lerp(colX(k - 1), colX(k), p), lerp(r0, r, p)]; d += `L${pt(...tip)}`; val = lerp(K.cks[k - 1].rating, K.cks[k].rating, p); y = pt(...tip)[1]; }
  }
  const box = S5.querySelector('svg'); box.style.opacity = full;
  for (const id of ['#l0', '#l1']) box.querySelector(id).setAttribute('d', d || 'M-99 -99');
  const c = box.querySelector('#tip'), q = tip ? pt(...tip) : [-99, -99], nx = MIDX + 612; c.setAttribute('cx', q[0]); c.setAttribute('cy', q[1]);
  box.querySelector('#to').setAttribute('d', tip && nx - q[0] > 60 ? `M${q[0] + 30} ${q[1]}L${nx - 14} ${q[1]}` : 'M-99 -99');
  yl.forEach((n, r) => { const [x, yy] = pt(LEFT, rowZ(r)); n.style.opacity = still; n.style.transform = `translate(${(x - 386).toFixed(2)}px, ${(yy - (K.ladder[r].rating > 0 ? 31 : 18)).toFixed(2)}px)`; });
  const [, ey] = pt(0, rowZ(0) + BH * PITCH / 2 + 5), [x0] = pt(LEFT, 0);
  xl.forEach((n, k) => { n.style.opacity = still * clamp01((u - DONE[k] + 0.2) / 0.2); n.style.transform = `translate(${(pt(colX(k), 0)[0] - 100).toFixed(2)}px, ${(ey + 4).toFixed(2)}px)`; });
  xt.style.opacity = still; xt.style.transform = `translate(${(x0 - 386).toFixed(1)}px, ${(ey + 6).toFixed(1)}px)`;
  foot.style.opacity = full * clamp01((u - DONE[NC - 1] - 0.1) / 0.3);
  const got = cells.reduce((s, x) => s + (u >= DONE[x.k] - 0.75 + x.late * 0.75 ? 1 : 0), 0);
  count.innerHTML = `${thousands(got)} games against ${NR} opponents`; count.style.opacity = keyBox.style.opacity = on;
  // what everybody understands, large: how many of the moves it writes are legal; and small, at the line's end, the rating
  let legal = 0; for (let k = 1; k < NC; k++) legal = lerp(legal, K.cks[k].legal, EASE.smooth(clamp01((u - live[k - 1] - (live[k] - live[k - 1]) * 0.35) / ((live[k] - live[k - 1]) * 0.65))));
num.innerHTML = `${Math.round(legal)}%<small>legal at the<br>first try</small>`; num.style.opacity = side; num.style.transform = `translate(${nx}px, 206px)`;
  // the other number: the games won of the same 336, counted as the newest column's games end
  const at0 = DONE.reduce((n, x, k) => (u >= x - 0.75 ? k : n), 0), old = WON[Math.max(0, at0 - 1)], w = Math.round(lerp(old, WON[at0], clamp01((u - DONE[at0] + 0.75) / 0.75)));
  won.innerHTML = `${w}<small>of 336<br>games won</small>`; won.style.opacity = side; won.style.transform = `translate(${nx}px, 464px)`;
  rate.textContent = `${thousands(val)} Elo`; rate.style.opacity = tip ? full : 0; rate.style.transform = `translate(${nx}px, ${(y - 32).toFixed(2)}px)`;
}
function sceneChart(t) {
  const u = t - T.chart, [x, z, w, e] = key(CAM, u), cam = camera(x, 0, z, w, e, lerp(-14, 0, clamp01((e - 46) / 40)));
  const [st, list] = chartBoards(u, cam, w); show(st); st.draw(list, cam); overlay(st, u, 1);
}

// ==== 6. into one of them: the model beats Stockfish's weakest setting ========================================
const S6 = scene('s-dive');
const v0 = poster(S6, [[K.words.last]], { width: 1640, cap: 116, top: 60 })[0], v1 = poster(S6, [[K.words.win]], { width: 1640, cap: 116, top: 60 })[0], v2 = tags(S6, 'low', K.words.win_tags), v3 = tags(S6, 'low', K.words.win_note); v2.style.top = v3.style.top = '962px';
const SLOW = Math.min(7, nWin - 1), diveTimes = WIN.steps.map((_, i) => { const e = at(4, 1.5), n = nWin - 1 - SLOW; return i >= n ? e - (nWin - 1 - i) * BEAT : lerp(at(0, 1.4), e - SLOW * BEAT, i / n); });   // the mate on bar 21, beat 1.5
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
  rise(v0, u, at(1, 1), { until: diveTimes[nWin - 1] + 0.3 }); rise(v1, u, diveTimes[nWin - 1] + 0.42); tagIn(v2, u, at(2)); v2.style.opacity = u < mated ? 1 : 0; tagIn(v3, u, mated);
}

// ==== 7. the name =============================================================================================
const S7 = scene('s-end'), lock = nameLine(S7, ''); lock.style.top = '250px';
const e1 = poster(S7, [[K.words.end]], { width: 1500, cap: 116, top: 482 })[0], e2 = poster(S7, [['fluid.sh', 'box']], { width: 900, cap: 128, top: 690 })[0];
function sceneEnd(t) { const u = t - T.end; show(null); rise(lock, u, 0.05); rise(e1, u, BEAT); rise(e2, u, BEAT * 2.5); }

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
