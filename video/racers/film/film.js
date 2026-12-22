// A full GPU desktop, $1 an hour: one ask, the desktop at work, the race it drew, the price beside another's. Everything
// stated comes from take.js; every 3D picture was drawn by the T4 of a sandbox from what the trained drivers really did.
// kit.js is the machinery shared with other films.

/** A picture that fills the frame. */
const full = (parent) => screen(parent, '', W, H);
const nth = (t, t0) => 1 + Math.floor((t - t0) * FPS + 1e-6);
const line = (parent, cls, text) => el(parent, `pline ${cls}`, `<span>${UPRIGHT ? text.replace(/ ?\| ?/g, '<br>') : text.replace(/ ?\| ?/g, ' ')}</span>`);   // a | in take.js: the tall film breaks the line there
const show = (x, on) => { x.style.display = on ? '' : 'none'; return on; };
/** A line that goes up and out of its own box, as another one rises into its place. */
const leave = (node, t, t0) => { const p = prog(t, t0, 0.2, 'io'); node.firstChild.style.transform = `translate3d(0, ${(-p * 104).toFixed(3)}%, 0)`; node.style.visibility = p < 1 ? 'visible' : 'hidden'; };
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));

// ---- 1. the hook: its words are whole in the first frame -------------------------------------------------------------
const s1 = el(world, 'scene s1');
const hook = full(s1); el(s1, 'shade');
const h1 = line(s1, 'h1', K.words.hook[0]), h2 = line(s1, 'h2 box', K.words.hook[1]);
const h3 = line(s1, 'h1', K.words.hook2[0]), h4 = line(s1, 'h2 box small', K.words.hook2[1]);

// ---- 2, 3. the ask, the desktop it opens into, and into the desktop's live window ------------------------------------
const s2 = el(world, 'scene s2');
const ask = line(s2, 'head', K.words.ask);
const block = el(s2, 'block', `<span>${UPRIGHT ? K.words.prompt.replace(' | ', '\n') : K.words.prompt.replace(' | ', ' ')}</span>`);
const desk = UPRIGHT ? pane(s2) : screen(s2, 'deskscr', W, H);
const deskShade = el(s2, 'shade');
const own = line(s2, 'head own', K.words.own), trains = line(s2, 'head long', K.words.trains);
const R_ASK = UPRIGHT ? [65, 760, 950, 350] : [130, 430, 1660, 300], R_DESK = UPRIGHT ? [0, 632, 1080, 607.5] : [272, 286, 1376, 774], LIVE = K.desk.live;
const R_IN = [-LIVE[0] * W / LIVE[2], -LIVE[1] * W / LIVE[2], W * W / LIVE[2]];

/** The tall film's desktop: whole across the width, then into the live window and the GPU's meter under it, down to the frame's
 *  lower edge. z: how far in (0 to 1); r: the box it is seen through, which begins as the ask's white block. */
function pane(parent) {
  const node = el(parent, 'pane', `<canvas width="${W}" height="${H - 632}"></canvas>`), c = node.firstChild, ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high';
  const FAR = 1080 / 1920, NEAR = (H - 632) / 1080, X = 812;
  return { node, draw(url, z, r, o) {
    const k = Math.exp(lerp(Math.log(FAR), Math.log(NEAR), z)), see = W / k, x = X * (1920 - see) / (1920 - W / NEAR), h = 1080 * k;
    Object.assign(node.style, { left: `${r[0].toFixed(2)}px`, top: `${r[1].toFixed(2)}px`, width: `${r[2].toFixed(2)}px`, height: `${(o < 1 ? r[3] : h).toFixed(2)}px` });
    Object.assign(c.style, { left: `${(-r[0]).toFixed(2)}px`, top: `${(632 - r[1]).toFixed(2)}px` });
    return bitmap(url).then((b) => ctx.drawImage(b, x, 0, see, 1080, 0, 0, W, h));
  } };
}

