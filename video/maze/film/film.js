// A maze chase in which both sides learn. The chase, close; the desktop it happens on; the runner before and after its first
// minute; the chasers closing in on it at half its speed; four more catches, a beat each; then the first maze again and, in
// the same shot, the camera falling back from it to the whole training as a wall of games, a column for every moment of it, and
// the line those games draw; what it took, over live games; the name. Every picture of the maze and the desktop is a recording
// of the sandbox's own screen; every number comes from take.js, made from the run's records.

const find = (root, k) => root.querySelector(`[data-k="${k}"]`);
const between = (t, a, c) => t >= a && t < c;
/** The picture of a piece of footage at a moment of it; the last one holds. */
const pic = (name, sec) => `${A}/${name}/${pad4(Math.max(1, Math.min(K.clips[name].n, 1 + Math.floor(sec * K.clips[name].fps + 1e-6))))}.jpg`;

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
/** Words over a picture: white boxes, one a line, as the films set their one strong phrase. */
const boxed = (parent, cls, lines) => lines.map((x, i) => { const n = el(parent, `say ${cls} l${i}`, `<span>${x}</span>`); return n; });

// ---- the pictures: one screen for all the footage, so nothing jumps between two of them -----------------------------------
const s = el(world, 'scene');
const desk = screen(s, 'full', 1920, 1080);
const main = screen(s, 'full', 1920, 1080);
const veil = el(s, 'veil2');
const hookSay = boxed(s, 'hook', ['Nobody told them', 'to surround it.']);
const deskTags = tag(s, 'desktags', ['A Fluid GPU desktop', '8,192 games at once']);
const again = ['Again.', 'And again.'].map((x) => tag(s, 'again', [x]));
const p0 = el(s, 'mins a', '<b>Minute 0</b>'), p1 = el(s, 'mins b', '<b>Minute 1</b>');
const f0 = el(s, 'lit a', `<b>${K.test.lit0}%</b>of the maze lit`), f1 = el(s, 'lit b', `<b>${K.test.lit1}%</b>of the maze lit`);
const turnSay = boxed(s, 'turn', ['Then the chasers learn.']), turnSay2 = boxed(s, 'turn', ['Half its speed. They need each other.']);

// ---- the wall's axis and the line its games draw ----------------------------------------------------------------------
// (its first columns are minute 0, both sides untrained; the training starts to the right of them)
const X0 = K.zero * W, AX = { h: 132, x: (min) => X0 + (min / K.minutes) * (W - X0) };
const axis = el(s, 'axis', `<i></i>${[0, 10, 20, 30].map((m) => `<span style="left:${m ? AX.x(m) : 0}px" class="${m === 0 ? 'first' : m === K.minutes ? 'last' : ''}">${m} min</span>`).join('')}`);
const wallTag = tag(s, 'walltag', ['4,096 games, left to right']);
const plot = document.createElement('canvas'); plot.width = W; plot.height = H; plot.className = 'plot'; s.appendChild(plot);
const pg = plot.getContext('2d');
const yOf = (v) => 1080 - AX.h - 70 - v * 700;
const turnAt = el(s, 'turnat', `<i></i><span class="tag">The chasers start to learn</span>`); turnAt.style.left = `${AX.x(K.both) - 3}px`;
const marks = K.marks.map((m) => el(s, `mark ${m.cls || ''}`, `${m.v === undefined ? '' : `<b>${m.v}%</b>`}${m.word ? `<small>${m.word}</small>` : ''}`));
function drawLine(t) {
  pg.clearRect(0, 0, W, H);
  const p = prog(t, T.line, 2.2, 'smooth'); if (p <= 0) { marks.forEach((n) => { n.style.opacity = '0'; }); turnAt.style.opacity = '0'; return; }
  const end = p * K.minutes, c = K.curve;
  pg.lineJoin = pg.lineCap = 'round';
  pg.beginPath();
  let last = [0, c[0][1]]; pg.moveTo(0, yOf(c[0][1]));
  c.forEach(([m, v], i) => {
    if (m <= end) { pg.lineTo(AX.x(m), yOf(v)); last = [m, v]; }
    else if (i && c[i - 1][0] <= end) { const f = (end - c[i - 1][0]) / (m - c[i - 1][0]); last = [end, lerp(c[i - 1][1], v, f)]; pg.lineTo(AX.x(end), yOf(last[1])); }
  });
  pg.strokeStyle = 'rgba(20,10,70,0.55)'; pg.lineWidth = 22; pg.stroke();
  pg.strokeStyle = '#fff'; pg.lineWidth = 10; pg.stroke();
  pg.fillStyle = '#fff'; pg.beginPath(); pg.arc(Math.min(AX.x(last[0]), W - 16), yOf(last[1]), 16, 0, 7); pg.fill();
  turnAt.style.opacity = '1'; turnAt.firstChild.style.transform = `scaleY(${EASE.outCubic(clamp01((end - K.both) / 2.2)).toFixed(4)})`; turnAt.lastChild.style.opacity = clamp01((end - K.both - 1) / 1.2).toFixed(4);
  marks.forEach((n, i) => { const m = K.marks[i]; n.style.left = `${Math.max(24, Math.min(W - 320, AX.x(m.min) + (m.dx || 0)))}px`; n.style.top = `${yOf(m.at) + (m.dy || 0)}px`; n.style.opacity = clamp01((end - m.min) / 0.6 + (m.min >= K.minutes - 0.1 && p >= 1 ? 1 : 0)).toFixed(4); });
}

