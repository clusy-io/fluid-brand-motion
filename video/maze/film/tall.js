// The same film for a phone held upright, 1080x1920. The clock, the cuts, the words, the numbers and the music are the wide film's
// (lib.js, take.js, film.js); what stands here is where everything is. The mazes are drawn again upright by the same trained policies
// in the same games (out/assets/tall: 1080x1920); the desktop is the wide film's recording: whole across the width, then its GPU's
// monitor, then its window "maze: one game", whose maze goes on in the upright picture at the same size, seen from the same place.
// What must be read stands between 14% and 65% of the height, 6% from each side: the apps lay their buttons over the rest.

/** A line of the wide film, in short lines one under the other from y on: [text, letters' size, on its own white block?]. */
function lines(parent, y, gap, list) {
  return list.map(([text, size, box]) => {
    const n = el(parent, `pline${box ? ' box' : ''}`, '<span></span>'); n.firstChild.textContent = text;
    n.style.fontSize = `${size}px`; n.style.top = `${y}px`; y += Math.round(size * 1.17) + (box ? 8 : 0) + gap; return n;
  });
}
const up = (name, sec) => pic(name, sec).replace(`${A}/`, `${A}/tall/`);

const s = el(world, 'scene');
const white = el(s, 'sheet');                                       // the bill's white sheet
const desk = screen(s, 'full desk', 1920, 1080);
const late = screen(s, 'full desk framed', 1920, 1080);              // the desktop's last seconds, live
const main = screen(s, 'upright', 1080, 1920);
const veil = el(s, 'veil2'), shade = el(s, 'shade');
const hook = [...lines(s, 276, 12, [['The fastest', 142, 1], ['GPU desktops', 142, 1]]), ...lines(s, 652, 0, [['for reinforcement', 124], ['learning.', 124]])];
const askSay = lines(s, 272, 0, [['One ask', 180], ['to an agent.', 180]]);
const block = el(s, 'block');
const PROMPT = ['Make a maze game', 'where the ghosts', 'learn to hunt.'];
const typed = el(s, 'prompt', PROMPT.map((l) => `<div>${[...l].map((c) => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join('')}</div>`).join(''));
const keys = [...typed.querySelectorAll('i')], caret = el(s, 'caret');
const deskSay = lines(s, 252, 0, [['Its own', 160], ['GPU desktop.', 160]]);
const gpuSay = lines(s, 276, 12, [['Its own', 160, 1], ['NVIDIA GPU.', 160, 1]]);
const sameSay = lines(s, 276, 12, [['Trains and draws', 118, 1], ['on the same GPU.', 118, 1]]);
const spec = [0, 2].map((i) => { const r = tag(s, 'spec', K.spec.slice(i, i + 2)); r.style.top = `${276 + i * 91}px`; return r; });
const wallSay = lines(s, 424, 12, [[`${thousands(K.at_once)} games`, 172], ['at once', 172], ['on one GPU', 172, 1]]);

// ---- the bill --------------------------------------------------------------------------------------------------------
const billTag = tag(s, 'billtag', ['A full GPU desktop']);
const billFoot = el(s, 'billfoot', `${K.spec.slice(0, 3).join(', ')}. $1 an hour.`);
const cents = el(s, 'cents'), mins = el(s, 'minutes');

