// The robot film: a crowd, the desktop that trains it, the field at minute 0 and at minute 64, the fork, the graph, the name.
// Everything stated comes from take.js; every 3D picture was drawn by the T4 of a sandbox from what the policies really did.
// One film in two shapes: 1920x1080, and ?shape=tall 1080x1920, laid out again.

const full = (parent) => screen(parent, 'whole', W, H);
const nth = (t, t0) => 1 + Math.floor((t - t0) * FPS + 1e-6);
const show = (x, on) => { x.style.display = on ? '' : 'none'; return on; };
/** A line that goes up and out of its own box, as another one rises into its place. */
const leave = (node, t, t0) => { const p = prog(t, t0, 0.2, 'io'); node.firstChild.style.transform = `translate3d(0, ${(-p * 104).toFixed(3)}%, 0)`; node.style.visibility = p < 1 ? 'visible' : 'hidden'; };
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const wt = (w, t) => (TALL ? t : w);
/** Two very large lines: the first plain, the second in a white box. */
const pair = (parent, [a, b], o1 = {}, o2 = {}) => [line(parent, '', a, { cap: wt(206, 190), top: wt(40, 268), ...o1 }), line(parent, 'box', b, { cap: wt(180, 170), top: wt(290, 480), ...o2 })];

// ---- 1. the crowd, and one robot from the side: the words are whole in the first frame ------------------------------------
const s1 = el(world, 'scene s1');
const crowd = full(s1); el(s1, 'shade');
const [h1, h2] = TALL ? [line(s1, '', 'The fastest', { cap: 190, top: 268 }), line(s1, '', 'GPU VMs', { cap: 190, top: 268 + 200 })] : pair(s1, K.words.hook, { width: 1720, cap: 196 }, { width: 1560, top: 276 });
const h2b = TALL ? line(s1, 'box', 'for reinforcement<br>learning.', { cap: 118, top: 700, lead: 1.1 }) : null;
const [h3, h4] = pair(s1, K.words.hook2, { cap: wt(172, 180) }, { cap: wt(152, 160), top: wt(238, 480) });

// ---- 2. the desktop, and into its live window -------------------------------------------------------------------------------
const s2 = el(world, 'scene s2');
const desk = screen(s2, 'deskscr', 1920, 1080), deskShade = el(s2, 'shade');
const own = TALL ? [line(s2, '', 'A full', { cap: 190, top: 268 }), line(s2, 'box', 'GPU desktop.', { cap: 160, top: 480 })] : [line(s2, '', K.words.own, { cap: 176, top: 52 })];
const trains = TALL ? K.words.trains2.map((x, i) => line(s2, i ? 'box' : '', x, { cap: 126, top: 290 + i * 172 })) : [line(s2, '', K.words.trains, { width: 1640, cap: 130, top: 84 })];
const LIVE = K.desk.live, R_DESK = wt([256, 270, 1408, 792], [0, 760, 1080, 607.5]);
const IN = wt(W / LIVE[2], (H * 0.62) / LIVE[3]);         // how much the desktop is enlarged when its live window fills the frame (tall: its height does, as far as it stays sharp)
const R_IN = [W / 2 - (LIVE[0] + LIVE[2] / 2) * IN, wt(0, H * 0.02) + H / 2 - (LIVE[1] + LIVE[3] / 2) * IN, 1920 * IN, 1080 * IN];

// ---- 3. the field: it falls, and on the beat it walks ---------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const field = full(s3); el(s3, 'shade');
const [f1, f2] = pair(s3, K.words.field, { cap: wt(190, 180) }, { cap: wt(170, 170), top: wt(262, 470) });
const minute = K.words.minute.map((x) => el(s3, 'minute', x));

// ---- 4. what the machine is: a word on each shot -----------------------------------------------------------------------------------
const s4 = el(world, 'scene s4');
const spec = full(s4); el(s4, 'shade');
const specs = K.specs.map(([word]) => line(s4, 'spec box', word, { cap: wt(224, 200), top: wt(56, 300), width: wt(1640, 920) }));

