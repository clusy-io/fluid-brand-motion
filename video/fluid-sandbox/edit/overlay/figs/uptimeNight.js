// "If you want to run it for a week, run it for a week. If you want to host your app on it, leave it
// running and we don't do the 24 hour caps."
//
// Two arms side by side: other sandboxes on the left, greyed, and a Fluid Sandbox on the right. Above
// them a sun and a moon go round. The left arm stacks a plain tower; ours works faster and is building
// a pyramid. When the sun has gone over once and the moon after it, 24 hours, the left arm stops where
// it is, its lights go out and it sinks to the floor. The sun and moon go round twice more, and ours
// keeps laying blocks through both nights until the pyramid is finished and its top block is set.

import { THREE, COL, arm, box, at } from '../kit3d.js';
import { world, el, place, project, camTrack } from './common.js';
import { cycle, swing, ss, feeder, blocks, FEED_TOP, BLOCK, CY } from './armwork.js';

const GAP = 4.7, P_OTHER = 1.2, P_OURS = 0.82;
const FEED = [-1.6, FEED_TOP + BLOCK / 2, 1.3];
const top = (n) => BLOCK / 2 + 0.01 + n * BLOCK;
// theirs: a tower. ours: a pyramid five blocks wide, laid row by row
const STACK = [1.9, 0.7], tower = (n) => [STACK[0], top(n), STACK[1]], hov = (n) => Math.max(2.3, top(n) + 0.85);
const BASE = 5, STEP = BLOCK * 1.035, WALL = [0.72, 1.95], COUNT = BASE * (BASE + 1) / 2, HOVER = 3.0, REST = [1.5, 3.3, 0.5];
const brick = (k) => { let r = 0, i = k; while (i >= BASE - r) { i -= BASE - r; r++; } return [WALL[0] + (i + r / 2) * STEP, top(r), WALL[1]]; };
const LIMP = [1.0, 0.34, 2.5];

function station(scene, x, colour) {
  const g = new THREE.Group(), a = arm();
  g.add(a.root, at(feeder(), FEED[0], 0, FEED[2]));
  g.add(at(box(6.6, 0.02, 5.6, { wire: true, op: 0.5, lw: 1.8 }), 0.2, 0.01, 0.9));
  g.position.x = x;
  scene.add(g);
  const lamp = new THREE.PointLight(0xdcdcff, 0, 13, 1.6);
  lamp.position.set(x + 0.4, 7.2, 3.0);
  scene.add(lamp);
  return { g, a, lamp, pool: blocks(g, COUNT, colour) };
}

