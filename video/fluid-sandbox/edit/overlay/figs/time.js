// "Take a snapshot before you try something risky. Take another a few steps later, you can always roll
// back to whichever one you want. It's like Git, but for your machine's memory, including the GPU state."
//
// The arm builds a tower. A snapshot is taken (a card with a picture of that exact moment drops onto the
// timeline). It starts placing blocks further and further off-centre, a second snapshot is taken, and the
// next block brings the tower down. The whole scene then runs backwards to the second snapshot, and again
// to the first. The timeline becomes a commit graph: each snapshot gets a hash, its RAM and its GPU
// memory, and a new branch grows from the first one as the arm carries on from there.

import { THREE, COL, arm, block, BLOCK, program, simulate, box, at, path } from '../kit3d.js';
import { world, el, place, camTrack, pulseRing } from './common.js';

const G = 13, RATE = 1.35;

export function time({ s, hud, renderer, A }) {
  const w = world(renderer);
  w.cam.setViewOffset(1920, 1080, 0, 215, 1920, 1080); // the scene sits in the upper part; the timeline goes below it
  const a = arm();
  w.scene.add(a.root);
  const src = [[2.9, 0.9], [2.9, 0.3], [2.9, -0.3], [3.45, 0.9], [3.45, 0.3], [3.45, -0.3]].map(([x, z]) => [x, BLOCK / 2 + 0.01, z]);
  const STACK = [-0.3, 2.9], lean = [0, 0, 0.13, 0.27, 0.46];
  const mk = (off) => program(src, [0, 1, 2, 3, 4].map((b) => ({ b, to: [STACK[0] + off[b], BLOCK / 2 + 0.01 + b * BLOCK, STACK[1]] })));
  const risky = mk(lean), careful = mk([0, 0, 0, 0, 0]);
  const blocks = src.map(() => { const b = block(); w.scene.add(b); return b; });
  w.scene.add(at(box(1.6, 0.02, 2.2, { wire: true, op: 0.6 }), 3.18, 0.01, 0.3), at(box(0.9, 0.02, 0.9, { wire: true, edge: COL.lilac }), STACK[0], 0.01, STACK[1]));
  const ring = pulseRing(w.scene, THREE, path, COL.lilac);

  // simulated time: forwards, then back to snapshot two, back to snapshot one, then forwards on a new branch
  const t0 = s.from, tS1 = A('Take a snapshot', 0.45), tS2 = A('Take another', 0.45), tWhich = A('whichever', 0.1),
    tGit = A("It's like", 0.05), tMem = A("machine's memory", -0.2), tGpu = A('including', 0.25);
  const R = (j) => risky.steps[j].k.open;
  const tauS1 = R(1) + 0.3, tau0 = tauS1 - (tS1 - t0) * RATE, tauS2 = tauS1 + (tS2 - tS1) * RATE;
  const tauC = R(4) + 0.1, tFall = tS2 + (tauC - tauS2) / RATE;                 // the fifth block lands and the tower goes
  // After the tower falls everything holds still for a beat (HOLD), then runs backwards to snapshot two,
  // holds again, and runs backwards to snapshot one. While it runs backwards a rewind mark is up, the
  // ground lightens and the playhead visibly scrubs left.
  const HOLD = 0.5, REW1 = 1.15, REW2 = 0.95;
  const tStop = tFall + 0.75, tauTop = tauS2 + (tStop - tS2) * RATE;      // the fall has finished; time stops here
  const tRoll = Math.max(A('roll back', -0.25), tStop + HOLD);            // first rewind starts
  const tWhich2 = Math.max(tWhich, tRoll + REW1 + 0.4);                   // second rewind starts
  const tNew = Math.max(tGit + 0.5, tWhich2 + REW2 + 0.3);
  const tauAt = (t) => t < tStop ? tau0 + (t - t0) * RATE
    : t < tRoll ? tauTop
    : t < tWhich2 ? lerp(tauTop, tauS2, EASE.io(clamp01((t - tRoll) / REW1)))
    : t < tNew ? lerp(tauS2, tauS1, EASE.io(clamp01((t - tWhich2) / REW2)))
    : tauS1 + (t - tNew) * RATE;
  const rewinding = (t) => Math.max(Math.sin(Math.PI * clamp01((t - tRoll) / REW1)) > 0 && t < tRoll + REW1 ? 1 : 0, t >= tWhich2 && t < tWhich2 + REW2 ? 1 : 0);

  function state(tau, prog) {
    const sim = simulate(prog, tau), rot = blocks.map(() => 0);
    const f = tau - tauC;
    if (prog === risky && f > 0) for (let j = 1; j <= 4; j++) { // the tower topples: each block is thrown a little further than the one below
      const y0 = BLOCK / 2 + 0.01 + j * BLOCK, T = Math.sqrt((2 * (y0 - BLOCK / 2)) / G), u = Math.min(f, T);
      sim.pos[j] = [STACK[0] + lean[j] + (0.9 + 0.6 * j) * u, Math.max(BLOCK / 2 + 0.01, y0 - 0.5 * G * f * f), STACK[1] + (j % 2 ? 0.32 : -0.28) * j * u];
      rot[j] = -Math.round((0.6 + 0.4 * j)) * (Math.PI / 2) * EASE.smooth(u / T);
    }
    a.pose(sim.tip, sim.grip);
    blocks.forEach((b, i) => { b.position.set(...sim.pos[i]); b.rotation.z = rot[i]; });
  }

  // a picture of the scene at a given moment, for the snapshot cards
  const thumbCam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
  thumbCam.position.set(7.6, 3.6, 9.6); thumbCam.lookAt(1.1, 1.3, 1.3);
  function picture(tau) {
    const TW = 480, TH = 270, rt = new THREE.WebGLRenderTarget(TW, TH, { samples: 4 }), buf = new Uint8Array(TW * TH * 4);
    const lines = [];
    w.scene.traverse((o) => { if (o.isLineSegments2 && !lines.includes(o.material)) lines.push(o.material); });
    state(tau, risky);
    lines.forEach((mt) => mt.resolution.set(TW * 1.6, TH * 1.6));
    renderer.setRenderTarget(rt); renderer.setClearColor(COL.ground, 1); renderer.render(w.scene, thumbCam);
    renderer.readRenderTargetPixels(rt, 0, 0, TW, TH, buf);
    renderer.setRenderTarget(null); lines.forEach((mt) => mt.resolution.set(1920, 1080)); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    const img = new ImageData(TW, TH), enc = (v) => { const c = v / 255; return 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); };
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { // the target is bottom-up and linear; the card wants top-down sRGB
      const i = ((TH - 1 - y) * TW + x) * 4, o = (y * TW + x) * 4;
      img.data[o] = enc(buf[i]); img.data[o + 1] = enc(buf[i + 1]); img.data[o + 2] = enc(buf[i + 2]); img.data[o + 3] = 255;
    }
    cv.getContext('2d').putImageData(img, 0, 0);
    return cv;
  }

  // the timeline and the snapshot cards
  const X0 = 250, X1 = 1670, TY = 842, X = (tau) => X0 + ((tau - tau0) / (tauTop + 0.6 - tau0)) * (X1 - X0);
  const svg = el(hud, 'tl', `<svg width="1920" height="1080"><path d="M${X0},${TY} H${X1}" stroke="#fff" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>` +
    `<path class="gone" stroke="#fff" stroke-opacity="0.5" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round" fill="none"/>` +
    `<path class="done" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    `<path class="branch" stroke="#9d9cf1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    `<circle class="head" r="13" fill="#9d9cf1"/></svg>`);
  const q = (c) => svg.querySelector(c), done = q('.done'), gone = q('.gone'), branch = q('.branch'), head = q('.head');
  const cells = Array.from({ length: 18 }, (_, i) => `<i style="opacity:${[0.3, 0.52, 0.76, 1][(i * 7 + 2) % 4]}"></i>`).join('');
  const bars = [100, 84, 100, 62].map((p, i) => `<i style="width:${p}%;opacity:${[1, 0.76, 0.52, 0.76][i]}"></i>`).join('');
  const snaps = [[tauS1, tS1, 'a1f3c9'], [tauS2, tS2, '7be204']].map(([tau, tt, id]) => {
    const card = el(hud, 'snap', `<div class="pic"></div><div class="mem"><div class="ram"><b>RAM</b>${bars}</div><div class="vram"><b>VRAM</b><span>${cells}</span></div></div>`);
    card.querySelector('.pic').appendChild(picture(tau));
    return { tau, tt, x: X(tau), card, mem: card.querySelector('.mem'), ram: card.querySelector('.ram'), vram: card.querySelector('.vram'),
      dot: el(hud, 'node'), pick: el(hud, 'pick'), id: el(hud, 'read', id) };
  });

  // the rewind mark: two left-pointing triangles and the word
  const mark = el(hud, 'rewind', `<svg width="74" height="44" viewBox="0 0 74 44"><g class="arrows"><path d="M34,2 L4,22 L34,42 Z M70,2 L40,22 L70,42 Z" fill="#9d9cf1"/></g></svg><span>rewind</span>`);
  const arrows = mark.querySelector('.arrows');

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [1.2, 1.5, 1.3], d: 15, az: 0.66, el: 0.2 },
    { t: tFall - 0.5, dur: 0.9, tgt: [0.9, 1.3, 2.4], d: 11.5, az: 0.5, el: 0.17 },   // in as the tower goes, and it stays in for the still beat
    { t: tRoll - 0.1, dur: 1.2, tgt: [1.2, 1.5, 1.3], d: 14.5, az: 0.62, el: 0.2 },
    { t: tGit - 0.2, dur: 1.5, tgt: [1.2, 1.9, 1.3], d: 16.5, az: 0.7, el: 0.24 },
  ]);

  return (t) => {
    const tau = tauAt(t), fresh = t >= tNew;
    state(tau, fresh ? careful : risky);
    // the rewind cue: the mark comes up during the still beat, so it is read before anything moves
    const cue1 = clamp01((t - (tRoll - HOLD + 0.1)) / 0.15) * (1 - clamp01((t - (tRoll + REW1)) / 0.15));
    const cue2 = clamp01((t - (tWhich2 - 0.3)) / 0.15) * (1 - clamp01((t - (tWhich2 + REW2)) / 0.15));
    const cue = Math.max(cue1, cue2), back = rewinding(t);
    w.bg = new THREE.Color(COL.ground).lerp(new THREE.Color(0x4a36b4), back * 0.55);
    place(mark, 960 - 150, 70, cue, 0, 0.92 + 0.08 * EASE.back(clamp01(cue)));
    arrows.style.transform = `translateX(${back ? -((t * 46) % 23).toFixed(1) : 0}px)`;
    ring(0, 0.02, 0, t, tS1, 0.9, 0.5, 6.5); ring(0, 0.02, 0, t, tS2, 0.9, 0.5, 6.5);
    cam(t);
    w.render();

    const far = t < tRoll ? tau : tauTop, x = fresh ? X(tauS1) + (X(tau) - X(tauS1)) : X(tau);
    done.setAttribute('d', `M${X0},${TY} H${(fresh ? X(tauS1) : X(tau)).toFixed(1)}`);
    gone.setAttribute('d', t >= tRoll ? `M${(fresh ? X(tauS1) : X(tau)).toFixed(1)},${TY} H${X(far).toFixed(1)}` : '');
    // the new branch leaves the first snapshot, drops below the old line and runs on
    const bx = X(tauS1), by = TY + 46, bl = Math.max(0, x - bx);
    branch.setAttribute('d', fresh ? `M${bx},${TY} C${bx + 30},${TY} ${bx + 34},${by} ${bx + 70},${by} H${(bx + 70 + bl).toFixed(1)}` : '');
    head.setAttribute('cx', (fresh ? bx + 70 + bl : x).toFixed(1)); head.setAttribute('cy', fresh ? by : TY);
    snaps.forEach((sn, i) => {
      const pop = EASE.back(clamp01((t - sn.tt) / 0.4)), on = clamp01((t - sn.tt) / 0.12);
      const picked = i === 1 ? clamp01((t - (tRoll + REW1 - 0.1)) / 0.2) * (1 - clamp01((t - tWhich2) / 0.2)) : clamp01((t - (tWhich2 + REW2 - 0.1)) / 0.2);
      place(sn.dot, sn.x - 16, TY - 16, on, 0, 0.4 + 0.6 * pop);
      place(sn.pick, sn.x - 30, TY - 30, picked, 0, 1 + 0.06 * Math.sin(t * 6));
      place(sn.id, sn.x - 54, TY + 68, clamp01((t - tGit - i * 0.12) / 0.3) * 0.85);
      // the card grows to show what a snapshot holds: RAM, then the GPU's memory
      const mem = EASE.outQuint(clamp01((t - tMem - i * 0.12) / 0.6));
      sn.mem.style.height = `${(86 * mem).toFixed(1)}px`; sn.mem.style.opacity = mem.toFixed(3);
      sn.ram.style.opacity = clamp01((t - tMem - 0.15 - i * 0.12) / 0.3).toFixed(3);
      sn.vram.style.opacity = clamp01((t - tGpu - i * 0.12) / 0.3).toFixed(3);
      place(sn.card, sn.x - 132, TY - 208 - 86 * mem, on, (1 - EASE.outQuint(clamp01((t - sn.tt) / 0.5))) * -40);
    });
  };
}