// ---- 5. the fork: one running desktop becomes nine, each with its own robot ----------------------------------------------------------
const s5 = el(world, 'scene s5');
const forkLines = TALL ? pair(s5, K.words.fork2, { cap: 190 }, { cap: 150, top: 480 }) : [line(s5, '', K.words.fork, { cap: 164, top: 50 })];
const CW = 640, CH = wt(360, 1138);                       // a tile's own picture (tall: as high as the frame's third)
const tiles = K.nine.map(([name, k], i) => {
  const s = screen(s5, 'tile', CW, 360), label = el(s5, 'label', name); s.k = k; s.i = i; s.label = label; return s;
});
const one = screen(s5, 'deskscr', 1920, 1080);
const R_ONE = wt([352, 286, 1216, 684], [0, 760, 1080, 607.5]);
const GAP = wt(16, 14), GW = wt(446, 350), GH = GW * 9 / 16, GX = (W - 3 * GW - 2 * GAP) / 2, GY = wt(262, 800);
const small = (i) => [GX + (i % 3) * (GW + GAP), GY + Math.floor(i / 3) * (GH + GAP), GW, GH];
const LINE = 6, BW = (W - 2 * LINE) / 3, BH = (H - 2 * LINE) / 3;
const large = (i) => [(i % 3) * (BW + LINE), Math.floor(i / 3) * (BH + LINE), BW, BH];
/** One tile: the desktop, or (z 1) only its live window. The robot in the window is that copy's own, from its own policy. */
function drawTile(s, t, z, own) {
  const n = K.desk.fork + nth(t, T.fork), c = s.canvas, g = c.getContext('2d');
  return Promise.all([bitmap(frame('desk', n, K.frames.desk)), bitmap(frame(`wide/nine${s.k}`, nth(t, T.split), K.frames.nine))]).then(([d, r]) => {
    const w = c.width, h = c.height, aspect = w / h;
    // the part of the desktop that is seen, in the desktop's own pixels
    const whole = [0, 0, 1920, 1080], inH = LIVE[3], inW = Math.min(LIVE[2], inH * aspect), live = [LIVE[0] + (LIVE[2] - inW) / 2, LIVE[1] + (LIVE[3] - inH) / 2, inW, inH], v = mix(whole, live, z);
    const kx = w / v[2], ky = h / v[3];
    g.imageSmoothingQuality = 'high'; g.drawImage(d, v[0], v[1], v[2], v[3], 0, 0, w, h);
    if (own > 0) { g.globalAlpha = own; g.drawImage(r, (LIVE[0] - v[0]) * kx, (LIVE[1] - v[1]) * ky, LIVE[2] * kx, LIVE[3] * ky); g.globalAlpha = 1; }
  });
}
function box(node, r, o = 1) { Object.assign(node.style, { transform: `translate3d(${r[0].toFixed(2)}px, ${r[1].toFixed(2)}px, 0)`, width: `${r[2].toFixed(2)}px`, height: `${r[3].toFixed(2)}px`, opacity: o.toFixed(4) }); }

// ---- 6. the nine side by side ---------------------------------------------------------------------------------------------------------
const s6 = el(world, 'scene s6');
const nine = full(s6); el(s6, 'shade');
const [n1, n2] = pair(s6, K.words.nine, { cap: wt(184, 160) }, { cap: wt(164, 160), top: wt(256, 460) });

