// Fluid Sandboxes: four AI models play a Quake II RTX deathmatch tournament, each with its own screen in a GPU
// sandbox. Real footage of the matches as they were played (take.js: every name, score and line comes from the
// matches' records); the type and the bracket are drawn here. The whole film is a function of the time passed to
// renderAt(t); it returns a promise that settles when every picture that time needs has been drawn.

const W = 1920, H = 1080;
const stage = document.getElementById('stage'), world = document.getElementById('world');
const RENDER = new URLSearchParams(location.search).get('mode') === 'render';
document.body.classList.toggle('render', RENDER);
const A = '/quake-tournament/out/assets';

// ---- pictures ------------------------------------------------------------------------------------------------
const cache = new Map();
function bitmap(url) {
  if (cache.has(url)) { const v = cache.get(url); cache.delete(url); cache.set(url, v); return v; }
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }).then((b) => createImageBitmap(b));
  cache.set(url, p);
  if (cache.size > 90) { const first = cache.keys().next().value; cache.get(first).then((b) => b.close && b.close()).catch(() => {}); cache.delete(first); }
  return p;
}
const pad4 = (n) => String(n).padStart(4, '0');
/** A canvas that shows one picture; draw() returns a promise and skips a picture it already shows. */
function screen(parent, cls, w, h) {
  const node = document.createElement('div'); node.className = `scr ${cls}`;
  const c = document.createElement('canvas'); c.width = w; c.height = h; node.appendChild(c);
  parent.appendChild(node);
  const ctx = c.getContext('2d'); let shown = null;
  return {
    node, canvas: c,
    draw(url) {
      if (url === shown) return Promise.resolve();
      return bitmap(url).then((b) => { ctx.drawImage(b, 0, 0, w, h); shown = url; });
    },
  };
}
function el(parent, cls, html = '') { const n = document.createElement('div'); n.className = cls; n.innerHTML = html; parent.appendChild(n); return n; }
/** Position and size by transform alone (the node's own box is w0 wide). */
function place(node, x, y, w, w0, opacity = 1) {
  node.style.opacity = clamp01(opacity).toFixed(4);
  node.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${(w / w0).toFixed(5)})`;
}
/** A thing that only fades: it never moves. */
function fade(node, t, t0, { dur = 0.3, until = Infinity, out = 0.2 } = {}) {
  node.style.opacity = (clamp01((t - t0) / dur) * (1 - clamp01((t - until + out) / out))).toFixed(4);
}
/** A line that rises out of its own lower edge (the line's box clips it), then holds still. */
function rise(node, t, t0, dur = 0.5) {
  node.firstChild.style.transform = `translate3d(0, ${((1 - prog(t, t0, dur)) * 104).toFixed(3)}%, 0)`;
  node.style.visibility = t >= t0 ? 'visible' : 'hidden';
}

// ---- large type: a centred block of lines, all one size: the size at which its longest line fills the width -----------
const posters = [];
/** lines: [text, class?]. Sizes are worked out once the type is loaded (fitPosters). top: where the block begins;
 *  left out, the block is centred in the frame's height. */
function poster(parent, lines, { width = 1640, cap = 230, top = null, lead = 1.1 } = {}) {
  const nodes = lines.map(([text, cls]) => { const n = el(parent, `pline ${cls || ''}`, '<span></span>'); n.firstChild.textContent = text; return n; });
  posters.push({ nodes, width, cap, top, lead });
  return nodes;
}
function fitPosters() {
  for (const p of posters) {
    const size = Math.min(p.cap, ...p.nodes.map((n) => {
      n.style.fontSize = '100px';
      return 100 * p.width / (n.firstChild.offsetWidth + (n.classList.contains('box') ? 40 : 0));
    }));
    let y = p.top === null ? (H - p.nodes.length * size * p.lead) / 2 : p.top;
    p.nodes.forEach((n) => { n.style.fontSize = `${size.toFixed(2)}px`; n.style.top = `${y.toFixed(1)}px`; y += size * p.lead; });
  }
}

// ---- the ground: the indigo sheet and its grid, still ------------------------------------------------------------
const grid = document.getElementById('grid');
{
  grid.width = W; grid.height = H;
  const g = grid.getContext('2d');
  for (let x = 0; x <= W; x += 48) { g.fillStyle = x % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(x, 0, 1.5, H); }
  for (let y = 24; y <= H; y += 48) { g.fillStyle = (y - 24) % 240 === 0 ? 'rgba(157,156,241,0.20)' : 'rgba(157,156,241,0.08)'; g.fillRect(0, y, W, 1.5); }
}
// ---- the wipe between scenes: twelve columns step up over the old scene and step away off the new one -------------
const wipe = document.getElementById('wipe');
const COLS = 12;
const cols = Array.from({ length: COLS }, (_, i) => { const c = el(wipe, 'col'); c.style.left = `${i * W / COLS}px`; c.style.width = `${W / COLS + 1}px`; return c; });
function wipeAt(t) {
  let cut = null, k = 0;
  CUTS.forEach((c, i) => { if (t >= c - 0.34 && t < c + 0.42) { cut = c; k = i; } });
  wipe.style.display = cut === null ? 'none' : '';
  if (cut === null) return;
  const back = k % 2 === 1;                                   // every other wipe runs right to left
  cols.forEach((c, i) => {
    const j = back ? COLS - 1 - i : i;
    const cover = prog(t, cut - 0.34 + j * 0.014, 0.17, 'outCubic'), leave = prog(t, cut + 0.02 + j * 0.014, 0.22, 'io');
    c.style.transformOrigin = leave > 0 ? '50% 0%' : '50% 100%';
    c.style.transform = `scaleY(${(leave > 0 ? 1 - leave : cover).toFixed(4)})`;
  });
}
const tag = (parent, cls, html) => el(parent, `row ${cls}`, html.map((x) => `<span class="tag">${x}</span>`).join(''));


// ---- who plays ------------------------------------------------------------------------------------------------------
const M = K.models, name = (k) => M[k].name;
const LOCKUP = '/fluid-sandbox/edit/overlay/brand/fluid-lockup-white.svg';
const find = (root, k) => root.querySelector(`[data-k="${k}"]`);
const between = (t, a, c) => t >= a && t < c;

// ---- 1. the title ---------------------------------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
// behind the title: the final's first highlight, real footage under the sheet's own colour
const HOOK = K.matches[K.matches.length - 1].clips[0];
const hook = screen(s1, 'full hook', 1920, 1080);
el(s1, 'veil');
const name1 = el(s1, 'nameline n1', `<span><img src="${LOCKUP}" alt=""></span>`);
const t1 = poster(s1, [[K.words.title1], [K.words.title2]], { top: 400, cap: 190 });

// ---- 2. how it is played: two real screens side by side, one line under them at a time -------------------------------
const s2 = el(world, 'scene s2');
const duo = ['a', 'b'].map((side, i) => {
  const sc = screen(s2, 'duo', 960, 540);
  el(sc.node, 'who', name(K.intro[side]));
  place(sc.node, 40 + i * 940, 200, 900, 900);
  return sc;
});
const howTop = tag(s2, 'top', [K.words.game]);
const howLines = K.words.how.map((x) => el(s2, 'pline cap', `<span>${x}</span>`));

// ---- 3, 6, 8. the bracket ---------------------------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const bkHead = el(s3, 'pline bkhead', '<span></span>');
const bk = el(s3, 'bk');
const X1 = 70, X2 = 800, XC = 1500, SW = 600, SH = 108, GAP = 14;
const Y = { sf1: 270, sf2: 690, final: 480 };
function slot(x, y) { const n = el(bk, 'slot', '<span></span><b></b>'); n.style.left = `${x}px`; n.style.top = `${y}px`; return n; }
function head(x, y, text) { const n = el(bk, 'head', text); n.style.left = `${x}px`; n.style.top = `${y - 58}px`; return n; }
function line(x, y, w, h) { const n = el(bk, 'ln'); Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); return n; }
const SF = K.matches.filter((m) => m.id !== 'final'), FIN = K.matches.find((m) => m.id === 'final');
const bslots = {};
for (const m of K.matches) {
  const x = m.id === 'final' ? X2 : X1, y = Y[m.id];
  bslots[m.id] = { head: head(x, y, m.title), a: slot(x, y), b: slot(x, y + SH + GAP) };
}
// from each semi-final's box to the final's: across, down or up, across
const mid = (id) => Y[id] + SH + GAP / 2;
const lines = [
  line(X1 + SW, mid('sf1') - 1.5, 65, 3), line(X1 + SW + 65 - 1.5, mid('sf1'), 3, Y.final + SH / 2 - mid('sf1')), line(X1 + SW + 65, Y.final + SH / 2 - 1.5, 65, 3),
  line(X1 + SW, mid('sf2') - 1.5, 65, 3), line(X1 + SW + 65 - 1.5, Y.final + SH + GAP + SH / 2, 3, mid('sf2') - (Y.final + SH + GAP + SH / 2)), line(X1 + SW + 65, Y.final + SH + GAP + SH / 2 - 1.5, 65, 3),
  line(X2 + SW, mid('final') - 1.5, 76, 3),
];
const champ = el(bk, 'champ', `<small>${K.words.champion}</small><div>${name(FIN.winner).replace(' ', '<br>')}</div>`);
champ.style.left = `${XC}px`; champ.style.top = `${mid('final') - 96}px`;
/** The bracket at one of its three states: 0 the draw, 1 the semi-finals played, 2 all played; `t0` is when it came. */
function bracket(t, t0, state) {
  bkHead.firstChild.textContent = K.words.bracket[state];
  rise(bkHead, t, t0 + 0.05, 0.45);
  for (const m of K.matches) {
    const s = bslots[m.id], fin = m.id === 'final';
    const played = fin ? state >= 2 : state >= 1, known = fin ? state >= 1 : true;
    // what was on the sheet before stays put: only what is new at this state comes in
    const showAt = state === 0 ? (fin ? t0 + 0.75 : t0 + 0.2 + (m.id === 'sf2' ? 0.2 : 0)) : t0 - 1;
    const scoreAt = state === 0 ? Infinity : (fin ? (state === 2 ? t0 + 0.45 : Infinity) : (state === 1 ? t0 + 0.4 : t0 - 1));
    for (const side of ['a', 'b']) {
      const n = s[side], who = m[side];
      n.firstChild.textContent = known ? name(who) : '';
      const shown = played && t >= scoreAt;
      n.lastChild.textContent = shown ? String(m.score[who]) : '';
      n.className = `slot${shown ? (m.winner === who ? ' won' : ' lost') : ''}`;
      // a finalist's name comes a moment after its semi-final's score
      n.firstChild.style.opacity = fin && state === 1 ? clamp01((t - (t0 + 0.9 + (side === 'b' ? 0.25 : 0))) / 0.3).toFixed(4) : '1';
      fade(n, t, showAt, { dur: 0.3 });
    }
    fade(s.head, t, showAt, { dur: 0.3 });
  }
  lines.forEach((n, i) => {
    const horizontal = i % 3 !== 1 || i === 6;
    const p = i === 6 ? (state < 2 ? 0 : prog(t, t0 + 0.8, 0.3, 'outCubic')) : (state === 0 ? prog(t, t0 + 0.55 + (i % 3) * 0.12, 0.3, 'outCubic') : 1);
    n.style.transform = horizontal ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`;
  });
  fade(champ, t, t0 + 1.1, { dur: 0.4 });
  if (state < 2) champ.style.opacity = '0';
}