// ---- the name, stacked ---------------------------------------------------------------------------------------------------
const s7 = el(world, 'scene');
const name7 = [['/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg', 276], [SANDBOXES, 408]].map(([src, y]) => { const n = el(s7, 'nameline', `<span><img src="${src}" alt=""></span>`); n.style.top = `${y}px`; return n; });
const what7 = lines(s7, 540, 0, [['GPU desktops', 92], ['for your agents.', 92]]);
const price7 = el(s7, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>');
const site7 = lines(s7, 1140, 0, [['fluid.sh', 96]]);

// ---- the camera over the desktop: [its x at the frame's left edge, its y at the top edge, how much of its width the frame shows] -------
const HELD = [0, -640 * 1920 / 1080, 1920];                            // whole across the width, from y 640 on
const NVTOP = [1190, 507 - 870 * 400 / 1080, 400];                     // its GPU's monitor: the line with the GPU's name at y 870, the 99% under it; the words stand on the window above
const WIN = [14, 363.5 - 960 * 1150 / 1080, 1150];                     // its window "maze: one game" across the width, its middle in the frame's
const seen = (v) => { const S = 1080 / v[2]; return [-v[0] * S, -v[1] * S, 1920 * S]; };
const BILL = [65, 1074, 950], WALL = [1192, 40, 710, 400];              // where it stands on the white sheet; its window "maze: 8,192 games"
const inBill = (w) => { const S = BILL[2] / 1920; return [BILL[0] + w[0] * S, BILL[1] + w[1] * S, w[2] * S, w[3] * S]; };
const ASK = [30, 716, 1020, 470], OPEN = [0, 640, 1080, 607.5];
/** The upright picture behind a hole [x, y, width, height]: it covers the hole, its middle in the hole's. */
function through(node, r, opacity) {
  const k = r[2] / W, over = Math.max(0, H - r[3] / k);
  place(node, r[0], r[1] - over * k / 2, r[2], W, opacity); node.style.clipPath = over > 0 ? `inset(${(over / 2).toFixed(2)}px 0)` : 'none';
}

function renderAt(t) {
  const jobs = [];
  wipeAt(t);
  const film = t < T.end; show(s, film);
  if (film) {
    const quick = between(t, T.quick, T.back), bills = t >= T.bill;
    // which footage, and where it stands
    let url = null, hole = [0, 0, W, H], mo = 1, dk = null, dr = null, dmo = 1;
    if (t < T.open + 0.45) { url = up('hook', t); mo = 1 - clamp01((t - T.open) / 0.45); }
    if (between(t, T.open, T.turn + 0.3)) {
      dk = pic('desk', t - T.open); dmo = clamp01((t - T.open - 0.3) / 0.3);
      const a = prog(t, T.gpu, 0.8, 'io'), b = prog(t, T.into, T.turn - T.into - 0.05, 'io');
      dr = seen(mix(mix(HELD, NVTOP, a), WIN, b));
      if (t >= T.turn - 0.2) { url = up('wall', t - T.turn); mo = clamp01((t - T.turn + 0.2) / 0.3); }
    } else if (quick) { const i = Math.min(3, Math.floor((t - T.quick) / BEAT + 1e-6)); url = up(`q${i + 1}`, t - T.quick - i * BEAT); }
    else if (between(t, T.turn, T.bill + 0.95)) {
      url = up('wall', t - T.turn);                                 // one shot, looked away from once: the chase, the catch, the fall back
      if (bills) { hole = mix(hole, inBill(WALL), prog(t, T.bill, 0.75, 'io')); mo = 1 - clamp01((t - T.bill - 0.72) / 0.22); }
    }
    const run = clamp01((t - T.run) / (T.land - T.run));              // the bill's 30 minutes: the picture, the minutes and the cents run together
    if (bills) { dk = pic('lapse', run * (K.clips.lapse.n - 1) / K.clips.lapse.fps); dr = BILL; }
    const live = bills && t >= T.land;                               // its last seconds, live
    show(white, bills); show(desk.node, !!dk); desk.node.classList.toggle('framed', bills);
    if (dk) { jobs.push(desk.draw(dk)); place(desk.node, dr[0], dr[1], dr[2], 1920, dmo); }
    show(late.node, live); if (live) { jobs.push(late.draw(pic('tail', t - T.land))); place(late.node, BILL[0], BILL[1], BILL[2], 1920, clamp01((t - T.land) / 0.25)); }
    show(main.node, !!url); if (url) { jobs.push(main.draw(url)); through(main.node, hole, mo); }

    // the first words stand from the first frame on, whole
    const gone = 1 - clamp01((t - T.h1 + 0.2) / 0.2);
    hook.forEach((n) => { show(n, t < T.h1); n.style.opacity = gone.toFixed(4); });
    show(shade, t < T.h1 + 0.3); shade.style.opacity = (1 - clamp01((t - T.h1 + 0.2) / 0.5)).toFixed(4);

    // the ask, typed; out of its block the desktop opens
    const asks = between(t, T.ask, T.open + 0.62); show(block, asks);
    askSay.forEach((n) => say(n, t, T.ask, T.open + 0.05));
    if (asks) {
      const c = prog(t, T.ask, 0.4), o = prog(t, T.open, 0.6, 'io'), r = mix(ASK, OPEN, o);
      Object.assign(block.style, { left: `${r[0].toFixed(2)}px`, top: `${(r[1] + (1 - c) * 60).toFixed(2)}px`, width: `${r[2].toFixed(2)}px`, height: `${r[3].toFixed(2)}px`, opacity: (clamp01((t - T.ask) / 0.2) * (1 - clamp01((t - T.open - 0.3) / 0.3))).toFixed(4) });
    }
    const n = Math.round(clamp01((t - T.type) / (T.typed - T.type)) * keys.length), words = between(t, T.ask, T.open + 0.12);
    show(typed, words); show(caret, words);
    if (words) {
      keys.forEach((k, i) => { k.style.visibility = i < n ? 'visible' : 'hidden'; });
      const last = keys[Math.max(0, n - 1)], b = last.getBoundingClientRect(), f = 1 - clamp01((t - T.open) / 0.12);
      caret.style.left = `${((n ? b.right : b.left) + 8).toFixed(1)}px`; caret.style.top = `${(b.top + 10).toFixed(1)}px`;
      typed.style.opacity = f.toFixed(4); caret.style.opacity = (f * clamp01((t - T.ask - 0.2) / 0.2) * (n < keys.length || Math.floor((t - T.typed) / 0.5) % 2 === 1 ? 1 : 0)).toFixed(4);
    }
    // the desktop, its GPU, the chase
    deskSay.forEach((x) => say(x, t, T.desk, T.gpu + 0.1)); gpuSay.forEach((x) => say(x, t, T.gpu2, T.into + 0.05)); sameSay.forEach((x) => say(x, t, T.same, T.same2));
    // the machine, a part for every catch
    spec.forEach((r) => { show(r, between(t, T.quick, T.back + 0.8)); r.style.opacity = (1 - clamp01((t - T.back - 0.6) / 0.2)).toFixed(4); });
    spec.flatMap((r) => [...r.children]).forEach((x, i) => { x.style.visibility = t >= T.quick + i * BEAT - 1e-6 ? 'visible' : 'hidden'; });
    // all of them at once
    say(wallSay[0], t, T.w1, T.bill + 0.05); say(wallSay[1], t, T.w1, T.bill + 0.05); say(wallSay[2], t, T.w2, T.bill + 0.05);
    const dim = t < T.open + 0.45 ? 0.8 * clamp01((t - T.ask + 0.1) / 0.35) : 0.55 * clamp01((t - T.w1 + 0.1) / 0.5) * (1 - clamp01((t - T.bill) / 0.25));
    veil.style.opacity = (dim * (t < T.open + 0.45 ? mo : 1)).toFixed(4);
    // the bill
    [billTag, billFoot, cents, mins].forEach((x) => show(x, bills));
    if (bills) {
      fade(billTag, t, T.bill + 0.8); fade(billFoot, t, T.bill + 0.9); fade(mins, t, T.bill + 0.7); fade(cents, t, T.bill + 0.7);
      const m = Math.round(run * K.minutes); mins.textContent = `${m} minute${m === 1 ? '' : 's'}`; cents.textContent = `${Math.round(m * K.cents / K.minutes)}\u00a2`;
    }
  }
  const e = t >= T.end; show(s7, e);
  if (e) { name7.forEach((n) => rise(n, t, T.end + 0.05)); what7.forEach((n) => rise(n, t, T.what)); fade(price7, t, T.price, { dur: 0.3 }); rise(site7[0], t, T.site); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
