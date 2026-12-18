// Draws the overlay for any moment of the edit. Everything on screen is a pure function of the
// time passed to renderAt(t): no CSS transitions, no timers. That is what lets the renderer
// capture frames in any order and get the same picture every time.
//
// Scenes change on hard cuts. Three kinds:
//   head  he is on camera; a title block stands beside him       (transparent: the footage shows)
//   fig   a full-screen 3D animation from figs/                 (opaque)
//   end   the end card                                          (opaque)

import { THREE, W, H, COL } from './kit3d.js';
import { FIGS } from './figs/index.js';

const mode = new URLSearchParams(location.search).get('mode') || 'preview';
const stage = document.getElementById('stage');
const frontLayer = document.getElementById('front');
const glCanvas = document.getElementById('gl');
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const box = (parent, cls, tag = 'div') => {
  const n = document.createElement(tag);
  n.className = cls;
  parent.appendChild(n);
  return n;
};

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(W, H, false);
renderer.setClearColor(COL.ground, 1);

const scenes = window.SCENES.slice().sort((a, b) => a.from - b.from);
scenes.forEach((s, n) => {
  if (s.to <= s.from) throw new Error(`scene "${s.id}" ends before it starts (${s.from.toFixed(2)} -> ${s.to.toFixed(2)})`);
  if (n && Math.abs(s.from - scenes[n - 1].to) > 1e-6) throw new Error(`scene "${s.id}" does not start where "${scenes[n - 1].id}" ends`);
});

// ---- he is on camera: big white words ---------------------------------------------------------------
// Only for what matters most (the name of the thing, the price, each feature's name). A pair of words
// stands either side of him at the height of his face: the left one set flush right, the right one flush
// left, both clear of his head, on one centre line. Nothing is laid over the picture to make room for
// them: the type carries its own soft shadow. Each word rises 26px and fades in, then sits still.
// `typed` is a command typed out character by character in a strip across the lower part of the frame.
function buildHead(s, root) {
  const when = (o) => at(o.on, 0, s.from - 0.5) + (o.delay || 0);
  const pairs = (s.words || []).map((g) => {
    const node = box(root, 'pair'), parts = [];
    for (const side of ['left', 'right']) {
      const col = box(node, `col ${side[0]}`);
      for (const l of [].concat(g[side] || [])) {
        const line = box(col, 'line' + (l.logo ? ' logo' : '') + (l.mono ? ' mono' : '') + (l.small ? ' small' : ''));
        if (l.size) line.style.fontSize = l.size + 'px';
        if (l.logo) line.innerHTML = `<img src="${LOGO.lockupWhite}" alt="" style="height:${l.logo}px">`;
        else line.textContent = l.text;
        parts.push({ node: line, t: when(l) });
      }
    }
    return { node, parts, start: Math.min(...parts.map((x) => x.t)), until: g.until ? at(g.until, g.untilOffset || 0, s.from - 0.5) : null };
  });
  pairs.forEach((g, n) => {
    const next = n + 1 < pairs.length ? pairs[n + 1].start : Infinity, last = s.wordsEnd ?? s.to;
    g.end = Math.min(g.until ?? Infinity, next, last);
    g.fades = g.end < s.to - 1e-6;      // at the scene's own end the words just cut with the picture
  });
  let tag = null, typed = null;
  if (s.name) {
    tag = box(root, 'name');
    tag.innerHTML = `<b>${esc(s.name.name)}</b><span>${esc(s.name.role)}</span>`;
  }
  if (s.typed) {
    const node = box(root, 'typed');
    node.innerHTML = '<i></i><span class="done"></span><b></b><span class="rest"></span>';
    typed = { node, done: node.querySelector('.done'), rest: node.querySelector('.rest'), caret: node.querySelector('b'),
      from: at(s.typed.on, s.typed.offset || 0, s.from - 0.5), to: s.typed.to, text: s.typed.text, cps: s.typed.cps || 26 };
  }
  return (t) => {
    for (const g of pairs) {
      const on = t >= g.start - 0.1 && t < g.end;
      g.node.style.display = on ? 'block' : 'none';
      if (!on) continue;
      const leave = g.fades ? clamp01((t - (g.end - 0.18)) / 0.18) : 0;
      for (const p of g.parts) {
        const age = t - p.t, rise = (1 - EASE.outQuint(clamp01(age / 0.5))) * 26;
        p.node.style.opacity = (clamp01(age / 0.18) * (1 - leave)).toFixed(4);
        p.node.style.transform = `translate3d(0, ${rise.toFixed(3)}px, 0)`;
      }
    }
    if (tag) {
      const a = EASE.outQuint(clamp01((t - s.name.from) / 0.6)), out = clamp01((t - (s.name.to - 0.3)) / 0.3);
      tag.style.opacity = (clamp01((t - s.name.from) / 0.25) * (1 - out)).toFixed(4);
      tag.style.transform = `translate3d(0, ${((1 - a) * 18).toFixed(3)}px, 0)`;
    }
    if (typed) {
      const age = t - typed.from, on = age > -0.25 && t < typed.to;
      typed.node.style.display = on ? 'flex' : 'none';
      if (on) {
        const n = Math.max(0, Math.min(typed.text.length, Math.floor(age * typed.cps)));
        typed.done.textContent = typed.text.slice(0, n); typed.rest.textContent = typed.text.slice(n);
        // the caret blinks once the line is written
        typed.caret.style.opacity = n < typed.text.length || Math.floor((age - typed.text.length / typed.cps) * 2.4) % 2 === 0 ? 1 : 0;
        const a = EASE.outQuint(clamp01((age + 0.25) / 0.45)), out = clamp01((t - (typed.to - 0.3)) / 0.3);
        typed.node.style.opacity = (clamp01((age + 0.25) / 0.2) * (1 - out)).toFixed(4);
        typed.node.style.transform = `translate3d(-50%, ${((1 - a) * 22 - out * 14).toFixed(3)}px, 0)`;
      }
    }
    return {};
  };
}

