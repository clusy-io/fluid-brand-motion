// The workload every figure shares: a robot arm learning to stack blocks. Here it is as it looks on the
// sandbox's monitor: a training run with a live view of the environment, the reward so far, the GPU's
// memory, and how far through the run it is. Everything is a function of simulated time `tau`, so the
// run can be frozen and picked up again exactly.

import { THREE, COL, arm, block, BLOCK, program, simulate, lights, floor, box, at } from '../kit3d.js';

const VW = 880, VH = 496, SW = 1280, SH = 760;
const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const LUT = Uint8Array.from({ length: 256 }, (_, v) => { const x = v / 255; return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); });
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function trainer(renderer, mon) {
  // the environment, a small scene of its own
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b1160);
  lights(scene, { shadow: 7, map: 1024 });
  scene.add(floor(16, 1, 4));
  const a = arm();
  scene.add(a.root);
  const src = [[2.9, 0.9], [2.9, 0.3], [2.9, -0.3], [3.45, 0.9], [3.45, 0.3], [3.45, -0.3]].map(([x, z]) => [x, BLOCK / 2 + 0.01, z]);
  const STACK = [-0.3, 2.9], y = (n) => BLOCK / 2 + 0.01 + n * BLOCK;
  const prog = program(src, [0, 1, 2, 3, 4, 5].map((b) => ({ b, to: b < 4 ? [STACK[0], y(b), STACK[1]] : [STACK[0] + 0.75, y(b - 4), STACK[1] - 0.2] })));
  const blocks = src.map((_, i) => { const b = block(i % 3 === 1 ? { edge: COL.lilac } : {}); scene.add(b); return b; });
  scene.add(at(box(1.6, 0.02, 2.2, { wire: true, op: 0.6 }), 3.18, 0.01, 0.3), at(box(0.9, 0.02, 0.9, { wire: true, edge: COL.lilac }), STACK[0], 0.01, STACK[1]));
  const cam = new THREE.PerspectiveCamera(30, VW / VH, 0.1, 100);
  cam.position.set(8.0, 4.4, 9.6); cam.lookAt(1.25, 1.25, 1.3);
  const rt = new THREE.WebGLRenderTarget(VW, VH, { samples: 4 }), buf = new Uint8Array(VW * VH * 4);
  const view = document.createElement('canvas'); view.width = VW; view.height = VH;
  const vctx = view.getContext('2d'), img = new ImageData(VW, VH);

  function shoot(tau) {
    const sim = simulate(prog, tau);
    a.pose(sim.tip, sim.grip);
    blocks.forEach((b, i) => b.position.set(...sim.pos[i]));
    renderer.setRenderTarget(rt); renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, VW, VH, buf);
    renderer.setRenderTarget(null);
    for (let row = 0; row < VH; row++) {                    // the target is bottom-up and linear; a canvas wants top-down sRGB
      let i = (VH - 1 - row) * VW * 4, o = row * VW * 4;
      for (let x = 0; x < VW; x++, i += 4, o += 4) { img.data[o] = LUT[buf[i]]; img.data[o + 1] = LUT[buf[i + 1]]; img.data[o + 2] = LUT[buf[i + 2]]; img.data[o + 3] = 255; }
    }
    vctx.putImageData(img, 0, 0);
  }

  const reward = (x) => 1 - Math.exp(-3.4 * x) + 0.05 * (hash(Math.floor(x * 90)) - 0.5) * (1 - 0.6 * x);
  const c = mon.ctx2d;
  const text = (str, x, yy, font, color, align = 'left') => { c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, yy); };

  /** o: tau (simulated seconds), run (0..1 how far through the run), paused (0..1), osd { kind: 'pause' | 'play', a, s },
   *  saved (0..1 the state-saved mark), mark (0..1 a pin on the progress bar at `markAt`). */
  function draw(o) {
    shoot(o.tau);
    c.fillStyle = '#0d0a2e'; c.fillRect(0, 0, SW, SH);
    c.fillStyle = '#17124a'; c.fillRect(0, 0, SW, 58);
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(32 + i * 24, 29, 6.5, 0, 7); c.fill(); }
    text('train.py', 112, 30, '500 23px "Geist Mono"', '#e8e7ff');
    text('arm-stack', 236, 30, '400 23px "Geist Mono"', 'rgba(232,231,255,0.5)');
    const paused = o.paused > 0.5;
    rr(c, SW - 196, 13, 172, 32, 16); c.fillStyle = paused ? 'rgba(255,255,255,0.12)' : 'rgba(157,156,241,0.2)'; c.fill();
    if (paused) { c.fillStyle = '#fff'; c.fillRect(SW - 176, 21, 4.5, 16); c.fillRect(SW - 167, 21, 4.5, 16); }
    else { c.fillStyle = '#9d9cf1'; c.beginPath(); c.arc(SW - 172, 29, 6, 0, 7); c.fill(); }
    text(paused ? 'paused' : 'training', SW - 152, 30, '500 20px "Geist Mono"', paused ? '#fff' : '#c9c8ff');

    // the environment view
    c.save(); rr(c, 24, 78, VW, VH, 12); c.clip(); c.drawImage(view, 24, 78); c.restore();
    rr(c, 24, 78, VW, VH, 12); c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1.5; c.stroke();
    text('environment', 44, 104, '400 18px "Geist Mono"', 'rgba(255,255,255,0.62)');

    // reward so far
    const px = 924, pw = 332;
    rr(c, px, 78, pw, 238, 12); c.fillStyle = '#151042'; c.fill();
    text('reward', px + 20, 104, '400 18px "Geist Mono"', 'rgba(255,255,255,0.62)');
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(px + 20, 130 + i * 40); c.lineTo(px + pw - 20, 130 + i * 40); c.stroke(); }
    const cx = (x) => px + 20 + x * (pw - 40), cy = (v) => 292 - v * 146;
    c.beginPath();
    for (let i = 0; i <= 120; i++) { const x = (i / 120) * o.run; c[i ? 'lineTo' : 'moveTo'](cx(x), cy(reward(x))); }
    c.strokeStyle = '#9d9cf1'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx(o.run), cy(reward(o.run)), 6, 0, 7); c.fill();

    // the GPU's memory, as cells; while the run is live they shimmer slowly
    rr(c, px, 330, pw, 244, 12); c.fillStyle = '#151042'; c.fill();
    text('GPU memory', px + 20, 358, '400 18px "Geist Mono"', 'rgba(255,255,255,0.62)');
    const beat = Math.floor(o.tau * 1.6);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) {
      const lv = [0.3, 0.52, 0.76, 1][Math.floor(hash(i + j * 13, 3 + (hash(i, j) < 0.3 ? beat : 0)) * 4)];
      c.fillStyle = `rgba(157,156,241,${lv})`; c.fillRect(px + 20 + i * 29.8, 390 + j * 56, 24, 46);
    }
    if (o.saved > 0) {
      c.globalAlpha = o.saved;
      rr(c, px + 10, 380, pw - 20, 182, 8); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
      rr(c, px + pw - 178, 342, 160, 32, 16); c.fillStyle = '#fff'; c.fill();
      c.strokeStyle = '#301c8c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + pw - 162, 358); c.lineTo(px + pw - 155, 365); c.lineTo(px + pw - 143, 351); c.stroke();
      text('state saved', px + pw - 132, 359, '500 17px "Geist Mono"', '#301c8c');
      c.globalAlpha = 1;
    }

    // how far through the run
    text('run', 26, 618, '400 18px "Geist Mono"', 'rgba(255,255,255,0.62)');
    const bx = 24, bw = SW - 48, by = 652;
    rr(c, bx, by, bw, 12, 6); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fill();
    rr(c, bx, by, bw * o.run, 12, 6); c.fillStyle = '#9d9cf1'; c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(bx + bw * o.run, by + 6, 11, 0, 7); c.fill();
    if (o.mark > 0) {
      const mx = bx + bw * o.markAt;
      c.globalAlpha = o.mark; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(mx, by - 14); c.lineTo(mx, by + 62); c.stroke();
      text('picks up here', mx + 16, by + 46, '500 25px "Geist Mono"', '#fff');
      c.globalAlpha = 1;
    }
    for (let i = 0; i <= 10; i++) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(bx + (bw * i) / 10 - 1, by + 26, 2, i % 5 ? 8 : 14); }

    // the pause, as a player shows it: the picture dims and holds, a mark in the middle
    if (o.paused > 0) { c.fillStyle = `rgba(8,5,30,${0.52 * o.paused})`; c.fillRect(0, 58, SW, SH - 58); }
    if (o.osd && o.osd.a > 0) {
      const ox = 24 + VW / 2, oy = 78 + VH / 2, k = o.osd.s, R = 92 * k;
      c.globalAlpha = o.osd.a;
      c.beginPath(); c.arc(ox, oy, R, 0, 7); c.fillStyle = 'rgba(13,10,46,0.78)'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4 * k; c.stroke();
      c.fillStyle = '#fff';
      if (o.osd.kind === 'pause') { rr(c, ox - 34 * k, oy - 40 * k, 22 * k, 80 * k, 5 * k); c.fill(); rr(c, ox + 12 * k, oy - 40 * k, 22 * k, 80 * k, 5 * k); c.fill(); }
      else { c.beginPath(); c.moveTo(ox - 24 * k, oy - 42 * k); c.lineTo(ox + 44 * k, oy); c.lineTo(ox - 24 * k, oy + 42 * k); c.closePath(); c.fill(); }
      c.globalAlpha = 1;
    }
    mon.refresh();
  }
  /** Simulated time at which the arm is part-way through carrying block `k`: a good moment to freeze. */
  const midCarry = (k) => prog.steps[k].k.carry + 0.42 * (prog.steps[k].k.lower - prog.steps[k].k.carry);
  return { draw, midCarry, ctx: c, SW, SH };
}
