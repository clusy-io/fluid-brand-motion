// Full GPU desktops for reinforcement learning; a maze chase is the example. The chase, close, under the film's first words, until
// the runner is caught; one ask, typed, out of which the agent's desktop opens; that desktop, its GPU's own monitor, and into its
// window "maze: one game"; the slow catch; four more, each with a part of the machine; the camera falling back to all 8,192 games
// at once; that wall falling into its own window on the same desktop, whose real 30 minutes run by beside what they cost; the name.
// Every picture of the maze and of the desktop is a recording of a sandbox's own screen; the numbers come from take.js.

const between = (t, a, c) => t >= a && t < c;
/** The picture of a piece of footage at a moment of it; the last one holds. */
const pic = (name, sec) => `${A}/${name}/${pad4(Math.max(1, Math.min(K.clips[name].n, 1 + Math.floor(sec * K.clips[name].fps + 1e-6))))}.jpg`;
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));

// ---- the name: the lockup, and SANDBOXES in the wordmark's own cells (as in the earlier films) ----------------------------
const GLYPH = {
  S: ['███████', '██     ', '███████', '     ██', '███████'], A: [' █████ ', '██   ██', '███████', '██   ██', '██   ██'],
  N: ['███    ██', '████   ██', '██ ██  ██', '██  ██ ██', '██   ████'], D: ['██████ ', '██   ██', '██   ██', '██   ██', '██████ '],
  B: ['██████ ', '██   ██', '██████ ', '██   ██', '██████ '], O: [' ██████ ', '██    ██', '██    ██', '██    ██', ' ██████ '],
  X: ['██   ██', ' ██ ██ ', '  ███  ', ' ██ ██ ', '██   ██'], E: ['███████', '██     ', '█████  ', '██     ', '███████'],
};
function cellWord(word) {
  const CW = 6, CH = 10.5, DX = 3, DY = 3.36;
  const rows = [0, 1, 2, 3, 4].map((r) => [...word].map((ch) => GLYPH[ch][r]).join(' '));
  const runs = (ox, oy, o) => rows.map((row, y) => {
    let out = '', x = 0; const cs = [...row];
    while (x < cs.length) {
      if (cs[x] === ' ') { x++; continue; }
      const a = x; while (x < cs.length && cs[x] !== ' ') x++;
      out += `<rect x="${ox + a * CW}" y="${oy + y * CH}" width="${(x - a) * CW}" height="${CH}"${o === 1 ? '' : ` opacity="${o}"`}/>`;
    }
    return out;
  }).join('');
  const w = [...rows[0]].length * CW + DX, h = 5 * CH + DY;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" fill="#ffffff">${runs(DX, DY, 0.32)}${runs(0, 0, 1)}</svg>`;
}
const SANDBOXES = `data:image/svg+xml,${encodeURIComponent(cellWord('SANDBOXES'))}`;
const nameLine = (parent, cls) => el(parent, `nameline ${cls}`, `<span><img src="/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg" alt=""><img src="${SANDBOXES}" alt=""></span>`);

// ---- the pictures: one screen for all the footage, so nothing jumps between two of them -----------------------------------
const s = el(world, 'scene');
const white = el(s, 'sheet');                                       // the bill's white sheet
const desk = screen(s, 'full desk', 1920, 1080);
const main = screen(s, 'full', 1920, 1080);
const veil = el(s, 'veil2'), shade = el(s, 'shade');
const hook = [el(s, 'pline hook l0 box', '<span>The fastest GPU desktops</span>'), el(s, 'pline hook l1', '<span>for reinforcement learning.</span>')];
const askSay = el(s, 'pline askline', '<span>One ask to an agent.</span>');
const block = el(s, 'block');
const PROMPT = ['Make a maze game where', 'the ghosts learn to hunt.'];
const typed = el(s, 'prompt', PROMPT.map((l) => `<div>${[...l].map((c) => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join('')}</div>`).join(''));
const keys = [...typed.querySelectorAll('i')], caret = el(s, 'caret');
const deskSay = el(s, 'pline deskline', '<span>Its own GPU desktop.</span>');
const gpuSay = el(s, 'pline gpuline box', '<span>Its own NVIDIA GPU.</span>');
const sameSay = el(s, 'pline sameline box', '<span>Trains and draws on the same GPU.</span>');
const spec = el(s, 'row spec', K.spec.map((x) => `<span class="tag">${x}</span>`).join(''));
const wallSay = poster(s, [[`${thousands(K.at_once)} games at once`], ['on one GPU', 'box']], { cap: 200, lead: 1.2, width: 1560 });

// ---- the bill --------------------------------------------------------------------------------------------------------
const billTag = tag(s, 'billtag', ['A full GPU desktop']);
const billFoot = el(s, 'billfoot', `${K.spec.slice(0, 3).join(', ')}. $1 an hour.`);
const cents = el(s, 'cents'), mins = el(s, 'minutes');