// ---- 4. the mass of cars -----------------------------------------------------------------------------------------------
const s4 = el(world, 'scene s4');
const mass = full(s4); el(s4, 'shade');
const m1 = line(s4, 'h1 m1', K.words.mass[0]), m2 = line(s4, 'h2 box m2', K.words.mass[1]);

// ---- 5. what the machine is: a word on each shot -----------------------------------------------------------------------
const s5 = el(world, 'scene s5');
const drive = full(s5); el(s5, 'shade');
const spec = K.specs.map((s) => line(s5, s.word.length > 10 ? 'spec long' : 'spec', s.word));

// ---- 6. the race: the grid, the start, the pass for the lead, the line --------------------------------------------------
const s6 = el(world, 'scene s6');
const race = full(s6); const raceShade = el(s6, 'shade');
const g1 = line(s6, 'g1', K.words.grid[0]), g2 = line(s6, 'g2', K.words.grid[1]);
const built = line(s6, 'built', K.words.built);
const BUILT = T.finish + K.line + 0.12;                    // the winner first, the words after it

// ---- 7. the price: two bars from zero, to scale -------------------------------------------------------------------------
const TALL = UPRIGHT ? 504 : 600;                                          // the taller bar, in pixels: K.price.modal
const s7 = el(world, 'scene s7', `<div class="paper"></div><div class="cap">The same machine, per hour</div>
<div class="bar a"><i></i><b data-k="la"></b></div><div class="bar b"><i></i><b data-k="lb"></b></div>
<div class="who a">Modal</div><div class="who b">Fluid Sandboxes</div>
<div class="times"><div class="pline big"><span>${K.price.less}</span></div><div class="pline word"><span>less</span></div></div>
<div class="note">1 GPU, 8 vCPU, 16 GB reserved.<br>Modal sandbox list price, 22 Dec 2026.</div>`);
const bars = { a: s7.querySelector('.bar.a i'), b: s7.querySelector('.bar.b i') };
const lessLines = [...s7.querySelectorAll('.times .pline')], note = s7.querySelector('.note');