// ---- 7. the time: two bars from zero, to scale ------------------------------------------------------------------------------------------
const BAR = wt(620, 760);                                  // the taller bar, in pixels: K.time.one
const s7 = el(world, 'scene s7', `<div class="paper"></div><div class="cap">Nine training runs</div>
<div class="bar a"><i></i><b></b></div><div class="bar b"><i></i><b></b></div>
<div class="who a">Your computer</div><div class="who b">Fluid Sandboxes</div>
<div class="times"><div class="pline big"><span>${K.time.times}</span></div><div class="pline word"><span>faster</span></div></div>
<div class="note">One T4 in turn, calculated,<br>against nine T4s.</div>`);
const bars = [...s7.querySelectorAll('.bar')], timesLines = [...s7.querySelectorAll('.times .pline')], note = s7.querySelector('.note');
const hm = (s) => { const m = Math.round(s / 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };

// ---- 8. the end -----------------------------------------------------------------------------------------------------------------------------
const s8 = el(world, 'scene s8');
const name8 = TALL ? el(s8, 'nameline stack', `<span><img src="${LOCKUP}" alt=""></span><span><img src="${SANDBOXES}" alt=""></span>`) : nameLine(s8, 'n8');
const e1 = TALL ? pair(s8, K.words.end2, { cap: 150, top: 760 }, { cap: 150, top: 940 }) : [line(s8, 'box', K.words.end, { cap: 150, top: 500, width: 1640 })];
const price = el(s8, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>'), site = line(s8, 'site', 'fluid.sh', { cap: wt(96, 110), top: wt(880, 1130) });

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  if (show(s1, t < T.desk)) {
    jobs.push(t < T.side ? crowd.draw(shot('hook', nth(t, 0))) : crowd.draw(shot('side', nth(t, T.side))));
    const early = t < T.side; [h1, h2, h2b].forEach((n) => n && show(n, early));
    if (show(h3, !early)) rise(h3, t, T.side, 0.34); if (show(h4, !early)) rise(h4, t, T.side + 0.05, 0.34);
  }

  if (show(s2, between(t, T.desk - 0.02, T.fall))) {
    const land = prog(t, T.desk + 0.06, 0.55), z = prog(t, T.zoom, T.full - T.zoom, 'io'), d = mix(R_DESK, R_IN, z);
    place(desk.node, d[0], d[1] + (1 - land) * H * 0.75, d[2], 1920);
    jobs.push(desk.draw(frame('desk', K.desk.from + nth(t, T.desk), K.frames.desk)));
    deskShade.style.opacity = z.toFixed(4);
    own.forEach((n, i) => { if (show(n, t < T.trains)) rise(n, t, T.desk + 0.2 + i * 0.08, 0.4); });
    trains.forEach((n, i) => { if (show(n, t >= T.trains)) rise(n, t, T.trains + i * 0.08, 0.4); });
  }

  if (show(s3, between(t, T.fall, T.specs))) {
    const walks = t >= T.walk;
    jobs.push(field.draw(walks ? shot('walk', nth(t, T.walk)) : shot('fall', nth(t, T.fall))));
    rise(f1, t, T.fall + 0.05, 0.4); rise(f2, t, T.one, 0.4);
    if (show(minute[0], !walks)) fade(minute[0], t, T.fall + 0.05, { dur: 0.12 }); show(minute[1], walks);
  }

  if (show(s4, between(t, T.specs, T.fork))) {
    const k = Math.min(3, Math.floor((t - T.specs) / (2 * BEAT) + 1e-6)), t0 = at(SPECS + 2 * k);
    jobs.push(spec.draw(shot(K.specs[k][1], nth(t, t0))));
    specs.forEach((n, i) => { if (show(n, i === k)) rise(n, t, t0 - 0.02, 0.28); });
  }

  if (show(s5, between(t, T.fork - 0.02, T.nine))) {
    const land = prog(t, T.fork + 0.06, 0.55), p = prog(t, T.split, 0.62, 'io'), g = prog(t, T.big, 0.7, 'io'), split = t >= T.split;
    forkLines.forEach((n, i) => { if (show(n, t < T.big + 0.3)) { if (t < T.big - 0.05) rise(n, t, T.fork + 0.2 + i * 0.08, 0.4); else leave(n, t, T.big - 0.05); } });
    // the source stays on top and becomes the middle one; its copies come out from behind it
    const own_ = clamp01((t - T.split - 0.55) / 0.3);
    if (show(one.node, p < 1)) { const r = mix(R_ONE, small(4), p); place(one.node, r[0], r[1] + (1 - land) * H * 0.75, r[2], 1920); jobs.push(one.draw(frame('desk', K.desk.fork + nth(t, T.fork), K.frames.desk))); }
    for (const s of tiles) {
      const on = split && (s.i !== 4 || p >= 1);
      if (show(s.node, on)) {
        const r = g > 0 ? mix(small(s.i), large(s.i), g) : mix(R_ONE, small(s.i), p);
        const hh = Math.round(CW * r[3] / r[2]); if (s.canvas.height !== hh) s.canvas.height = hh;
        box(s.node, r); jobs.push(drawTile(s, t, g, own_));
      }
      if (show(s.label, on && g > 0.98)) { const r = large(s.i); s.label.style.transform = `translate3d(${(r[0] + wt(18, 14)).toFixed(1)}px, ${(r[1] + r[3] - wt(66, 70)).toFixed(1)}px, 0)`; fade(s.label, t, T.big + 0.7, { dur: 0.12 }); }
    }
  }

  if (show(s6, between(t, T.nine, T.graph))) {
    jobs.push(nine.draw(shot('lanes', nth(t, T.nine)))); rise(n1, t, T.nine + 0.02, 0.36); rise(n2, t, T.nine2, 0.36);
  }

  if (show(s7, between(t, T.graph, T.outro))) {
    // both bars climb at one speed from zero, a second the same height in both; the shorter one stops at its time
    const now = K.time.one * EASE.smooth(clamp01((t - T.grow) / (T.grown - T.grow)));
    [K.time.one, K.time.nine].forEach((top, i) => {
      const v = Math.min(now, top), h = BAR * v / K.time.one, [bar, l] = bars[i].children;
      bar.style.height = `${h.toFixed(2)}px`; l.style.bottom = `${(h + 16).toFixed(2)}px`; l.textContent = hm(v); l.style.opacity = clamp01((t - T.grow) / 0.2).toFixed(4);
    });
    rise(timesLines[0], t, T.times, 0.4); rise(timesLines[1], t, T.times2, 0.4); fade(note, t, T.grow, { dur: 0.3 });
  }

  if (show(s8, t >= T.outro)) {
    const late = t >= T.price;
    [...name8.children].forEach((c, i) => { c.style.transform = `translate3d(0, ${((1 - prog(t, T.outro + 0.1 + i * 0.06, 0.5)) * 104).toFixed(3)}%, 0)`; });
    e1.forEach((n, i) => { if (show(n, !late)) rise(n, t, at(OUTRO + 1) + i * 0.08, 0.4); });
    fade(price, t, T.price, { dur: 0.3 }); rise(site, t, at(PRICE + 1), 0.4);
  }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
