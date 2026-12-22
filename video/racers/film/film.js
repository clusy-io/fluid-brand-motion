// Four AI drivers, four rewards, one race. Everything stated comes from take.js; every picture was drawn by the GPU of a
// sandbox from what the trained (or untrained) drivers really did. kit.js is the machinery shared with other films.

/** A window onto a picture: it moves and changes its shape, and the picture always fills it around (fx, fy). */
function win(parent, cls = '') {
  const node = el(parent, `win ${cls}`), sc = screen(node, '', W, H);
  return {
    node, sc, draw: (url) => sc.draw(url),
    put(x, y, w, h, fx = 0.5, fy = 0.5, zoom = 1) {
      const s = Math.max(w / W, h / H) * zoom, cx = Math.max(0, Math.min(W * s - w, fx * W * s - w / 2)), cy = Math.max(0, Math.min(H * s - h, fy * H * s - h / 2));
      Object.assign(node.style, { transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`, width: `${w.toFixed(2)}px`, height: `${h.toFixed(2)}px` });
      sc.node.style.transform = `translate3d(${(-cx).toFixed(3)}px, ${(-cy).toFixed(3)}px, 0) scale(${s.toFixed(5)})`;
    },
  };
}
const mix4 = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const nth = (t, t0, extra = 0) => 1 + Math.floor((t - t0) * FPS + 1e-6) + extra;
const DRIVER = Object.fromEntries(K.drivers.map((d) => [d.key, d]));

// ---- 1, 2. the first corner: nobody has learnt anything; then the same corner, the same moment, trained -------------
const s1 = el(world, 'scene s1');
const left = win(s1), right = win(s1);
el(s1, 'shade');
const open = el(s1, 'open'), w1 = el(open, 'line', `<span>${K.words.wave}</span>`), w2 = el(open, 'line box', '<span>0 seconds of training</span>');
const hl = el(s1, 'half l', '<span>0 seconds</span>'), hr = el(s1, 'half r', `<span>${K.wave.trained_s} seconds</span>`);
const FULL = [0, 0, W, H], LEFT = [16, 172, 936, 892], RIGHT = [968, 172, 936, 892];
const F0 = K.wave.focus0, F1 = K.wave.focus1;             // where the corner is in each picture

// ---- 3. the desktop: the training and what it has learnt, on one GPU; then into its live window ---------------------
const s3 = el(world, 'scene s3');
const desk = screen(s3, 'deskscr', W, H);
const deskLine = el(s3, 'pline deskline', `<span>${K.words.desk}</span>`);
const R_DESK = [218, 34, 1484], LIVE = K.desk.live;       // the live window's place on the desktop: x, y, width
const R_IN = [-LIVE[0] * W / LIVE[2], -LIVE[1] * W / LIVE[2], W * W / LIVE[2]];

// ---- 4. four rewards, one shot each: the car does what its reward asks for ------------------------------------------
const s4 = el(world, 'scene s4');
const style = win(s4);
el(s4, 'shade');
const names = K.styles.map((s) => {
  const d = DRIVER[s.key], n = el(s4, 'pline stylename', `<span>${d.name}</span>`), r = el(s4, 'pline stylereward', `<span>${d.reward}</span>`);
  Object.assign(n.firstChild.style, { background: d.tag, color: d.ink });
  return [n, r];
});

// ---- 5, 6, 7, 8. the grid, the race, the finish ---------------------------------------------------------------------
const s6 = el(world, 'scene s6');
const race = win(s6);
el(s6, 'shade');
const g1 = el(s6, 'pline g1', `<span>${K.words.years}</span>`), g2 = el(s6, 'pline g2', `<span>${K.words.years2}</span>`);
const s7 = el(world, 'scene s7');
el(s7, 'shade');
const lapTag = tag(s7, 'lap', ['']); lapTag.style.width = 'auto'; lapTag.style.justifyContent = 'flex-start';
const board = el(s7, 'board');
const ROW = 92;
const rows = K.drivers.map((d) => { const n = el(board, 'r', `<b style="background:${d.tag};color:${d.ink}">${d.name}</b><span class="g"></span>`); n.style.left = '74px'; return n; });
[0, 1, 2, 3].forEach((i) => { const p = el(board, 'p', String(i + 1)); p.style.top = `${i * ROW}px`; });
const s8 = el(world, 'scene s8');
el(s8, 's8shade');
const won = el(s8, 'pline won', `<span>${K.words.won}</span>`), by = el(s8, 'pline by', `<span>${K.words.by}</span>`);
{ const d = DRIVER[K.words.winner]; Object.assign(won.firstChild.style, { background: d.tag, color: d.ink }); }
const WON = T.finish + K.race.line - window.SHOT.finish;   // the winner crosses the line, on a beat
const SHOTS = K.race.shots;                               // {name, beat, frames, t0, speed, lap}
/** Where everybody is at a race time: the place of each driver, eased over a swap so that a row slides once and stands. */
function standing(rt) {
  const f = K.race.order, i = Math.max(0, Math.min(f.length - 1, Math.floor(rt * 10)));
  const slot = (d) => { let s = 0; const n = 4; for (let k = 0; k < n; k++) { const u = clamp01(rt * 10 - i), j = Math.max(0, i - k), j1 = Math.max(0, i - k - 1); s += lerp(f[j1].indexOf(d), f[j].indexOf(d), u); } return s / n; };
  return { slots: [0, 1, 2, 3].map(slot), gap: K.race.gaps[i] };
}

// ---- 9. the end -----------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = nameLine(s9, 'n8');
const e1 = el(s9, 'pline forword', '<span>for</span>'), e2 = el(s9, 'pline term box', `<span>${K.words.end}</span>`);
const price = el(s9, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>'), site = el(s9, 'pline site', '<span>fluid.sh</span>');

const out = (x, t, until, d = 0.2) => { x.style.opacity = (1 - clamp01((t - until + d) / d)).toFixed(4); };

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  // 1, 2
  const in1 = t < T.desk; s1.style.display = in1 ? '' : 'none';
  if (in1) {
    const p = prog(t, T.split - 0.08, 0.5, 'io'), n = nth(t, 0);
    left.put(...mix4(FULL, LEFT, p), lerp(0.5, F0[0], p), lerp(0.5, F0[1], p), lerp(1, F0[2], p)); jobs.push(left.draw(frame('wave0', n, K.wave.frames)));
    right.node.style.display = p > 0 ? '' : 'none';
    if (p > 0) { right.put(...mix4([W + 20, 172, 936, 892], RIGHT, p), ...F1); jobs.push(right.draw(frame('wave1', n, K.wave.frames))); }
    s1.querySelector('.shade').style.opacity = (clamp01(t / 0.3) * (1 - p)).toFixed(4);
    rise(w1, t, T.wave + 0.1, 0.4); rise(w2, t, T.wave2, 0.4);
    for (const x of [w1, w2]) out(x, t, T.split);
    rise(hl, t, T.split + 0.3, 0.4); rise(hr, t, T.split + BEAT, 0.4);
  }

  // 3
  const in3 = between(t, T.desk, T.four); s3.style.display = in3 ? '' : 'none';
  if (in3) {
    const p = prog(t, T.zoom, T.full - T.zoom, 'io'), r = R_DESK.map((v, i) => lerp(v, R_IN[i], p));
    place(desk.node, r[0], r[1], r[2], W); jobs.push(desk.draw(frame('desk', nth(t, T.desk, 20), K.desk.frames)));
    rise(deskLine, t, at(DESK + 0.5), 0.4); out(deskLine, t, T.zoom + 0.3);
  }

  // 4
  const in4 = between(t, T.four, T.grid); s4.style.display = in4 ? '' : 'none';
  if (in4) {
    let k = 0; while (k < K.styles.length - 1 && t >= at(K.styles[k + 1].beat) - 1e-6) k++;
    const s = K.styles[k], t0 = at(s.beat);
    style.put(...FULL); jobs.push(style.draw(frame(s.name, nth(t, t0), s.frames)));
    names.forEach(([n, r], i) => { for (const x of [n, r]) x.style.display = i === k ? '' : 'none'; if (i === k) { rise(n, t, t0 + 0.06, 0.35); rise(r, t, t0 + BEAT / 2, 0.35); } });
  }

  // 5 to 8
  const in6 = between(t, T.grid, T.outro); s6.style.display = in6 ? '' : 'none';
  const in7 = between(t, T.race, T.finish); s7.style.display = in7 ? '' : 'none';
  s8.style.display = between(t, WON, T.outro) ? '' : 'none';
  if (in6) {
    let k = 0; while (k < SHOTS.length - 1 && t >= at(SHOTS[k + 1].beat) - 1e-6) k++;
    const sh = SHOTS[k], n = Math.min(sh.frames, nth(t, at(sh.beat)));
    race.put(...FULL); jobs.push(race.draw(frame(sh.name, n, sh.frames)));
    const early = t < T.race; s6.querySelector('.shade').style.display = early ? '' : 'none';
    for (const x of [g1, g2]) x.style.display = early ? '' : 'none';
    rise(g1, t, T.grid + 0.06, 0.4); rise(g2, t, at(GRID + 0.5), 0.4);
    for (const x of [lapTag, board, s7.firstChild]) x.style.display = sh.board ? '' : 'none';
    if (in7) {
      const rt = sh.t0 + (n - 1) / FPS * (sh.speed || 1), s = standing(rt);
      lapTag.firstChild.textContent = `Lap ${Math.min(K.race.laps, sh.lap)} of ${K.race.laps}`;
      rows.forEach((r, i) => { r.style.transform = `translate3d(0, ${(s.slots[i] * ROW).toFixed(2)}px, 0)`; const x = s.gap[i], g = r.querySelector('.g'); g.textContent = `+${x.toFixed(1)} s`; g.style.visibility = x > 0.04 && rt > 4 ? '' : 'hidden'; });
    }
    if (t >= WON) { rise(won, t, WON, 0.35); rise(by, t, WON + K.race.gap, 0.35); s8.firstChild.style.opacity = clamp01((t - WON) / 0.25).toFixed(4); }
  }

  // 9
  const in9 = t >= T.outro; s9.style.display = in9 ? '' : 'none';
  if (in9) {
    rise(name9, t, T.outro + 0.1);
    const late = t >= T.price;
    for (const x of [e1, e2]) x.style.display = late ? 'none' : '';
    if (!late) { rise(e1, t, at(OUTRO + 1), 0.4); rise(e2, t, at(OUTRO + 2), 0.4); }
    fade(price, t, T.price, { dur: 0.35 }); rise(site, t, at(PRICE + 2), 0.4);
  }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
