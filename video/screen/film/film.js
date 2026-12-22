// The film. Its clock is the track's: 121 beats a minute, and four turns of the game to a beat, so that every key the
// model presses, every take-off and landing, falls on the track's sixteenths.
const BEAT = 60 / 121, at = (b) => b * BEAT, F = window.TAKE.facts;
const S = { hook: 0, how: 8, before: 18, train: 25, desk: 36, fly: 42, both: 49, name: 64, stop: 72 };
const T = Object.fromEntries(Object.entries(S).map(([k, b]) => [k, at(b)]));
window.TIMELINE = { fps: FPS, duration: T.stop };
const CELL = W / 14, GAME = 930, BAR = 150;                                          // the game, and below it the keys' own place
let LOCK = null, WORD = null;
async function prepare() { LOCK = await picture('/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg'); WORD = await picture(`data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`); }

// ---- where the game stops for the model to look ----------------------------------------------------------------------
const HOW = (() => {
  const stops = F.stops, out = []; let b = S.how;                       // stops: [turn, beats held]
  stops.forEach(([turn, held], i) => { out.push({ turn, b0: b, b1: b + held }); b += held + (stops[i + 1] ? (stops[i + 1][0] - turn) / 4 : 0); });
  return out;
})();
/** The game's turn at a beat of the first two scenes. */
function heroTurn(b) {
  const first = HOW[0]; if (b < first.b0) return first.turn - (first.b0 - b) * 4;
  let turn = first.turn;
  for (const h of HOW) { if (b < h.b0) break; turn = b < h.b1 ? h.turn : h.turn + (b - h.b1) * 4; }
  return turn;
}

async function hook(t, b) {
  const size = Math.min(150, ...F.hook.map((s) => 100 * 1720 / widthOf(ctx, s, 100, 520)));
  ctx.drawImage(await pic('hero', heroTurn(b)), 0, 0);
  behind((c) => {
    line(c, F.hook[0], W / 2, 44 + size * 0.86, size, { color: INDIGO, weight: 520, rise: prog(t, at(0.5), 0.45) });
    line(c, F.hook[1], W / 2, 44 + size * 1.86, size, { color: INDIGO, weight: 520, rise: prog(t, at(2), 0.45) });
  }, 400, 0, [CELL * 3.5, GAME - (TK.hero.y[nAt('hero', heroTurn(b))] + 1.2) * CELL, CELL * 0.5]);
  const side = (W - 380) / 2; line(ctx, F.keys, side / 2, GAME + 94, 54, { color: '#cfcffb', rise: prog(t, at(4), 0.4) }); line(ctx, F.saved, W - side / 2, GAME + 94, 54, { color: '#cfcffb', rise: prog(t, at(4.5), 0.4) });
}

