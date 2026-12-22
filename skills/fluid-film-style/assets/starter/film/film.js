// The sample film: every element of the style once, in the order a real film uses them. Keep what your film needs and cut the rest.
// One page, two shapes: 1920x1080, and ?shape=tall for 1080x1920, laid out again and not cropped.

// ---- 1. the hook: a full-screen moving picture; its words are whole in the first frame -----------------------------------------
const hook = block(WORDS.hook), hook2 = block(WORDS.hook2);
async function sceneHook(t) {
  await shot('hook', t); shade();
  if (t < T.hook2 + 0.1) hook.forEach((n, i) => { show(n); n.style.opacity = 1; leave(n, t, T.hook2 - 0.16 + i * 0.04); });
  hook2.forEach((n, i) => { if (t >= T.hook2 + i * 0.04) rise(n, t, T.hook2 + i * 0.04); });
}

// ---- 2. the real desktop: it lands, holds still, and the camera goes into its live window until that fills the frame ---------------
const own = block(WORDS.own, { cap: pick(160, 180), top: pick(66, 269) }), same = block(WORDS.same, { cap: pick(134, 150), top: pick(48, 269) });
const DESK = pick([272, 286, 1376, 774], [0, 780, 1080, 607.5]), S0 = DESK[2] / 1920, IN0 = [DESK[0] + LIVE[0] * S0, DESK[1] + LIVE[1] * S0, LIVE[2] * S0, LIVE[3] * S0];
async function sceneDesk(t) {
  const u = t - T.desk, land = (1 - prog(t, T.desk + 0.06, 0.55)) * H * 0.75, z = prog(t, T.zoom, T.full - T.zoom, 'io'), r = mix(IN0, [0, 0, W, H], z), s = r[2] / LIVE[2];
  if (z < 1) {
    ground(); const d = [r[0] - LIVE[0] * s, r[1] - LIVE[1] * s + land, 1920 * s, 1080 * s]; frameAround(d); await shot('desk', u, d);
    // the rest of the desktop goes to the ground at once: its white title bars would pass behind the words. Its window stays until the new picture covers it
    const gone = prog(t, T.zoom, 0.25); ctx.save();
    if (gone < 1) { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(r[0] + 1, r[1] + 1, r[2] - 2, LIVE[3] * s - 2); ctx.clip('evenodd'); }
    ctx.globalAlpha = gone; ground(); ctx.restore();
  }
  if (z > 0) { ctx.globalAlpha = TALL ? prog(t, T.zoom, 0.25) : 1; await shot('live', u, r); ctx.globalAlpha = 1; }     // the window's own picture, drawn again at the size it grows to (upright from another camera: it fades in)
  ctx.globalAlpha = z; shade(pick(560, 1000)); ctx.globalAlpha = 1;
  own.forEach((n) => say(n, t, T.desk + 0.2, T.same)); same.forEach((n, i) => rise(n, t, T.same + i * 0.06));
}

// ---- 3. what the machine is: one very large word for two beats, a new shot under each, hard cuts ---------------------------------------
const specs = WORDS.specs.map((s) => block([s], { cap: pick(256, 200), top: pick(40, 330) })[0]);
async function sceneSpecs(t) {
  const k = Math.min(specs.length - 1, Math.floor((t - T.specs) / (2 * BEAT) + 1e-6)), t0 = T.specs + k * 2 * BEAT;
  await shot(`spec${k + 1}`, t - t0); shade(pick(600, 900)); rise(specs[k], t, t0 - 0.02, 0.28);
}

// ---- 4. one becomes nine: the source lands and shrinks to the middle, its copies come out from behind it; one bar counts ----------------
const fork = block(WORDS.fork, { cap: pick(150, 160), top: pick(54, 269), box: false }), count = counter(pick(1000, 690), ['0:00', `${NUMBERS.run.count} / ${NUMBERS.run.count} ${NUMBERS.run.unit}`]);
const GAP = pick(16, 14), GW = pick(396, (1080 - 130 - 28) / 3), GH = pick(396 * 9 / 16, GW), GX = (W - 3 * GW - 2 * GAP) / 2, GY = pick(250, 790);
const WHOLE = [0, 0, 1920, 1080], SEEN = pick(WHOLE, cover(LIVE, [0, 0, 1, 1]));     // upright, a tile shows only its desktop's live window
const tile = (i) => [GX + (i % 3) * (GW + GAP), GY + Math.floor(i / 3) * (GH + GAP), GW, GH];
async function sceneFork(t) {
  ground(); const land = (1 - prog(t, T.fork + 0.06, 0.55)) * H * 0.75, p = prog(t, T.split, T.wall - T.split, 'io'), one = pick([384, 286, 1152, 648], DESK);
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8, 4]) {                           // the source last: it stays on top
    if (i !== 4 && t < T.split) continue; const r = mix(one, tile(i), p); r[1] += land; frameAround(r, { line: 2, shadow: i === 4 ? 1 - p : 0 });
    await shot(i === 4 ? 'desk' : `desk${i}`, t - (i === 4 ? T.fork : T.split), r, mix(WHOLE, SEEN, p));       // a copy's recording begins at the fork
  }
  fork.forEach((n) => rise(n, t, T.fork + 0.2));
  if (t >= T.wall) { const q = clamp01((t - T.wall) / (T.done - T.wall)), s = Math.round(NUMBERS.run.seconds * q); count(q, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, `${Math.floor(NUMBERS.run.count * q)} / ${NUMBERS.run.count} ${NUMBERS.run.unit}`); }
}

// ---- 5. the one fact, as a graph on white, still for two seconds after it lands ------------------------------------------------------------
const drawGraph = graph(NUMBERS.graph);
const sceneGraph = (t) => drawGraph(t, T);

// ---- 6. the end: the name, what it is for, the price ------------------------------------------------------------------------------------
const mark = nameLine(pick(212, 290)), so = block([WORDS.so], { cap: pick(120, 120), top: pick(392, 590), cls: 'light' })[0];
const terms = WORDS.terms.map((s) => el(words, 'pline box', `<span>${s}</span>`)), card = price(WORDS.price, WORDS.per, pick(404, 622)), site = block([WORDS.site], { cap: pick(96, 110), top: pick(890, 1112) })[0];
let termSize = 0;
async function sceneEnd(t) {
  ground(); mark.forEach((n, i) => rise(n, t, T.end + 0.1 + i * 0.06));
  if (!termSize) { termSize = Math.min(pick(230, 210), ...terms.map((n) => 100 * pick(1500, 950) / widthAt100(n))); terms.forEach((n) => { n.style.fontSize = `${termSize}px`; n.style.top = `${pick(560, 750)}px`; }); }   // one size: the longest word's
  if (t < T.price) {
    if (t >= T.so) rise(so, t, T.so);
    if (t >= T.terms) { const k = Math.min(terms.length - 1, Math.floor((t - T.terms) / BEAT + 1e-6)); rise(terms[k], t, T.terms + k * BEAT, 0.2); }
  } else { fade(card, t, T.price, 0.35); if (t >= T.site) rise(site, t, T.site); }
}

run([[T.hook, sceneHook], [T.desk, sceneDesk], [T.specs, sceneSpecs], [T.fork, sceneFork], [T.graph, sceneGraph], [T.end, sceneEnd]]);