// ---- the name ----------------------------------------------------------------------------------------------------------
const s7 = el(world, 'scene');
const name7 = nameLine(s7, 'n8');
const what7 = el(s7, 'pline whatfor', '<span>GPU desktops for your agents.</span>');
const price7 = el(s7, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>');
const site7 = el(s7, 'pline site7', '<span>fluid.sh</span>');

// ---- the camera over the desktop: which part of it (x, y, width, in its own pixels) fills the frame ---------------------------
const WIN = [14, 40, 1150], WALL = [1192, 40, 710];                   // its windows "maze: one game" and "maze: 8,192 games"
const HELD = [-169.4, -42.35, 2258.8];                                 // the whole desktop, a free strip under it
const NVTOP = [1187, 494, 720];
const seen = (v) => { const S = 1920 / v[2]; return [-v[0] * S, -v[1] * S, 1920 * S]; };
const BILL = [84, 264, 1010];                                           // where it stands on the white sheet
const inBill = (w) => { const S = BILL[2] / 1920; return [BILL[0] + w[0] * S, BILL[1] + w[1] * S, w[2] * S]; };
const FULL = [0, 0, 1920];
const ASK = [250, 430, 1420, 330], OPEN = [144, 36, 1632, 918];

const show = (n, on) => { n.style.display = on ? '' : 'none'; };
/** A line comes in as the films' lines do, up out of its own lower edge; it leaves by a fade. */
function say(n, t, a, until, dur = 0.4) { rise(n, t, a, dur); n.style.opacity = (1 - clamp01((t - until + 0.2) / 0.2)).toFixed(4); show(n, between(t, a, until)); }

function renderAt(t) {
  const jobs = [];
  wipeAt(t);
  const film = t < T.end; show(s, film);
  if (film) {
    const quick = between(t, T.quick, T.back), bills = t >= T.bill;
    // which footage, and where it stands
    let url = null, rect = FULL, mo = 1, dk = null, dr = FULL, dmo = 1;
    if (t < T.open + 0.45) { url = pic('hook', t); mo = 1 - clamp01((t - T.open) / 0.45); }
    if (between(t, T.open, T.turn + 0.3)) {
      dk = pic('desk', t - T.open); dmo = clamp01((t - T.open - 0.3) / 0.3);
      const a = prog(t, T.gpu, 0.8, 'io'), b = prog(t, T.into, T.turn - T.into - 0.05, 'io');
      dr = seen(mix(mix(HELD, NVTOP, a), WIN, b));
      if (t >= T.turn - 0.2) { url = pic('wall', t - T.turn); mo = clamp01((t - T.turn + 0.2) / 0.3); }
    } else if (quick) { const i = Math.min(3, Math.floor((t - T.quick) / BEAT + 1e-6)); url = pic(`q${i + 1}`, t - T.quick - i * BEAT); }
    else if (between(t, T.turn, T.bill + 0.95)) {
      url = pic('wall', t - T.turn);                                // one shot, looked away from once: the chase, the catch, the fall back
      if (bills) { rect = mix(FULL, inBill(WALL), prog(t, T.bill, 0.75, 'io')); mo = 1 - clamp01((t - T.bill - 0.72) / 0.22); }
    }
    const run = clamp01((t - T.run) / (T.land - T.run));              // the bill's 30 minutes: the picture, the minutes and the cents run together
    if (bills) { dk = pic('lapse', run * (K.clips.lapse.n - 1) / K.clips.lapse.fps); dr = BILL; }
    if (bills && t >= T.land) { url = pic('tail', t - T.land); rect = BILL; mo = clamp01((t - T.land) / 0.25); }   // its last seconds, live
    show(white, bills); show(desk.node, !!dk); main.node.classList.toggle('framed', bills && t >= T.land); desk.node.classList.toggle('framed', bills);
    if (dk) { jobs.push(desk.draw(dk)); place(desk.node, dr[0], dr[1], dr[2], 1920, dmo); }
    show(main.node, !!url); if (url) { jobs.push(main.draw(url)); place(main.node, rect[0], rect[1], rect[2], 1920, mo); }

    // the first words stand from the first frame on, whole
    const gone = 1 - clamp01((t - T.h1 + 0.2) / 0.2);
    hook.forEach((n) => { show(n, t < T.h1); n.style.opacity = gone.toFixed(4); });
    show(shade, t < T.h1 + 0.3); shade.style.opacity = (1 - clamp01((t - T.h1 + 0.2) / 0.5)).toFixed(4);

    // the ask, typed; out of its block the desktop opens
    const asks = between(t, T.ask, T.open + 0.62); show(block, asks);
    say(askSay, t, T.ask, T.open + 0.05);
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
    say(deskSay, t, T.desk, T.gpu + 0.1); say(gpuSay, t, T.gpu2, T.into + 0.05); say(sameSay, t, T.same, T.same2);
    // the machine, a part for every catch
    show(spec, between(t, T.quick, T.back + 0.8)); spec.style.opacity = (1 - clamp01((t - T.back - 0.6) / 0.2)).toFixed(4);
    [...spec.children].forEach((x, i) => { x.style.visibility = t >= T.quick + i * BEAT - 1e-6 ? 'visible' : 'hidden'; });
    // all of them at once
    say(wallSay[0], t, T.w1, T.bill + 0.05); say(wallSay[1], t, T.w2, T.bill + 0.05);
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
  if (e) { rise(name7, t, T.end + 0.05); rise(what7, t, T.what); fade(price7, t, T.price, { dur: 0.3 }); rise(site7, t, T.site); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
