// "If you want to run it for a week, run it for a week. If you want to host your app on it, leave it
// running and we don't do the 24 hour caps."
//
// Study 2, the arm removes the timer. The sandbox is running, the arm beside it is stacking blocks, and
// clipped to the machine's side is a timer: a 24-hour countdown with very little left on it. The arm
// finishes its block, reaches over, takes the timer by its handle, pulls it off the machine, carries it
// well away and stands it on the floor, where it goes dark. Then it goes back to its work. The machine
// never changes: fans turning, lights on.

import { THREE, COL, machine, arm, box, cyl, at, mesh, surface } from '../kit3d.js';
import { world, el, place, project, camTrack } from './common.js';
import { cycle, swing, ss, feeder, blocks, FEED_TOP, BLOCK } from './armwork.js';

const BASE = [5.7, 0, 1.5];                                  // where the arm stands
const FEED = [1.9, FEED_TOP + BLOCK / 2, -1.5], STACK = [1.75, 1.55], PERIOD = 1.3;
const R = 0.8, GRIP_Y = R + 0.2;                             // the timer's radius; its handle, above its centre
const CLIP = [3.6, 2.15, 0.55], SPOT = [9.5, R + 0.11, 2.3]; // the timer's centre: on the machine, then on the floor
const local = (p, dy = 0) => [p[0] - BASE[0], p[1] + dy, p[2] - BASE[2]];