function buildFig(s, root) {
  const swap = new URLSearchParams(location.search).get('swap');   // e.g. swap=fig-uptime:uptimeTimer
  if (swap && swap.split(':')[0] === s.id) s.fig = swap.split(':')[1];
  if (!FIGS[s.fig]) throw new Error(`figure "${s.fig}" is not defined in figs/`);
  const hud = box(root, 'hud');
  const update = FIGS[s.fig]({ s, hud, renderer, A: (p, d = 0) => at(p, d, s.from - 0.6) });
  return (t) => { update(t); return { gl: true }; };
}

// ---- end card: white lockup on indigo, the site's water in white ---------------------------------------
// The water is the landing page's CellFall (same formula and constants): 4:7 cells counted from the
// bottom-right corner, one ink at four opacities, edges rippling downward.
function buildEnd(s, root) {
  const canvas = box(root, 'water', 'canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const CW = 69, CH = 121, COLS = Math.ceil(W / CW) + 1, ROWS = Math.ceil(H / CH) + 1, STEP = [0, 0.3, 0.52, 0.76, 1];
  const level = (i, j, t, push) => {
    const a = i / 14, b = j / (ROWS - 1);
    const wave = 0.055 * Math.sin(2 * Math.PI * (b * 1.7 + t * 0.16) + i * 0.85) + 0.025 * Math.sin(2 * Math.PI * (b * 3.1 + t * 0.29) - i * 0.4);
    const x = a / 0.86 + b * 0.46 + wave - push;
    return x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4);
  };
  const parts = [
    [Object.assign(box(root, 'logo'), { innerHTML: `<img src="${LOGO.lockupWhite}" alt="">` }), 0.1],
    [Object.assign(box(root, 'title'), { textContent: s.title }), 0.32],
    [Object.assign(box(root, 'url'), { textContent: s.url }), 0.5],
  ];
  return (t) => {
    ctx.fillStyle = '#301c8c'; ctx.fillRect(0, 0, W, H);
    const push = lerp(-0.45, 0, EASE.outQuint(clamp01((t - s.from) / 1.1))); // the water is already arriving on the first frame
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
      const l = level(i, j, t, push);
      if (!l) continue;
      ctx.fillStyle = `rgba(255,255,255,${STEP[l]})`;
      ctx.fillRect(Math.round(W - (i + 1) * CW), Math.round(H - (j + 1) * CH), CW, CH);
    }
    for (const [node, d] of parts) {
      node.style.opacity = clamp01((t - s.from - d) / 0.2).toFixed(4);
      node.style.transform = `translate3d(0, ${((1 - EASE.outQuint(clamp01((t - s.from - d) / 0.6))) * 30).toFixed(3)}px, 0)`;
    }
    return {};
  };
}