// ---- 4, 5, 7. a match: its card, its highlights, its result ------------------------------------------------------------
const s4 = el(world, 'scene s4');
const cards = K.matches.map((m) => {
  const box = el(s4, 'scene card');
  const top = tag(box, 'cardtop', [m.title]);
  const lines = poster(box, [[name(m.a)], ['against'], [name(m.b)]], { top: 290, cap: 170, width: 1500 });
  const low = tag(box, 'cardlow', K.words.card(m));
  return { box, top, lines, low };
});
const clipBox = el(s4, 'scene clip');
const full = screen(clipBox, 'full', 1920, 1080);
el(clipBox, 'shade');
const pip = screen(clipBox, 'pip', 640, 360);
const pipWho = el(pip.node, 'who', '');
place(pip.node, 1314, 690, 560, 560);
const stageTag = el(clipBox, 'row stage-tag', '<span class="tag dark"></span>'); stageTag.style.width = 'auto'; stageTag.style.justifyContent = 'flex-start';
const scoreBar = el(clipBox, 'score', '<span class="n" data-k="na"></span><span class="p" data-k="pa"></span><span class="p" data-k="pb"></span><span class="n" data-k="nb"></span>');
const povTag = el(clipBox, 'row pov', '<span class="tag"></span>'); povTag.style.width = 'auto'; povTag.style.justifyContent = 'flex-start';
const killTag = el(clipBox, 'kill', '<span class="tag"></span>');
const said = el(clipBox, 'said', '');
el(clipBox, 'true', K.words.true);
const results = K.matches.map((m) => {
  const box = el(s4, 'scene result');
  const top = tag(box, 'cardtop', [m.title]);
  const w = m.winner, l = w === m.a ? m.b : m.a;
  const lines = poster(box, [[name(w)], [`${m.score[w]} : ${m.score[l]}`, 'box'], [name(l)]], { top: 280, cap: 170, width: 1400, lead: 1.14 });
  const low = tag(box, 'cardlow', K.words.result(m));
  return { box, top, lines, low };
});

