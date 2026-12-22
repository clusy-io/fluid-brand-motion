// The film. Its clock is the track's: 121 beats a minute, and four turns of the game to a beat, so that every take-off and
// landing falls on the track's sixteenths. The sandbox is the subject, the game the example: one GPU sandbox, paused in the
// middle of a run and resumed at the next step.
const BEAT = 60 / 121, at = (b) => b * BEAT, F = window.TAKE.facts;
const S = { hook: 0, ask: 8, desk: 16, full: 25.25, run: 32, name: 60, stop: 68 };
const T = Object.fromEntries(Object.entries(S).map(([k, b]) => [k, at(b)]));
window.TIMELINE = { fps: FPS, duration: T.stop };
let LOCK = null, WORD = null;
async function prepare() { LOCK = await picture('/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg'); WORD = await picture(`data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`); }

// ---- the film's lockup: two lines on blocks; in the pause a button beside them ------------------------------------------------------
const TOP = 20, BIG = 215, HIGH = 226, SEAM = 12;
/** The button: two bars on a white square; pressed, it is indigo and its bars are white. */
function button(x, y, s, down, rise = 1) {
  if (rise <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip(); ctx.translate(0, (1 - rise) * s);
  ctx.fillStyle = down ? DEEP : WHITE; ctx.fillRect(x, y, s, s); ctx.fillStyle = down ? WHITE : INDIGO;
  [0.27, 0.56].forEach((q) => ctx.fillRect(x + s * q, y + s * 0.24, s * 0.17, s * 0.52)); ctx.restore();
}
/** A block's size for its words: as large as the first line where they fit, smaller where they would not. */
function block(s, most = 1660) { const w = widthOf(ctx, s, 100, 520); return Math.min(BIG, (most - 80) * 100 / w); }
/** Two lines on their blocks; with the button beside the first, or (down null) without it and the first line white on indigo. */
function lockup([a, b], down, rise = 1) {
  const pad = 40, own = down === null, w1 = widthOf(ctx, a, BIG, 520) + pad * 2, x = (W - w1 - (own ? 0 : SEAM + HIGH)) / 2;
  tags(ctx, [a], x + w1 / 2, TOP, { size: BIG, h: HIGH, pad, rise, bg: own ? INDIGO : WHITE, ink: own ? WHITE : INDIGO }); if (!own) button(x + w1 + SEAM, TOP, HIGH, down);
  const size = block(b), h = size * HIGH / BIG, y = TOP + HIGH + SEAM;
  tags(ctx, [b], W / 2, y, { size, h, pad, rise });
}
/** While all is paused the picture stands back a little; what is white in it, the runner, stays as it is. */
function dim(p) {
  if (p <= 0) return; const im = ctx.getImageData(0, 0, W, H), d = im.data, q = 0.3 * p;
  for (let i = 0; i < d.length; i += 4) { const k = q * (1 - clamp01((d[i] - 185) / 60)); d[i] += (48 - d[i]) * k; d[i + 1] += (28 - d[i + 1]) * k; d[i + 2] += (140 - d[i + 2]) * k; }
  ctx.putImageData(im, 0, 0);
}

// ---- 1. the trained runner in full flight, the words whole from the first frame ------------------------------------------------------
async function hook(t) { ctx.drawImage(await shot('hook', t), 0, 0); lockup(F.hook, null); }

// ---- 2. one ask: the title's lower block becomes the prompt, and the prompt opens into the desktop --------------------------------
const PROMPT = { x: 150, y: 446, w: 1620, h: 168 }, OPEN = 14.5;
const between = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });
async function ask(t) {
  ctx.drawImage(sheet, 0, 0);
  line(ctx, F.one, W / 2, 332, 178, { weight: 520, rise: prog(t, at(9.75), 0.45) });
  line(ctx, F.own, W / 2, 850, 178, { weight: 520, rise: prog(t, at(11.75), 0.45) });
}
let from = null;                                                        // where the title's lower block stood
async function prompt(t) {
  if (t < at(S.ask) - 0.34 || t >= T.desk) return;
  if (!from) { const size = block(F.hook[1]); const w = widthOf(ctx, F.hook[1], size, 520) + 80; from = { x: (W - w) / 2, y: TOP + HIGH + SEAM, w, h: size * HIGH / BIG, size }; }
  const go = prog(t, at(S.ask) + 0.1, 0.5, 'io'), open = prog(t, at(OPEN), at(S.desk - OPEN), 'io'), r = between(between(from, PROMPT, go), { x: 0, y: 0, w: W, h: H }, open);
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.fillStyle = WHITE; ctx.fillRect(r.x, r.y, r.w, r.h);
  const old = 1 - prog(t, at(S.ask) + 0.08, 0.1, 'lin'), said = prog(t, at(S.ask) + 0.5, 0.18, 'lin') * (1 - prog(t, at(OPEN), 0.12, 'lin'));
  line(ctx, F.hook[1], W / 2, r.y + r.h / 2 + from.size * 0.355, from.size, { color: INDIGO, weight: 520, alpha: old });
  line(ctx, F.ask, W / 2, r.y + r.h / 2 + 27, 77, { color: INDIGO, weight: 450, alpha: said });
  if (open > 0) { const h = r.w * H / W; ctx.globalAlpha = prog(t, at(OPEN) + 0.1, 0.25, 'lin'); ctx.drawImage(await shot('desk', 0), r.x, r.y + (r.h - h) / 2, r.w, h); }
  ctx.restore();
}

