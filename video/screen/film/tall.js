// The same film for a phone held upright: 1080x1920, the page with ?shape=tall. Clock, cuts, words and music are film.js's; only the
// places are new, so every function here takes the place of the one with its name there. The game is drawn again upright
// (out/assets/tall, 11 columns wide); only the desktop is a recording 1920 wide: whole across the width once, then into its game window.
// What must be read stands between 14% and 65% of the height, 6% from each side: the apps lay their buttons over the rest.
const SAFE = { x: 65, top: 269, w: 950 }, GAP = 10, PADT = 32, TAGS = 836, TAG2 = 906, CELL = 1080 / 11;
/** A line broken before the words with these numbers. */
const cut = (s, ...n) => { const w = s.split(' '); let a = 0; return [...n, w.length].map((b) => { const q = w.slice(a, b).join(' '); a = b; return q; }); };
/** Short lines on their blocks, one under the other, each as large as the width or `most` allows. down: a button beside the first. */
function places(list, y, { most = 169, button: beside = false } = {}) {
  return list.map((s, i) => {
    const one = widthOf(ctx, s, 100, 520) / 100, r = HIGH / BIG, own = beside && i === 0, size = Math.min(most, (SAFE.w - PADT * 2 - (own ? GAP : 0)) / (one + (own ? r : 0)));
    const h = Math.round(size * r), w = one * size + PADT * 2, q = { s, size, x: (W - w - (own ? GAP + h : 0)) / 2, y, w, h }; y += h + GAP; return q;
  });
}
function stack(list, y, { most, down = null, dark = 0, rise = 1, alpha = 1 } = {}) {
  places(list, y, { most, button: down !== null }).forEach((q, i) => {
    tags(ctx, [q.s], q.x + q.w / 2, q.y, { size: q.size, h: q.h, pad: PADT, rise, alpha, bg: i < dark ? INDIGO : WHITE, ink: i < dark ? WHITE : INDIGO });
    if (down !== null && i === 0) button(q.x + q.w + GAP, q.y, q.h, down);
  });
}
/** A small tag whose left edge is x. */
function mark(s, x, y, o) { tags(ctx, [s], x + widthOf(ctx, s, o.size, 520) / 2 + 20, y, { pad: 20, ...o }); return x + widthOf(ctx, s, o.size, 520) + 40; }

// ---- 1. the opening --------------------------------------------------------------------------------------------------------------------
const TITLE = () => [...cut(F.hook[0], 2), ...cut(F.hook[1], 2)], TITLE_MOST = 160;
async function hook(t) { ctx.drawImage(await shot('hook', t), 0, 0); stack(TITLE(), SAFE.top, { most: TITLE_MOST, dark: 2 }); }

// ---- 2. the title's two white blocks close up to the prompt; the prompt opens into the desktop ------------------------------------------
const ASKED = { x: 65, y: 590, w: 950, h: 304 }, SCREEN = { x: 0, y: 640, w: 1080, h: 607.5 };
async function ask(t) {
  ctx.drawImage(sheet, 0, 0); const alpha = 1 - prog(t, at(OPEN), 0.2, 'lin');
  cut(F.one, 2).forEach((s, i) => line(ctx, s, W / 2, 392 + i * 150, 140, { weight: 520, rise: prog(t, at(9.75), 0.45), alpha }));
  cut(F.own, 2).forEach((s, i) => line(ctx, s, W / 2, 1040 + i * 150, 140, { weight: 520, rise: prog(t, at(11.75), 0.45), alpha }));
}
async function prompt(t) {
  if (t < at(S.ask) - 0.34 || t >= T.desk) return;
  const go = prog(t, at(S.ask) + 0.1, 0.5, 'io'), open = prog(t, at(OPEN), at(S.desk - OPEN), 'io'), old = 1 - prog(t, at(S.ask) + 0.08, 0.1, 'lin'), said = prog(t, at(S.ask) + 0.5, 0.18, 'lin') * (1 - prog(t, at(OPEN), 0.12, 'lin'));
  if (open <= 0) places(TITLE(), SAFE.top, { most: TITLE_MOST }).slice(2).forEach((q, i) => {
    const r = between(q, { x: ASKED.x, y: ASKED.y + i * ASKED.h / 2, w: ASKED.w, h: ASKED.h / 2 }, go);
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.fillStyle = WHITE; ctx.fillRect(r.x, r.y, r.w, r.h);
    line(ctx, q.s, W / 2, r.y + r.h / 2 + q.size * 0.355, q.size, { color: INDIGO, weight: 520, alpha: old }); ctx.restore();
  });
  const r = between(ASKED, SCREEN, open);
  if (open > 0) {
    ctx.save(); ctx.fillStyle = WHITE; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    const h = r.w * 9 / 16; ctx.globalAlpha = prog(t, at(OPEN) + 0.1, 0.25, 'lin'); ctx.drawImage(await shot('desk', 0), r.x, r.y + (r.h - h) / 2, r.w, h); ctx.restore();
  }
  cut(F.ask, 4).forEach((s, i) => line(ctx, s, W / 2, r.y + r.h / 2 - 22 + i * 108, 88, { color: INDIGO, weight: 450, alpha: said }));
}