// ---- what it took; the name ----------------------------------------------------------------------------------------
const s6 = el(world, 'scene');
const bill = poster(s6, [[`${K.games_words} games`], [`in ${K.minutes} minutes`], [`for ${K.cents}¢`, 'box']], { cap: 235, lead: 1.2, width: 1500 });
const s7 = el(world, 'scene');
const name7 = nameLine(s7, 'n8');
const what7 = el(s7, 'pline whatfor', '<span>Train agents on a GPU desktop.</span>');
const price7 = el(s7, 'price', '<b>$1</b><span>/ GPU hour for NVIDIA T4</span>');
const site7 = el(s7, 'pline site7', '<span>fluid.sh</span>');

// ---- one frame -------------------------------------------------------------------------------------------------------
const FULL = [0, 0, 1920], WIN = [14, 40, 1150];                 // the window "maze: one game" on the desktop
const DESK = [144, 36, 1632], DS = DESK[2] / 1920, INWIN = [DESK[0] + WIN[0] * DS, DESK[1] + WIN[1] * DS, WIN[2] * DS];   // the desktop in the frame, a free strip under it
const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
/** A box's words come in as the films' lines do: up out of their own lower edge; they leave by a fade. */
function say(n, t, a, until) { rise(n, t, a, 0.4); n.style.opacity = (1 - clamp01((t - until + 0.2) / 0.2)).toFixed(4); n.style.display = between(t, a, until) ? '' : 'none'; }

/** The side by side's camera: how far back it is (0..1), and where the first maze's middle then stands on the screen. */
const camera = (u) => { const f = clamp01((u - 0.85) / 0.95); return f * f * f * (f * (6 * f - 15) + 10); };
const oneMaze = (u) => { const h = Math.exp(lerp(Math.log(16.6), Math.log(32.06), camera(u))); return 960 - 0.5 * (h - 16.6) / (32.06 - 16.6) * 28.5 * 1080 / h; };