// ---- 9. the end --------------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = el(s9, 'nameline n8', `<span><img src="${LOCKUP}" alt=""></span>`);
const end1 = el(s9, 'pline forword', `<span>${K.words.end1}</span>`);
const end2 = el(s9, 'pline site box', `<span>${K.words.end2}</span>`);
const facts = tag(s9, 'facts', K.words.facts);

const frame = (dir, n, of) => `${A}/${dir}/${pad4(Math.max(1, Math.min(of, n)))}.jpg`;

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  s1.style.display = t < T.how ? '' : 'none';
  if (t < T.how) {
    jobs.push(hook.draw(frame(`${HOOK.dir}/main`, 1 + Math.floor(t * FPS + 1e-6), HOOK.frames)));
    rise(name1, t, T.title); rise(t1[0], t, T.t2); rise(t1[1], t, T.t3);
  }

  const in2 = between(t, T.how, T.bracket); s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const n = 1 + Math.floor((t - T.how) * FPS + 1e-6);
    jobs.push(duo[0].draw(frame(`${K.intro.dir}/a`, n, K.intro.frames)), duo[1].draw(frame(`${K.intro.dir}/b`, n, K.intro.frames)));
    fade(howTop, t, T.how + 0.15);
    const starts = [T.how, T.how2, T.how3];
    howLines.forEach((ln, i) => {
      const on = t >= starts[i] && (i === howLines.length - 1 || t < starts[i + 1]);
      ln.style.display = on ? '' : 'none';
      if (on) rise(ln, t, starts[i] + (i === 0 ? 0.2 : 0), 0.3);
    });
  }

  const b0 = between(t, T.bracket, T.m[0].card), b1 = between(t, T.adv, T.m[2].card), b2 = between(t, T.champ, T.lockup);
  s3.style.display = b0 || b1 || b2 ? '' : 'none';
  if (b0) bracket(t, T.bracket, 0); else if (b1) bracket(t, T.adv, 1); else if (b2) bracket(t, T.champ, 2);

  let inMatch = false;
  K.matches.forEach((m, i) => {
    const tm = T.m[i], c = cards[i], r = results[i];
    const onCard = between(t, tm.card, tm.clips), onClips = between(t, tm.clips, tm.result), onResult = between(t, tm.result, tm.end);
    c.box.style.display = onCard ? '' : 'none'; r.box.style.display = onResult ? '' : 'none';
    if (onCard) { inMatch = true; fade(c.top, t, tm.card + 0.1); c.lines.forEach((ln, j) => rise(ln, t, tm.card + 0.12 + j * 0.12, 0.4)); fade(c.low, t, tm.card + 0.5); }
    if (onResult) { inMatch = true; fade(r.top, t, tm.result + 0.1); r.lines.forEach((ln, j) => rise(ln, t, tm.result + 0.12 + j * 0.14, 0.4)); fade(r.low, t, tm.result + 0.6); }
    if (onClips) {
      inMatch = true;
      const k = Math.min(m.clips.length - 1, Math.floor((t - tm.clips) / CLIP + 1e-6)), cl = m.clips[k];
      const t0 = tm.clips + k * CLIP, n = 1 + Math.floor((t - t0) * FPS + 1e-6);
      jobs.push(full.draw(frame(`${cl.dir}/main`, n, cl.frames)), pip.draw(frame(`${cl.dir}/pip`, n, cl.frames)));
      const after = n >= cl.kill_frame, sc = after ? cl.after : cl.before;
      find(scoreBar, 'na').textContent = M[m.a].short; find(scoreBar, 'nb').textContent = M[m.b].short;
      find(scoreBar, 'pa').textContent = sc[m.a]; find(scoreBar, 'pb').textContent = sc[m.b];
      find(scoreBar, 'na').className = `n${sc[m.a] > sc[m.b] ? ' lead' : ''}`; find(scoreBar, 'nb').className = `n${sc[m.b] > sc[m.a] ? ' lead' : ''}`;
      stageTag.firstChild.textContent = m.title;
      povTag.firstChild.textContent = `${name(cl.pov)}: its screen`;
      pipWho.textContent = `${M[cl.other].short}: its screen`;
      killTag.firstChild.textContent = cl.line;
      killTag.style.opacity = after ? clamp01((n - cl.kill_frame) / (FPS / 8)).toFixed(4) : '0';
      said.innerHTML = cl.said ? `<b>${M[cl.pov].short}</b> &rsaquo; ${cl.said}` : '';
      said.style.opacity = after ? '0' : clamp01((t - t0 - 0.15) / 0.25).toFixed(4);
    }
    clipBox.style.display = K.matches.some((_, j) => between(t, T.m[j].clips, T.m[j].result)) ? '' : 'none';
  });
  s4.style.display = inMatch ? '' : 'none';

  const in9 = t >= T.lockup; s9.style.display = in9 ? '' : 'none';
  if (in9) { rise(name9, t, T.lockup + 0.1); rise(end1, t, T.lockup + 0.3, 0.4); rise(end2, t, T.lockup + 0.5, 0.4); fade(facts, t, T.lockup + 0.9); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;

// ---- the preview's player ----------------------------------------------------------------------------------------
const seek = document.getElementById('seek'), clk = document.getElementById('clock'), play = document.getElementById('play');
seek.max = String(T.stop);
function fit() { const s = Math.min(innerWidth / W, (innerHeight - (RENDER ? 0 : 40)) / H); stage.style.transform = RENDER ? '' : `scale(${s})`; }
addEventListener('resize', fit); fit();
let playing = false, t0 = 0, busy = false;
async function tick() {
  if (!playing) return;
  const t = (performance.now() - t0) / 1000;
  if (t >= T.stop) { playing = false; play.textContent = 'Play'; return; }
  if (!busy) { busy = true; seek.value = String(t); clk.textContent = t.toFixed(2); await renderAt(t).catch(() => {}); busy = false; }
  requestAnimationFrame(tick);
}
play.onclick = () => { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; t0 = performance.now() - Number(seek.value) * 1000; if (playing) tick(); };
seek.oninput = () => { playing = false; play.textContent = 'Play'; clk.textContent = Number(seek.value).toFixed(2); renderAt(Number(seek.value)); };
Promise.all([document.fonts.load('400 100px Geist'), document.fonts.load('500 100px Geist'), document.fonts.load('500 30px "Geist Mono"')]).then(() => document.fonts.ready).then(() => {
  fitPosters();
  return renderAt(0);
}).then(() => { window.OVERLAY_READY = true; }, (e) => { console.error(String(e)); });