// ---- 3. the desktop whole; then into its game window, whose picture grows to the upright one, cell on cell --------------------------------
const FLOOR = 1500, NEAR = CELL / (WIN.w / 14), GROUND = 689;           // where the keys' bar begins; the desktop's size at the end; the bar's place in the recording
async function desk(t) {
  const secs = t - T.desk, z = prog(t, at(GO), at(S.full - GO), 'io'), s = lerp(SCREEN.w / 1920, NEAR, z), x = lerp(0, -WIN.x * NEAR, z), y = lerp(SCREEN.y, FLOOR - GROUND * NEAR, z);
  if (z < 1) { ctx.drawImage(sheet, 0, 0); ctx.drawImage(await shot('desk', secs), x, y, 1920 * s, 1080 * s); }
  if (z > 0.3) {
    const q = s / NEAR, r = between({ x: x + WIN.x * s, y: y + WIN.y * s, w: WIN.w * s, h: 698 * s }, { x: 0, y: 0, w: W, h: H }, (z - 0.3) / 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.globalAlpha = clamp01((z - 0.3) * 5);
    ctx.drawImage(await shot('falls', secs), x + WIN.x * s, y + GROUND * s - FLOOR * q, 1520 * q, H * q); ctx.restore();
  }
  stack(cut(F.desk, 3), SAFE.top, { most: 127, rise: prog(t, at(S.desk + 1), 0.4), alpha: 1 - prog(t, at(GO) - 0.1, 0.2, 'lin') });
  stack(cut(F.card, 2, 4), SAFE.top, { rise: prog(t, at(S.full + 0.5), 0.4) });
  const rise = prog(t, at(S.full + 0.75), 0.4), left = mark(F.minutes[0], SAFE.x, TAG2, { size: 40, h: 56, rise }); mark(F.saved, left + GAP, TAG2, { size: 40, h: 56, rise, bg: DEEP, ink: WHITE });
}

// ---- 4. the run, its log to the right of the tags, the runner under both ------------------------------------------------------------------
const LOGT = { x: 425, y: TAGS, w: 590, h: 394, head: 84, step: 74 };
function log(t, b) {
  const come = prog(t, at(LOG.in), 0.4), gone = prog(t, at(OFF), 0.3, 'io'); if (come <= 0 || gone >= 1) return;
  const last = F.log.findIndex(([, n]) => n === F.stop), now = b < ON ? Math.min(last, last - 3 + Math.max(0, Math.floor(b - (STOP - 4)))) : last + 1 + Math.floor(b - ON), { x, y, w, h, head, step } = LOGT;
  ctx.save(); ctx.translate((1 - come + gone) * (W - x), 0); ctx.fillStyle = DEEP; ctx.fillRect(x, y, w, h);
  line(ctx, F.memory, x + 32, y + 60, 44, { mono: true, align: 'left', color: LILAC, weight: 500 });
  for (let i = 0; i < LOG.rows; i++) {
    const k = now - LOG.rows + 1 + i; if (k < 0 || k >= F.log.length) continue; const top = y + head + i * step, lit = k === now;
    if (lit) { ctx.fillStyle = WHITE; ctx.fillRect(x + 14, top, w - 28, step); }
    line(ctx, `${F.log[k][0]}  step ${F.log[k][1]}`, x + 32, top + 54, 50, { mono: true, align: 'left', color: lit ? INDIGO : WHITE, weight: 500 });
  }
  ctx.restore();
}
async function run(t, b) {
  ctx.drawImage(await shot('run', b >= STOP && b < ON ? at(STOP + 1) - T.run : t - T.run), 0, 0);
  dim(prog(t, at(STOP), 0.1, 'lin') * (1 - prog(t, at(ON), 0.1, 'lin')));
  stack(cut(F.machine, 2, 4), SAFE.top, { rise: prog(t, at(S.run + 0.75), 0.4), alpha: 1 - prog(t, at(STOP - 2.5), 0.15, 'lin') });
  if (b < OFF + 1) mark(F.minutes[1], SAFE.x, TAG2, { size: 40, h: 56, rise: prog(t, at(S.run + 0.75), 0.4), alpha: 1 - prog(t, at(OFF), 0.2, 'lin') });
  log(t, b);
  if (b >= STOP && b < KEPT) stack(F.paused, SAFE.top, { most: 205, down: true, rise: prog(t, at(STOP), 0.3) });
  else if (b >= KEPT && b < ON) stack([F.kept[0], ...cut(F.kept[1], 3)], SAFE.top, { down: true, rise: prog(t, at(KEPT), 0.3) });
  else if (b >= ON && b < OFF) stack([F.resumed[0], ...cut(F.resumed[1], 3)], SAFE.top, { down: false, rise: prog(t, at(ON), 0.3) });
}

// ---- the model's tag: under the title, under the desktop's words, then at the left above the minute -----------------------------------------
function model(t, b) {
  if (b >= S.name || (b >= S.ask && b < S.desk)) return;
  const o = { size: 44, h: 60 }, half = widthOf(ctx, F.model, 44, 520) / 2 + 20;
  if (b < S.ask) { const last = places(TITLE(), SAFE.top, { most: TITLE_MOST }).pop(); mark(F.model, W / 2 - half, last.y + last.h + 14, o); return; }
  if (b >= S.run) { mark(F.model, SAFE.x, TAGS, { ...o, rise: prog(t, at(S.run + 0.75), 0.4) }); return; }
  const z = prog(t, at(GO), at(S.full - GO), 'io'); mark(F.model, lerp(W / 2 - half, SAFE.x, z), lerp(560, TAGS, z), { ...o, rise: prog(t, at(S.desk + 1.25), 0.4) });
}

// ---- 5. the end card, stacked ---------------------------------------------------------------------------------------------------------------
function name(t) {
  ctx.drawImage(sheet, 0, 0);
  const h = 950 * WORD.height / WORD.width, p = prog(t, T.name + 0.12, 0.55), rise = (im, y) => { const w = h * im.width / im.height; ctx.save(); ctx.beginPath(); ctx.rect(0, y - 6, W, h + 12); ctx.clip(); ctx.drawImage(im, (W - w) / 2, y + (1 - p) * (h + 12), w, h); ctx.restore(); };
  rise(LOCK, 292); rise(WORD, 446);
  stack(cut(F.end, 2), 636, { most: 130, rise: prog(t, at(S.name + 1), 0.45) });
  line(ctx, F.price, W / 2, 1032, 84, { rise: prog(t, at(S.name + 2), 0.45), weight: 450 });
  line(ctx, 'fluid.sh', W / 2, 1196, 116, { rise: prog(t, at(S.name + 5) - 0.04, 0.45), weight: 520 });
}