function timer() {
  const g = new THREE.Group(), dark = { face: COL.faceDeep };
  const body = cyl(R, 0.2, dark, 56); body.rotation.x = Math.PI / 2; g.add(body);
  const bezel = mesh(new THREE.TorusGeometry(R, 0.04, 12, 72), surface(COL.face, { rough: 0.4 }), false); bezel.position.z = 0.1; g.add(bezel);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  g.add(at(new THREE.Mesh(new THREE.CircleGeometry(R - 0.05, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 0, 0.104));
  g.add(at(box(0.56, 0.12, 0.2, { r: 0.05 }), 0, GRIP_Y, 0), at(box(0.08, 0.2, 0.14, dark), -0.22, R + 0.08, 0), at(box(0.08, 0.2, 0.14, dark), 0.22, R + 0.08, 0));   // handle
  g.add(at(box(1.0, 0.1, 0.56, dark), 0, -R - 0.05, 0));                                                    // foot
  g.add(at(box(0.44, 0.24, 0.22, dark), -R - 0.2, 0, 0));                                                   // the clip that held it to the machine
  const c = canvas.getContext('2d');
  /** left: how much of the 24 hours remains (0..1); on: 1 lit, 0 dark. */
  const face = (left, on) => {
    c.fillStyle = '#0d0a2e'; c.fillRect(0, 0, 512, 512);
    c.lineCap = 'butt';
    for (let i = 0; i < 24; i++) {                                                                           // one mark per hour
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2, r0 = i % 6 === 0 ? 196 : 210;
      c.strokeStyle = `rgba(255,255,255,${0.16 + 0.2 * on})`; c.lineWidth = i % 6 === 0 ? 6 : 3;
      c.beginPath(); c.moveTo(256 + r0 * Math.cos(a), 256 + r0 * Math.sin(a)); c.lineTo(256 + 232 * Math.cos(a), 256 + 232 * Math.sin(a)); c.stroke();
    }
    c.strokeStyle = 'rgba(157,156,241,0.16)'; c.lineWidth = 30; c.beginPath(); c.arc(256, 256, 164, 0, 7); c.stroke();
    if (on > 0.01) {                                                                                         // what is left, running down to the top
      c.strokeStyle = `rgba(255,255,255,${on})`; c.lineCap = 'round';
      c.beginPath(); c.arc(256, 256, 164, -Math.PI / 2 - left * Math.PI * 2, -Math.PI / 2); c.stroke();
    }
    c.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * on})`; c.font = '600 112px "Geist Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('24h', 256, 264);
    tex.needsUpdate = true;
  };
  return { g, face };
}

export function uptimeTimer({ s, hud, renderer, A }) {
  const w = world(renderer, { shadow: 14 });
  const m = machine();
  w.scene.add(m.root);
  const a = arm();
  at(a.root, ...BASE);
  w.scene.add(a.root, at(feeder(), BASE[0] + FEED[0], 0, BASE[2] + FEED[2]));
  w.scene.add(at(box(1.0, 0.02, 1.0, { wire: true, edge: COL.lilac }), BASE[0] + STACK[0], 0.01, BASE[2] + STACK[1]));
  const socket = surface(COL.lilac, { glow: 1.6 });
  w.scene.add(at(box(0.05, 0.4, 0.36, { mat: socket }), 2.4, CLIP[1], CLIP[2]));
  const tm = timer();
  w.scene.add(tm.g);
  const pool = blocks(w.scene, 8);
  const label = el(hud, 'lab', '24-hour limit');

  // the take: one block, the timer, then block after block
  const t0 = s.from, tGrab = A('run it for a week', 0.8), tOff = tGrab + 0.15, tDown = tGrab + 1.85, tFree = tGrab + 1.97, tBack = tGrab + 2.22, tWork = tGrab - 1.05;
  const top = (n) => BLOCK / 2 + 0.01 + n * BLOCK, to = (n) => [STACK[0], top(n), STACK[1]], hov = (n) => Math.max(2.3, top(n) + 1.0);
  const H1 = local(CLIP, GRIP_Y), H2 = local(SPOT, GRIP_Y), OUT = [H1[0] + 0.5, H1[1] + 0.04, H1[2]], HIGH = 3.72;
  const keys = [
    [tWork, [STACK[0], hov(2), STACK[1]]], [tGrab - 0.3, [H1[0], HIGH, H1[2]]], [tGrab, H1], [tOff, H1],
    [tGrab + 0.42, OUT], [tGrab + 0.72, [OUT[0], HIGH, OUT[2]]], [tGrab + 1.5, [H2[0], 3.0, H2[2]]], [tDown, H2], [tFree, H2], [tBack, [H2[0], hov(3), H2[2]]],
  ];
  const reach = (t) => { for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return swing(keys[i - 1][1], keys[i][1], ss((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [4.3, 1.75, 0.6], d: 17, az: 0.3, el: 0.16 },
    { t: t0 + 0.2, dur: 4.0, tgt: [4.7, 1.6, 0.8], d: 19.5, az: 0.2, el: 0.18 },       // out, to follow the timer away from the machine
    { t: tBack + 0.6, dur: 3.4, tgt: [4.6, 1.65, 0.8], d: 18.8, az: 0.24, el: 0.17 },
  ], 0.008);

  return (t) => {
    // which block is being stacked: #2 before the timer, #3 onwards after it
    let tip, grip, n, c = null;
    if (t < tWork) { n = 2; c = cycle((t - (tWork - PERIOD)) / PERIOD, to(1), FEED, to(2), hov(2), hov(2)); }
    else if (t < tBack) { n = 2; tip = reach(t); grip = t < tGrab ? 0 : t < tOff ? ss((t - tGrab) / 0.15) : t < tDown ? 1 : 1 - ss((t - tDown) / 0.12); }
    else { const u = (t - tBack) / PERIOD, k = Math.floor(u); n = 3 + k; c = cycle(u - k, k ? to(n - 1) : H2, FEED, to(n), hov(n), k ? hov(n - 1) : hov(3)); }
    if (c) { tip = c.tip; grip = c.grip; }
    a.pose(tip, grip);
    pool.forEach((b, i) => {
      const f = c ? (t < tWork ? (t - (tWork - PERIOD)) / PERIOD : ((t - tBack) / PERIOD) % 1) : 1;
      b.visible = i < n || (i === n && (c !== null || t >= tWork));
      if (i < n || !c || c.where === 'down') b.position.set(BASE[0] + STACK[0], top(i), BASE[2] + STACK[1]);
      else if (c.where === 'hand') b.position.set(BASE[0] + c.tip[0], c.tip[1], BASE[2] + c.tip[2]);
      else b.position.set(BASE[0] + FEED[0], FEED[1] - (1 - ss(f / 0.2)) * BLOCK, BASE[2] + FEED[2]);
    });

    // the timer: on the machine, in the hand, on the floor
    const inHand = t >= tOff && t < tDown + 0.06;
    const p = t < tOff ? CLIP : inHand ? [BASE[0] + tip[0], tip[1] - GRIP_Y, BASE[2] + tip[2]] : SPOT;
    tm.g.position.set(...p);
    const left = lerp(0.2, 0.045, clamp01((Math.min(t, tOff) - (t0 - 0.5)) / (tOff - t0 + 0.5)));
    tm.face(left, 1 - EASE.smooth(clamp01((t - tDown - 0.1) / 0.5)));
    socket.emissiveIntensity = 1.6 * (1 - EASE.smooth(clamp01((t - tOff) / 0.4)));

    m.spin((t - t0) * 13);
    cam(t);
    w.render();
    const [lx, ly] = project(w.cam, CLIP[0], 0, CLIP[2] + 2.9);
    place(label, lx - 132, ly - 20, clamp01((t - t0 - 0.05) / 0.3) * (1 - clamp01((t - tGrab + 0.25) / 0.3)), 0);
  };
}