// ---- 3. the desktop as it was recorded; into its window; the falls full screen ----------------------------------------------------
const WIN = { x: 40, y: 88, w: 1240 }, GO = 23.25, FOOT = 1005;
async function desk(t) {
  const secs = t - T.desk, z = prog(t, at(GO), at(S.full - GO), 'io'), s = lerp(1, W / WIN.w, z), x = -WIN.x * s * z, y = -WIN.y * s * z;
  if (z < 1) ctx.drawImage(await shot('desk', secs), x, y, W * s, H * s);
  if (z > 0.5) { ctx.save(); ctx.globalAlpha = clamp01((z - 0.5) * 4); ctx.drawImage(await shot('falls', secs), x + WIN.x * s, y + WIN.y * s, WIN.w * s, WIN.w * s * H / W); ctx.restore(); }
  tags(ctx, [F.desk], W / 2, 826, { size: 128, h: 172, pad: 46, bg: INDIGO, ink: WHITE, rise: prog(t, at(S.desk + 1), 0.4), alpha: 1 - prog(t, at(GO) - 0.1, 0.2, 'lin') });
  const size = block(F.card, 1720); tags(ctx, [F.card], W / 2, 44, { size, h: 196, pad: 40, rise: prog(t, at(S.full + 0.5), 0.4) });
  const side = (W - 380) / 2; line(ctx, F.minutes[0], side / 2, FOOT + 19, 54, { rise: prog(t, at(S.full + 0.75), 0.4) }); line(ctx, F.saved, W - side / 2, FOOT + 19, 54, { rise: prog(t, at(S.full + 0.75), 0.4) });
}