// ---- 8. the end -----------------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = nameLine(s9, 'n8');
const e1 = line(s9, 'end1', K.words.end[0]), e2 = line(s9, 'end2 box', K.words.end[1]);
const price = el(s9, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>'), site = line(s9, 'site', 'fluid.sh');

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  if (show(s1, t < T.ask)) {
    jobs.push(hook.draw(frame(K.hook.name, nth(t, 0), K.hook.frames)));
    leave(h1, t, T.train - 0.16); leave(h2, t, T.train - 0.12); rise(h3, t, T.train, 0.4); rise(h4, t, T.train + 0.04, 0.4);
  }

  if (show(s2, between(t, T.ask, T.mass))) {
    const o = prog(t, T.open, 0.62, 'io'), land = prog(t, T.ask + 0.3, 0.5), OUT = T.open + 0.22;
    if (show(ask, t < T.open + 0.12)) { rise(ask, t, T.ask + 0.14, 0.4); ask.style.opacity = (1 - clamp01((t - T.open) / 0.12)).toFixed(4); }
    if (show(block, t < T.open + 0.64)) {                  // the block lands, and later opens to the desktop's own place
      const r = mix(R_ASK, R_DESK, o);
      Object.assign(block.style, { transform: `translate3d(${r[0].toFixed(2)}px, ${(r[1] + (1 - land) * (UPRIGHT ? H - R_ASK[1] : 700)).toFixed(2)}px, 0)`, width: `${r[2].toFixed(2)}px`, height: `${r[3].toFixed(2)}px` });
      block.firstChild.style.opacity = (1 - clamp01((t - T.open) / 0.16)).toFixed(4);
    }
    const z = prog(t, T.zoom, T.full - T.zoom, 'io');
    if (UPRIGHT) {
      if (show(desk.node, t >= OUT)) { desk.node.style.opacity = clamp01((t - OUT) / 0.28).toFixed(4); jobs.push(desk.draw(frame(K.desk.name, nth(t, T.open), K.desk.frames), z, mix(R_ASK, R_DESK, o), o)); }
    } else if (show(desk.node, t >= OUT)) {
      const d = mix(R_DESK, R_IN, z), a = clamp01((t - OUT) / 0.28);
      const fit = mix(R_ASK, R_DESK, o);                   // while the block still grows, the picture stays inside it
      if (o < 1) place(desk.node, fit[0], fit[1], fit[2], W, a); else place(desk.node, d[0], d[1], d[2], W, a);
      desk.node.style.clipPath = o < 1 ? `inset(0 0 ${Math.max(0, 1080 - fit[3] * W / fit[2]).toFixed(1)}px 0)` : '';
      jobs.push(desk.draw(frame(K.desk.name, nth(t, T.open), K.desk.frames)));
    }
    deskShade.style.opacity = UPRIGHT ? 0 : z.toFixed(4);
    if (show(own, t >= T.open && t < T.trains)) rise(own, t, T.open + 0.3, 0.4);
    if (show(trains, t >= T.trains)) rise(trains, t, T.trains, 0.4);
  }

  if (show(s4, between(t, T.mass, T.specs))) {
    jobs.push(mass.draw(frame(K.mass.name, nth(t, T.mass), K.mass.frames)));
    rise(m1, t, T.mass, 0.4); rise(m2, t, at(MASS + 2), 0.4);
  }

  if (show(s5, between(t, T.specs, T.grid))) {
    const k = Math.min(K.specs.length - 1, Math.floor((t - T.specs) / (2 * BEAT) + 1e-6)), s = K.specs[k], t0 = at(SPECS + 2 * k);
    jobs.push(drive.draw(frame(s.name, nth(t, t0), s.frames)));
    spec.forEach((n, i) => { if (show(n, i === k)) rise(n, t, t0 - 0.02, 0.28); });
  }

  if (show(s6, between(t, T.grid, T.graph))) {
    let k = 0; while (k < K.race.length - 1 && t >= at(K.race[k + 1].beat) - 1e-6) k++;
    const s = K.race[k]; jobs.push(race.draw(frame(s.name, nth(t, at(s.beat)), s.frames)));
    if (show(g1, t < T.race)) rise(g1, t, T.grid, 0.4);
    if (show(g2, t < T.race)) rise(g2, t, at(GRID + 1), 0.4);
    if (show(built, t >= BUILT)) rise(built, t, BUILT, 0.4);
    raceShade.style.opacity = (t < T.race ? 1 : clamp01((t - BUILT) / 0.25)).toFixed(4);
  }

  if (show(s7, between(t, T.graph, T.outro))) {
    // both bars climb at one speed from zero, a dollar the same height in both; the shorter one stops at its price
    const now = K.price.modal * EASE.smooth(clamp01((t - T.grow) / (T.grown - T.grow)));
    [['a', K.price.modal, 'la'], ['b', K.price.fluid, 'lb']].forEach(([k, top, label]) => {
      const v = Math.min(now, top), h = TALL * v / K.price.modal, l = find(s7, label);
      bars[k].style.height = `${h.toFixed(2)}px`; l.style.bottom = `${(h + 18).toFixed(2)}px`; l.textContent = `$${v.toFixed(2)}`; l.style.opacity = clamp01((t - T.grow) / 0.2).toFixed(4);
    });
    rise(lessLines[0], t, T.less, 0.4); rise(lessLines[1], t, T.less2, 0.4); fade(note, t, T.grow, { dur: 0.3 });
  }

  if (show(s9, t >= T.outro)) {
    rise(name9, t, T.outro + 0.1);
    const late = t >= T.price;
    if (show(e1, !late)) rise(e1, t, at(OUTRO + 1), 0.4);
    if (show(e2, !late)) rise(e2, t, at(OUTRO + 2), 0.4);
    fade(price, t, T.price, { dur: 0.35 }); rise(site, t, at(PRICE + 1), 0.4);
  }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