for (const s of scenes) {
  const root = box(frontLayer, `scene ${s.layout}`);
  root.id = `scene-${s.id}`;
  s.root = root;
  s.update = s.layout === 'head' ? buildHead(s, root) : s.layout === 'fig' ? buildFig(s, root) : buildEnd(s, root);
}

// ---- subtitles ----------------------------------------------------------------------------------------
// One quiet line at the bottom, a phrase at a time, exactly as spoken.
const capRoot = document.getElementById('captions');
const caps = CAPTIONS.map((c) => ({ ...c, node: Object.assign(box(capRoot, 'cap'), { textContent: c.words.map((w) => w.w).join(' ') }) }));
function drawCaptions(t) {
  for (const c of caps) {
    const on = t >= c.from && t < c.to;
    c.node.style.display = on ? 'block' : 'none';
    if (on) c.node.style.opacity = (clamp01((t - c.from) / 0.08) * (1 - clamp01((t - (c.to - 0.06)) / 0.06))).toFixed(4);
  }
}

// ---- render ---------------------------------------------------------------------------------------
function renderAt(t) {
  let gl = false, kind = '';
  for (const s of scenes) {
    const on = t >= s.from && t < s.to;
    s.root.style.display = on ? 'block' : 'none';
    if (!on) continue;
    gl = !!(s.update(t) || {}).gl;
    kind = s.layout;
  }
  glCanvas.style.display = gl ? 'block' : 'none';
  capRoot.dataset.over = kind;
  drawCaptions(t);
  return {};
}
window.renderAt = renderAt;
window.setLayer = () => {};   // one layer now; kept so older tooling does not break

// ---- modes ----------------------------------------------------------------------------------------
if (mode === 'preview') {
  // Live check, plays edit/out/preview.mp4 underneath:  node render_overlay.mjs serve
  document.body.classList.add('preview');
  const video = document.getElementById('video');
  const seek = document.getElementById('seek'), clock = document.getElementById('clock'), play = document.getElementById('play');
  const jump = document.getElementById('jump'), subs = document.getElementById('subs');
  const names = { hook: 'Opening', what: 'Machine build', r1: 'Pause title', 'fig-pause': 'Pause and resume',
    r2: 'Uptime title', 'fig-uptime': 'Day and night', r3: 'Fork title', 'fig-fork': 'Fork grid',
    r4: 'Rewind title', 'fig-time': 'VM timeline', 'price-head': 'T4 title', 'fig-price': 'Price breakdown',
    outro: 'Call to action', end: 'End card' };
  scenes.forEach((s, i) => jump.add(new Option(String(i + 1).padStart(2, '0') + '  ' + (names[s.id] || s.id), s.id)));
  const go = (id) => {
    const scene = scenes.find(s => s.id === id);
    if (scene) video.currentTime = Math.ceil(scene.from * T.fps - 1e-6) / T.fps + 0.001;
  };
  jump.onchange = () => { go(jump.value); jump.blur(); };
  subs.onchange = () => { capRoot.hidden = !subs.checked; };
  video.src = '../out/preview.mp4';
  video.addEventListener('loadedmetadata', () => go(new URLSearchParams(location.search).get('scene')));
  seek.max = T.duration;
  const fit = () => {
    const k = Math.max(0, Math.min(innerWidth / W, (innerHeight - document.getElementById('bar').offsetHeight) / H));
    stage.style.transform = `translate(${(innerWidth - W * k) / 2}px, 0) scale(${k})`;
  };
  addEventListener('resize', fit);
  fit();
  play.onclick = () => (video.paused ? video.play() : video.pause());
  seek.oninput = () => { video.currentTime = Number(seek.value); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('input,select,button')) { e.preventDefault(); play.onclick(); } });
  const loop = () => {
    const time = Math.min(video.currentTime, T.duration - 0.001);
    renderAt(time);
    const active = scenes.find(s => time >= s.from && time < s.to);
    if (active && document.activeElement !== jump && active.id !== jump.value) jump.value = active.id;
    seek.value = video.currentTime;
    clock.textContent = `${video.currentTime.toFixed(2)}s / ${T.duration.toFixed(2)}s`;
    play.textContent = video.paused ? 'Play' : 'Pause';
    requestAnimationFrame(loop);
  };
  loop();
} else {
  renderAt(0);
}
// Fonts and logo files must be ready before the first frame is captured.
Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]).then(() => { window.OVERLAY_READY = true; });