// ---- 4. one run: the machine it has, then the pause and the resume, with the run's own log beside it -------------------------------
const STOP = 42, KEPT = 46, ON = 50, OFF = 56, LOG = { x: 1120, y: 548, w: 760, in: 37, rows: 4 };
/** The log's lines as they were written. One comes in on each beat; during the pause none does. */
function log(t, b) {
  const come = prog(t, at(LOG.in), 0.4), gone = prog(t, at(OFF), 0.3, 'io'); if (come <= 0 || gone >= 1) return;
  const last = F.log.findIndex(([, n]) => n === F.stop), now = b < ON ? Math.min(last, last - 3 + Math.max(0, Math.floor(b - (STOP - 4)))) : last + 1 + Math.floor(b - ON);
  const { x, y, w, rows } = LOG, step = 88, h = 96 + rows * step + 20;
  ctx.save(); ctx.translate((1 - come + gone) * (W - x), 0); ctx.fillStyle = DEEP; ctx.fillRect(x, y, w, h);
  line(ctx, F.memory, x + 36, y + 70, 50, { mono: true, align: 'left', color: LILAC, weight: 500 });
  for (let i = 0; i < rows; i++) {
    const k = now - rows + 1 + i; if (k < 0 || k >= F.log.length) continue; const top = y + 96 + i * step, lit = k === now;
    if (lit) { ctx.fillStyle = WHITE; ctx.fillRect(x + 16, top, w - 32, step); }
    line(ctx, `${F.log[k][0]}  step ${F.log[k][1]}`, x + 36, top + 65, 62, { mono: true, align: 'left', color: lit ? INDIGO : WHITE, weight: 500 });
  }
  ctx.restore();
}
async function run(t, b) {
  ctx.drawImage(await shot('run', b >= STOP && b < ON ? at(STOP + 1) - T.run : t - T.run), 0, 0);      // one picture for the whole pause: nothing moves, not even the grain
  dim(prog(t, at(STOP), 0.1, 'lin') * (1 - prog(t, at(ON), 0.1, 'lin')));
  const size = block(F.machine, 1720), away = 1 - prog(t, at(STOP - 2.5), 0.15, 'lin');
  tags(ctx, [F.machine], W / 2, 36, { size, h: 190, pad: 40, rise: prog(t, at(S.run + 0.75), 0.4), alpha: away });
  if (b < OFF + 1) tags(ctx, [F.minutes[1]], 176, 984, { size: 50, h: 76, pad: 24, rise: prog(t, at(S.run + 0.75), 0.4), alpha: 1 - prog(t, at(OFF), 0.2, 'lin') });
  log(t, b);
  if (b >= STOP && b < KEPT) lockup(F.paused, true, prog(t, at(STOP), 0.3));
  else if (b >= KEPT && b < ON) lockup(F.kept, true, prog(t, at(KEPT), 0.3));
  else if (b >= ON && b < OFF) lockup(F.resumed, false, prog(t, at(ON), 0.3));
}

// ---- the model's name, a small tag in every picture of the game: alone in the opening's corner; under the desktop's line; with the camera to
// its place above "Minute 0"; beside "Minute 10" to the flag. No tag in the prompt, none on the end card. ----------------------------
function model(t, b) {
  if (b >= S.name || (b >= S.ask && b < S.desk)) return;
  const wide = (size) => widthOf(ctx, F.model, size, 520) + 48, put = (x, y, size, h, rise = 1) => tags(ctx, [F.model], x, y, { size, h, pad: 24, rise });
  if (b < S.ask) return put(43 + wide(56) / 2, 984, 56, 76);
  if (b >= S.run) return put(326 + wide(56) / 2, 984, 56, 76, prog(t, at(S.run + 0.75), 0.4));
  const z = prog(t, at(GO), at(S.full - GO), 'io'); put(lerp(W / 2, 385, z), lerp(1006, 834, z), Math.round(lerp(50, 56, z) * 2) / 2, lerp(66, 76, z), prog(t, at(S.desk + 1.25), 0.4));
}

// ---- 5. the end card -----------------------------------------------------------------------------------------------------------------
function name(t) {
  ctx.drawImage(sheet, 0, 0);
  const p = prog(t, T.name + 0.12, 0.55), h = 122, w1 = h * LOCK.width / LOCK.height, w2 = h * WORD.width / WORD.height, x = (W - w1 - w2 - 52) / 2, y = 206 + (1 - p) * (h + 24);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 196, W, h + 20); ctx.clip(); ctx.drawImage(LOCK, x, y, w1, h); ctx.drawImage(WORD, x + w1 + 52, y, w2, h); ctx.restore();
  tags(ctx, [F.end], W / 2, 432, { size: 122, h: 168, pad: 36, rise: prog(t, at(S.name + 1), 0.45) });
  line(ctx, F.price, W / 2, 752, 92, { rise: prog(t, at(S.name + 2), 0.45), weight: 450 });
  line(ctx, 'fluid.sh', W / 2, 946, 108, { rise: prog(t, at(S.name + 5) - 0.04, 0.45), weight: 520 });
}

async function renderAt(t) {
  const b = t / BEAT + 1e-6; ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high';
  if (b < S.ask) await hook(t);
  else if (b < S.desk) await ask(t);
  else if (b < S.run) await desk(t);
  else if (b < S.name) await run(t, b);
  else name(t);
  model(t, b);
  wipe(t, T.ask); await prompt(t); wipe(t, T.run); wipe(t, T.name);
}
player(T.stop);