function renderAt(t) {
  const jobs = [];
  wipeAt(t);
  const film = t < T.end, bills = t >= T.bill; s.style.display = film ? '' : 'none';
  if (film) {
    // which footage, and where it stands
    let url = null, rect = FULL, mo = 1, dk = null, dr = [0, 0, 1920];
    if (t < T.desk) url = pic('hook', t);
    else if (t < T.pair) {
      const p = prog(t, T.desk, 0.75, 'io'), q = prog(t, T.into, 0.72, 'io');
      dk = pic('desk', t - T.desk);
      if (t < T.desk + 1.0) { url = pic('hook', t); rect = mix(FULL, INWIN, p); mo = 1 - clamp01((t - T.desk - 0.75) / 0.25); }
      const S = 1920 / WIN[2];
      dr = mix(DESK, [-WIN[0] * S, -WIN[1] * S, 1920 * S], q);
      if (t > T.pair - 0.25) { url = pic('pair', 0); mo = clamp01((t - T.pair + 0.25) / 0.25); }     // the same maze, sharp
    } else if (t < T.turn) url = pic('pair', t - T.pair);
    else if (between(t, T.quick, T.back)) { const i = Math.min(3, Math.floor((t - T.quick) / BEAT + 1e-6)); url = pic(`q${i + 1}`, t - T.quick - i * BEAT); }
    else if (bills) url = pic('run', t - T.bill);
    else url = pic('turn', t - T.turn);                          // one shot, looked away from once: the chase, the catch, the fall back to the wall
    if (bills && t < T.bill + 0.3) { dk = pic('turn', t - T.turn); mo = clamp01((t - T.bill) / 0.3); }
    if (t >= T.turn && t < T.turn + 0.3) { dk = pic('pair', t - T.pair); mo = clamp01((t - T.turn) / 0.3); }    // (the camera stands in the same place)
    desk.node.style.display = dk ? '' : 'none'; if (dk) { jobs.push(desk.draw(dk)); place(desk.node, dr[0], dr[1], dr[2], 1920); }
    main.node.style.display = url ? '' : 'none'; if (url) { jobs.push(main.draw(url)); place(main.node, rect[0], rect[1], rect[2], 1920, mo); }
    // words
    say(hookSay[0], t, T.h1, T.h3); say(hookSay[1], t, T.h2, T.h3);
    fade(deskTags, t, T.desk + 0.7, { until: T.into + 0.15 });
    const u = t - T.pair, gone = T.pair + 4.15;                    // (the camera's own marks: ../shot/pair.json of the research folder)
    fade(p0, t, T.pair + 0.05, { until: gone }); fade(p1, t, T.pair + 1.5, { until: gone });
    p0.style.transform = `translate3d(${(oneMaze(u) - 480).toFixed(2)}px, ${lerp(0, 46, camera(u)).toFixed(2)}px, 0)`;
    fade(f0, t, T.pair + 1.85, { until: gone }); fade(f1, t, T.pair + 1.85, { until: gone });
    say(turnSay[0], t, T.turn + 0.1, T.turn2); say(turnSay2[0], t, T.turn2, T.caught - 0.75);
    again.forEach((n, i) => { n.style.display = between(t, T.quick + 2 * i * BEAT, T.quick + 2 * (i + 1) * BEAT) ? '' : 'none'; });
    // the wall
    const w = t >= T.back && !bills; axis.style.display = plot.style.display = wallTag.style.display = w ? '' : 'none';
    veil.style.opacity = (bills ? lerp(0.2, 0.66, clamp01((t - T.bill) / 0.3)) : 0.2 * prog(t, T.line - 0.3, 0.8, 'smooth') * (w ? 1 : 0)).toFixed(4);
    if (w) {
      axis.style.transform = `translate3d(0, ${((1 - prog(t, T.axis, 0.7)) * AX.h).toFixed(2)}px, 0)`;
      axis.firstChild.style.transform = `scaleX(${prog(t, T.axis + 0.2, 1.3, 'io').toFixed(5)})`;
      [...axis.querySelectorAll('span')].forEach((n, i) => { n.style.opacity = clamp01((t - T.axis - 0.3 - i * 0.33) / 0.25).toFixed(4); });
      fade(wallTag, t, T.axis + 0.4);
      drawLine(t);
    }
    [...marks, turnAt].forEach((n) => { n.style.display = w ? '' : 'none'; });
  }
  const b = between(t, T.bill, T.end); s6.style.display = b ? '' : 'none';
  if (b) { rise(bill[0], t, T.bill + 0.05); rise(bill[1], t, T.b2); rise(bill[2], t, T.b3); }
  const e = t >= T.end; s7.style.display = e ? '' : 'none';
  if (e) { rise(name7, t, T.end + 0.05); rise(what7, t, T.what); fade(price7, t, T.price, { dur: 0.3 }); rise(site7, t, T.site); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