// The sky: a sun and a moon at opposite ends of one wheel, seen above a horizon line. Once round is 24 hours.
const SKY = { x: 960, y: 268, r: 176 };
function sky(hud) {
  const rays = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<line x1="${(31 * c).toFixed(2)}" y1="${(31 * s).toFixed(2)}" x2="${(41 * c).toFixed(2)}" y2="${(41 * s).toFixed(2)}"/>`; }).join('');
  const node = el(hud, 'sky', `<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none">
    <defs><clipPath id="sky-above"><rect x="0" y="0" width="1920" height="${SKY.y}"/></clipPath>
      <mask id="sky-moon"><circle r="23" fill="#fff"/><circle cx="11" cy="-8" r="19" fill="#000"/></mask></defs>
    <path d="M ${SKY.x - SKY.r} ${SKY.y} A ${SKY.r} ${SKY.r} 0 0 1 ${SKY.x + SKY.r} ${SKY.y}" stroke="#fff" stroke-opacity="0.3" stroke-width="2.5" stroke-dasharray="2 12" stroke-linecap="round"/>
    <line x1="${SKY.x - SKY.r - 56}" y1="${SKY.y}" x2="${SKY.x + SKY.r + 56}" y2="${SKY.y}" stroke="#fff" stroke-opacity="0.4" stroke-width="2.5" stroke-linecap="round"/>
    <g clip-path="url(#sky-above)">
      <g data-k="sun"><circle r="21" fill="#fff"/><g stroke="#fff" stroke-width="4.5" stroke-linecap="round">${rays}</g></g>
      <g data-k="moon"><circle r="23" fill="#fff" mask="url(#sky-moon)"/></g>
    </g></svg>`);
  const sun = node.querySelector('[data-k=sun]'), moon = node.querySelector('[data-k=moon]');
  const put = (n, a) => {
    const up = Math.sin(a);
    n.setAttribute('transform', `translate(${(SKY.x - SKY.r * Math.cos(a)).toFixed(2)} ${(SKY.y - SKY.r * up).toFixed(2)})`);
    n.setAttribute('opacity', clamp01((up + 0.02) / 0.2).toFixed(3));
  };
  /** phi: 0 at sunrise, pi at sunset, 2 pi a day later. */
  return (phi, a) => { node.style.opacity = a.toFixed(3); put(sun, phi); put(moon, phi + Math.PI); };
}

export function uptimeNight({ s, hud, renderer, A }) {
  const w = world(renderer, { shadow: 13, floor: 130, hazeFar: 3.4 });
  const ours = station(w.scene, GAP, (i) => (i === COUNT - 1 ? { edge: COL.lilac } : {}));
  const other = station(w.scene, -GAP);
  other.g.add(at(box(1.0, 0.02, 1.0, { wire: true, edge: COL.lilac }), STACK[0], 0.01, STACK[1]));

  // the other sandbox is greyed from the start, and has its own materials so its lights can go out
  const greyed = [];
  other.g.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    o.material = o.material.clone();
    o.material.color.lerp(new THREE.Color(0x6a66a6), 0.62);
    greyed.push({ m: o.material, glow: o.material.emissiveIntensity, color: o.material.color.clone() });
  });

  // time: the scene opens an hour after sunrise; the left sandbox stops when the sun comes up again
  const t0 = s.from, tStop = A('run it for a week', 1.6), DAY = (tStop - t0) * 24 / 23;
  const phiAt = (t) => (Math.PI / 12) * (1 + (t - t0) * 24 / DAY);
  const T_OTHER = tStop - 0.1 - (1 + CY.open) * P_OTHER, tFreeze = T_OTHER + 2 * P_OTHER;      // its fourth block is down just before the stop
  const tDone = s.to - 0.5, T_OURS = tDone - (COUNT - 1 + CY.open) * P_OURS;                    // our last block is the top of the pyramid

  const dial = sky(hud);
  const them = el(hud, 'lab', 'Other sandboxes');
  const us = el(hud, 'lab', `<img src="${LOGO.lockupWhite}" alt="" style="display:inline-block; height:39px; margin-right:13px; vertical-align:-4px">Sandbox`);
  const stopped = el(hud, 'chip', 'Stopped after 24 hours');
  const keyHome = w.lamp.key.position.clone();

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [0.3, 1.95, 0.8], d: 20.5, az: 0.1, el: 0.22 },
    { t: tStop + 0.6, dur: 4.0, tgt: [0.9, 2.0, 0.8], d: 19.6, az: 0.18, el: 0.21 },      // drifting towards the one still working
  ], 0.006);

  /** A station doing its work at time t: which block, and where every block is. */
  const work = (st, t, T, period, spot, hover, first = 0) => {
    const u = (t - T) / period, n = Math.floor(u) + first, f = u - Math.floor(u);   // `first`: how many blocks were down before cycle 0
    const c = cycle(f, spot(Math.max(0, n - 1)), FEED, spot(Math.max(0, n)), hover(n), hover(n - 1));
    st.pool.forEach((b, i) => {
      b.visible = i <= n;
      if (i < n || c.where === 'down') b.position.set(...spot(i));
      else if (c.where === 'hand') b.position.set(...c.tip);
      else b.position.set(FEED[0], FEED[1] - (1 - ss(f / 0.2)) * BLOCK, FEED[2]);
    });
    return { ...c, n };
  };

  return (t) => {
    // ours: block after block, then it lifts clear of the finished pyramid
    const c = work(ours, Math.min(t, T_OURS + COUNT * P_OURS - 0.001), T_OURS, P_OURS, (k) => brick(Math.min(k, COUNT - 1)), () => HOVER);
    const after = clamp01((t - (T_OURS + COUNT * P_OURS)) / 0.7);
    ours.a.pose(after > 0 ? swing(c.tip, REST, ss(after)) : c.tip, c.grip);

    // the other one: the same kind of work until its 24 hours are up, a beat where it just stops, then it sinks to the floor
    const d = work(other, Math.min(t, tFreeze - 0.001), T_OTHER, P_OTHER, tower, hov, 2);
    other.pool.forEach((b, i) => { if (i > 3) b.visible = false; });          // no fifth block ever comes
    const fall = clamp01((t - tStop - 0.3) / 0.95), settle = fall >= 1 ? 0.1 * Math.sin(Math.PI * clamp01((t - tStop - 1.25) / 0.3)) : 0;
    const tip = swing(d.tip, LIMP, fall * fall);
    tip[1] += settle;
    other.a.pose(tip, 0);
    const out = EASE.smooth(clamp01((t - tStop) / 0.35));
    for (const g of greyed) { g.m.emissiveIntensity = g.glow * (1 - out); g.m.color.copy(g.color).multiplyScalar(1 - 0.22 * out); }

    // day and night follow the sun; each working sandbox has its own light after dark
    const phi = phiAt(t), night = 1 - EASE.smooth(clamp01((Math.sin(phi) + 0.25) / 0.5));
    w.bg = new THREE.Color(COL.ground).lerp(new THREE.Color(0x120a44), 0.74 * night);
    w.lamp.key.intensity = 1.42 * (1 - 0.7 * night); w.lamp.fill.intensity = 1 - 0.5 * night; w.lamp.rim.intensity = 2 * (1 - 0.4 * night);
    const turn = -0.5 * Math.cos(phi);
    w.lamp.key.position.set(keyHome.x * Math.cos(turn) - keyHome.z * Math.sin(turn), keyHome.y, keyHome.x * Math.sin(turn) + keyHome.z * Math.cos(turn));
    ours.lamp.intensity = 18 * night; other.lamp.intensity = 9 * night * (1 - out);

    cam(t);
    w.render();
    const a = clamp01((t - t0 - 0.05) / 0.3);
    dial(phi, a);
    const [x1, y1] = project(w.cam, -GAP + 0.2, 0, 4.25), [x2, y2] = project(w.cam, GAP + 0.2, 0, 4.25);
    place(them, x1 - them.offsetWidth / 2, y1 + 4, a * (1 - 0.3 * out), 0);
    place(us, x2 - us.offsetWidth / 2, y2 + 4, a, 0);
    const [x3, y3] = project(w.cam, -GAP + 0.5, 5.15, 0.6), sa = clamp01((t - tStop - 0.15) / 0.3);
    place(stopped, x3 - stopped.offsetWidth / 2, y3, sa, (1 - EASE.outQuint(clamp01((t - tStop - 0.15) / 0.5))) * 14);
  };
}