const CARD = { x: 100, y: 232, w: 1120, h: 640 }, CAP = { x: 1412, y: 352, s: 400 }, ROWS8 = W * 8 / 14;
const small = new OffscreenCanvas(560, 320), sc = small.getContext('2d');
async function how(t, b) {
  const turn = heroTurn(b), at_ = HOW.findLastIndex((q) => b >= q.b0), h = HOW[at_], held = b < h.b1, end = HOW[HOW.length - 1].b1;
  const back = prog(t, at(end + 0.5), 0.5, 'io'), k = prog(t, T.how, 0.55, 'io') * (1 - back);
  ctx.fillStyle = WHITE; ctx.fillRect(0, 0, W, H);
  // the whole screen becomes the small picture the model is given, and at the end the small picture the whole screen again
  const x = lerp(0, CARD.x, k), y = lerp(GAME - ROWS8, CARD.y, k), w = lerp(W, CARD.w, k), hh = lerp(ROWS8, CARD.h, k), hero = await pic('hero', turn);
  if (k === 1) {
    if (held) sc.drawImage(await bitmap(`/screen/out/assets/truth/${at_}.png`), 0, 0); else { sc.imageSmoothingQuality = 'high'; sc.drawImage(await pic('clean', turn), 0, 0, 1890, H, 0, 0, 560, 320); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(small, x, y, w, hh); ctx.imageSmoothingEnabled = true;
  } else {
    ctx.drawImage(await pic('clean', turn), 0, 0, 1890, H, x, y, w, hh);
    const own = 1 - clamp01(k * 4); if (own > 0) { ctx.save(); ctx.globalAlpha = own; ctx.drawImage(hero, 0, 0, W, GAME, x, y + hh * (1 - GAME / ROWS8), w, hh * GAME / ROWS8); ctx.restore(); }
    const down = clamp01(k * 1.5); if (down < 1) ctx.drawImage(hero, 0, GAME, W, BAR, 0, GAME + BAR * down, W, BAR);
  }
  const gone = 1 - clamp01(back * 5);
  line(ctx, 'One picture in', CARD.x + CARD.w / 2, 168, 108, { color: INDIGO, weight: 520, rise: prog(t, at(S.how + 0.75), 0.4), alpha: gone });
  line(ctx, 'One key out', CAP.x + CAP.s / 2, 168, 108, { color: INDIGO, weight: 520, rise: prog(t, at(S.how + 1.5), 0.4), alpha: gone });
  line(ctx, F.shown, CARD.x + CARD.w / 2, 956, 54, { color: INDIGO, mono: true, weight: 500, alpha: Math.min(gone, prog(t, at(S.how + 0.75), 0.3, 'lin')) });
  // the key: empty while the model looks, then the one it answered
  const ask = saidAt('hero', turn), since = held ? t - at(at_ ? h.b0 + (h.b1 - h.b0) * 0.4 : h.b0 + 2) : 1, a = Math.min(gone, prog(t, at(S.how + 0.75), 0.3, 'lin'));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  if (since < 0) keycap(ctx, CAP.x, CAP.y, CAP.s, null, false);
  else {
    const fresh = held ? since : (turn - ask[0]) * BEAT / 4; keycap(ctx, CAP.x, CAP.y, CAP.s, ask[1], true, 12 * Math.max(0, 1 - fresh * 9));
    line(ctx, ask[1], CAP.x + CAP.s / 2, 956, 60, { color: INDIGO, mono: true, weight: 500, alpha: a });
  }
  ctx.restore();
}

async function before(t, b) {
  const f = F.falls.findLast((q) => b >= q.b), k = TK[f.take];
  ctx.drawImage(await pic(f.take, k.end + (b - f.hit) * 4), 0, 0);     // each fall lands on its beat
  tags(ctx, ['Before training'], W / 2, 60, { size: 136, h: 196, pad: 54, rise: prog(t, T.before + 0.03, 0.4) });
}

/** The graph: one block for each test, two to a beat, standing on the game's ground. In the middle the run is paused, as it was. */
const HOLD = F.pause;                                                   // { after: the test it came after, stop:, go: } (steps)
const testAt = (i) => S.train + 1 + i * 0.5 + (HOLD && i > HOLD.after ? 3 : 0);
function train(t) {
  const base = 800, top = 350, n = F.tests.length, gap = 1700 / n, wide = Math.min(126, gap * 0.66);
  ctx.fillStyle = LILAC; ctx.fillRect(0, 0, W, H); ctx.fillStyle = INDIGO; ctx.fillRect(0, base, W, H - base);
  line(ctx, F.graph, W / 2, 128, 92, { color: INDIGO, weight: 520, rise: prog(t, T.train + 0.05, 0.45) });
  tags(ctx, F.setup, W / 2, 172, { size: 46, h: 82, bg: INDIGO, ink: WHITE, alpha: prog(t, at(S.train + 0.75), 0.3, 'lin') });
  F.tests.forEach(([min, won], i) => {
    const t0 = at(testAt(i)), p = prog(t, t0, 0.42, 'outCubic'), x = 110 + gap * (i + 0.5), h = (base - top) * won / F.of * p, on = clamp01((t - t0) / 0.12);
    if (h > 1) { ctx.fillStyle = INDIGO; ctx.fillRect(x - wide / 2, base - h, wide, h + 2); }
    line(ctx, String(Math.round(won * p)), x, base - h - 20, 80, { color: INDIGO, weight: 520, alpha: on });
    line(ctx, String(min), x, base + 88, 68, { color: WHITE, weight: 450, alpha: on });
  });
  line(ctx, F.axis, W / 2, base + 200, 62, { color: '#cfcffb', weight: 420, alpha: prog(t, at(S.train + 0.75), 0.3, 'lin') });
  if (!HOLD) return;
  const b0 = testAt(HOLD.after) + 0.75, x = 110 + gap * (HOLD.after + 1) + (1700 - gap * (HOLD.after + 1)) / 2, gone = 1 - prog(t, at(b0 + 2.6), 0.18, 'lin');
  line(ctx, 'Paused', x - 24, 560, 134, { color: INDIGO, weight: 520, align: 'right', rise: prog(t, at(b0), 0.4), alpha: gone });
  line(ctx, 'Resumed', x + 24, 560, 134, { color: INDIGO, weight: 520, align: 'left', rise: prog(t, at(b0 + 1), 0.4), alpha: gone });
  line(ctx, `step ${HOLD.stop}`, x - 32, 640, 58, { color: INDIGO, weight: 520, align: 'right', mono: true, rise: prog(t, at(b0), 0.4), alpha: gone });
  line(ctx, `step ${HOLD.go}`, x + 32, 640, 58, { color: INDIGO, weight: 520, align: 'left', mono: true, rise: prog(t, at(b0 + 1), 0.4), alpha: gone });
}

/** The desktop as it was recorded; then into the game's window until it is the whole screen. */
const WIN = { x: 40, y: 124, w: 1240 }, GO = 4.5;                       // the way in begins this many beats after the scene does
async function desk(t, b) {
  const z = prog(t, at(S.desk + GO), at(S.fly - S.desk - GO), 'io'), s = lerp(1, W / WIN.w, z), x = -WIN.x * s * z, y = -WIN.y * s * z;
  ctx.drawImage(await pic('desk', TK.desk.from + (b - S.desk) * 4), x, y, W * s, H * s);
  if (z > 0.5) { ctx.save(); ctx.globalAlpha = clamp01((z - 0.5) * 4); ctx.drawImage(await shot('fly', t - at(S.desk + GO)), x + WIN.x * s, y + WIN.y * s, WIN.w * s, WIN.w * s * H / W); ctx.restore(); }
const gone = 1 - prog(t, at(S.desk + GO) - 0.1, 0.2, 'lin');
  [[WIN.x + WIN.w / 2, 1], [1596, 1.5]].forEach(([mid, b1], i) => tags(ctx, [F.machine[i]], mid, 880, { size: 58, h: 106, pad: 38, bg: INDIGO, ink: WHITE, rise: prog(t, at(S.desk + b1), 0.4), alpha: gone }));
}

/** A run that still fails, to its end: it hits on beat HIT. */
const HIT = 4;
async function fly(t) {
  ctx.drawImage(await shot('fly', t - at(S.desk + GO)), 0, 0);
  const gone = 1 - prog(t, at(S.fly + HIT) - 0.02, 0.12, 'lin');
  if (gone > 0) { ctx.save(); behind((c) => { c.globalAlpha = gone; F.fly.forEach((s, i) => line(c, s, W / 2, 168 + i * 152, 150, { color: INDIGO, weight: 520, rise: prog(t, at(S.fly + 0.25 + i * 0.75), 0.45) })); c.globalAlpha = 1; }, 400); ctx.restore(); }
  tags(ctx, [F.still], W / 2, 60, { size: 124, h: 184, pad: 50, rise: prog(t, at(S.fly + HIT + 0.75), 0.4) });
}

async function both(t) {
  const rise = (b) => prog(t, at(S.both + b), 0.4);
  ctx.drawImage(await shot('duo', t - T.both), 0, 0);
  row(ctx, [['Before training', WHITE, INDIGO, rise(1)], [F.counts[0], INDIGO, WHITE, rise(F.count_at[0])]], W - 40, 28, { size: 82, h: 126, pad: 34 });
  row(ctx, [[F.after, WHITE, INDIGO, rise(1.5)], [F.counts[1], INDIGO, WHITE, rise(F.count_at[1])]], W - 40, 572, { size: 82, h: 126, pad: 34 });
}

function name(t) {
  ctx.drawImage(sheet, 0, 0);
  const p = prog(t, T.name + 0.12, 0.55), h = 122, w1 = h * LOCK.width / LOCK.height, w2 = h * WORD.width / WORD.height, x = (W - w1 - w2 - 52) / 2, y = 226 + (1 - p) * (h + 24);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 216, W, h + 20); ctx.clip(); ctx.drawImage(LOCK, x, y, w1, h); ctx.drawImage(WORD, x + w1 + 52, y, w2, h); ctx.restore();
  // the end card the five films share: what it is for, on a white block
  line(ctx, 'for', W / 2, 492, 120, { rise: prog(t, at(S.name + 1.5), 0.45), weight: 400 });
  tags(ctx, [F.end], W / 2, 540, { size: 168, h: 200, pad: 24, weight: 450, rise: prog(t, at(S.name + 2), 0.5) });
  if (F.price) line(ctx, F.price, W / 2, 840, 64, { rise: prog(t, at(S.name + 3), 0.5) });   // left out until the owner sets a price for the GPU it ran on
  line(ctx, 'fluid.sh', W / 2, 968, 100, { rise: prog(t, at(S.name + 5) - 0.04, 0.5), weight: 450 });
}

async function renderAt(t) {
  const b = t / BEAT + 1e-6; ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high';
  if (b < S.how) await hook(t, b);
  else if (b < S.before) await how(t, b);
  else if (b < S.train) await before(t, b);
  else if (b < S.desk) train(t);
  else if (b < S.fly) await desk(t, b);
  else if (b < S.both) await fly(t);
  else if (b < S.name) await both(t);
  else name(t);
  wipe(t, T.both); wipe(t, T.name);
}
player(T.stop);
