// "If you want to run it for a week, run it for a week. If you want to host your app on it, leave it
// running and we don't do the 24 hour caps."
//
// One picture, readable from the first frame: the sandbox at work, and on the floor in front of it a
// week laid out as seven tiles, MON to SUN, with a gate after the first one: the 24-hour cap. A line of
// light, "now", moves along the week. It reaches the gate, the gate swings open and goes faint, and the
// light carries on; each day lights as it is passed, all the way to SUN. Then the screen changes from
// the training run to an app, visitors' requests start arriving along paths across the floor, the gate
// sinks away for good, and more days keep appearing past the end of the week.

import { THREE, COL, machine, monitor, box, cyl, at, path, surface, mesh } from '../kit3d.js';
import { world, el, place, project, camTrack } from './common.js';
import { trainer } from './trainer.js';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const PITCH = 1.95, X0 = -3.3, Z = 4.5, EXTRA = 6;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function uptime({ s, hud, renderer, A }) {
  const w = world(renderer, { shadow: 16 });
  const m = machine();
  w.scene.add(m.root);
  const mon = monitor();
  at(mon.root, 7.0, 0, -0.3); mon.root.rotation.y = -0.3;
  w.scene.add(mon.root);
  const tr = trainer(renderer, mon);

  const t0 = s.from, tWeek = A('run it for a week', -0.1), tHost = A('host your app', 0.3), tLeave = A('leave it running', 0), tCap = A("we don't", 0.1);
  const tileX = (i) => X0 + i * PITCH;
  // "now" starts inside Monday, meets the gate on "run it for a week", and is past Sunday before "host your app"
  const xGate = tileX(0) + PITCH / 2, xEnd = tileX(6) + PITCH * 0.62;
  const nowX = (t) => t < tWeek ? lerp(tileX(0) - 0.55, xGate - 0.12, EASE.smooth(clamp01((t - t0 + 0.4) / (tWeek - t0 + 0.4))))
    : lerp(xGate - 0.12, xEnd, EASE.smooth(clamp01((t - tWeek - 0.3) / Math.max(1.6, tHost - 0.15 - tWeek - 0.3))));

  // the week on the floor
  const tiles = Array.from({ length: 7 + EXTRA }, (_, i) => {
    const mat = surface(COL.faceDeep, { rough: 0.4, metal: 0.3 });
    mat.emissive.set(COL.lilac);
    const tile = at(box(PITCH - 0.22, 0.1, 1.25, { mat, r: 0.04 }), tileX(i), 0.05, Z);
    w.scene.add(tile);
    return { tile, mat, x: tileX(i), label: i < 7 ? el(hud, 'day', DAYS[i]) : null };
  });
  // "now": a line of light lying across the week, with a faint curtain standing on it
  const blade = mesh(new THREE.BoxGeometry(0.07, 0.07, 1.7), new THREE.MeshBasicMaterial({ color: new THREE.Color(COL.white).multiplyScalar(2.6), toneMapped: false }), false);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.8), new THREE.MeshBasicMaterial({ color: COL.lilac, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  sheet.rotation.y = Math.PI / 2;
  w.scene.add(blade, sheet);

  // the gate: two posts and a bar that swings up
  const gate = new THREE.Group(), gateMat = surface(COL.face, { rough: 0.4 });
  gateMat.transparent = true;
  const bar = new THREE.Group();
  bar.add(at(box(0.13, 0.13, 1.86, { mat: gateMat }), 0, 0, 0.93));
  for (let i = 0; i < 4; i++) bar.add(at(box(0.14, 0.14, 0.22, { face: COL.lilac, glow: 1.3 }), 0, 0, 0.3 + i * 0.44));
  gate.add(at(cyl(0.12, 1.0, { mat: gateMat }, 20), 0, 0.5, -0.93), at(cyl(0.12, 1.0, { mat: gateMat }, 20), 0, 0.5, 0.93), at(bar, 0, 0.92, -0.93));
  at(gate, xGate, 0, Z);
  w.scene.add(gate);
  const capLabel = el(hud, 'chip quiet', '24-hour cap');

  // visitors: requests arriving along paths across the floor
  const routes = [[-13, -9], [-6, -15], [3, -17], [12, -14], [17, -6], [-15, 2]].map(([x, z], n) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const p = i / 40; pts.push([lerp(x, -0.2, p), 0.12 + 2.6 * Math.sin(Math.PI * p) * 0.55 + 2.2 * p * p, lerp(z, -1.0, p)]); }
    const line = path(pts, { color: COL.lilac, lw: 1.8, dash: [0.22, 0.2], op: 0.42 });
    w.scene.add(line);
    const dots = [0, 1, 2].map(() => { const d = mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(COL.white).multiplyScalar(2.2), toneMapped: false }), false); w.scene.add(d); return d; });
    return { pts, line, dots, n };
  });

  // the app on the screen: a page, not words
  const c = tr.ctx, SW = tr.SW, SH = tr.SH;
  function app(a, t) {
    c.globalAlpha = a;
    c.fillStyle = '#f4f3ff'; c.fillRect(0, 0, SW, SH);
    c.fillStyle = '#e4e2fb'; c.fillRect(0, 0, SW, 64);
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(48,28,140,0.25)'; c.beginPath(); c.arc(32 + i * 24, 32, 6.5, 0, 7); c.fill(); }
    rr(c, 130, 14, 620, 36, 18); c.fillStyle = '#fff'; c.fill();
    c.font = '500 21px "Geist Mono"'; c.fillStyle = '#301c8c'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('your-app.com', 154, 33);
    rr(c, SW - 150, 14, 122, 36, 18); c.fillStyle = '#301c8c'; c.fill();
    c.fillStyle = '#9d9cf1'; c.beginPath(); c.arc(SW - 126, 32, 6.5, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '500 20px "Geist Mono"'; c.fillText('live', SW - 108, 33);
    // hero: headline bars, a button, a picture; then three cards
    c.fillStyle = '#301c8c'; rr(c, 72, 136, 470, 44, 10); c.fill(); rr(c, 72, 198, 350, 44, 10); c.fill();
    c.fillStyle = 'rgba(48,28,140,0.3)'; rr(c, 72, 276, 420, 16, 8); c.fill(); rr(c, 72, 306, 360, 16, 8); c.fill();
    c.fillStyle = '#9d9cf1'; rr(c, 72, 356, 190, 56, 28); c.fill();
    rr(c, 660, 120, 548, 310, 18); c.fillStyle = '#301c8c'; c.fill();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {      // the brand's cells, rippling slowly
      const lv = [0, 0.3, 0.52, 0.76, 1][Math.max(0, Math.min(4, Math.round(2 + 2 * Math.sin(i * 0.7 - j * 0.9 + t * 1.3))))];
      c.fillStyle = `rgba(255,255,255,${lv})`; c.fillRect(690 + i * 41, 146 + j * 66, 36, 60);
    }
    for (let i = 0; i < 3; i++) {
      rr(c, 72 + i * 384, 486, 360, 210, 16); c.fillStyle = '#fff'; c.fill();
      c.fillStyle = '#9d9cf1'; rr(c, 100 + i * 384, 514, 56, 56, 14); c.fill();
      c.fillStyle = 'rgba(48,28,140,0.75)'; rr(c, 100 + i * 384, 596, 220, 18, 9); c.fill();
      c.fillStyle = 'rgba(48,28,140,0.25)'; rr(c, 100 + i * 384, 632, 290, 14, 7); c.fill(); rr(c, 100 + i * 384, 658, 240, 14, 7); c.fill();
    }
    c.globalAlpha = 1;
    mon.refresh();
  }

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [2.4, 1.3, 2.4], d: 19.5, az: 0.1, el: 0.33 },
    { t: tWeek + 0.2, dur: Math.max(1.5, tHost - tWeek - 0.4), tgt: [4.6, 1.3, 2.4], d: 21, az: 0.2, el: 0.34 },   // along the week with the light
    { t: tHost - 0.6, dur: 1.5, tgt: [3.4, 1.9, 1.3], d: 19.5, az: 0.32, el: 0.25 },                              // up to the machine and its screen
    { t: tCap - 0.3, dur: 2.6, tgt: [5.2, 1.6, 1.6], d: 25, az: 0.44, el: 0.3 },                                  // back: the days keep coming
  ], 0.01);

  return (t) => {
    tr.draw({ tau: 0.6 + (t - t0), run: 0.62 + (t - t0) * 0.012, paused: 0, saved: 0, mark: 0 });
    const page = clamp01((t - tHost) / 0.35);
    if (page > 0) app(page, t);
    m.spin((t - t0) * 13);

    cam(t);
    const x = nowX(t);
    blade.visible = sheet.visible = t < tHost + 0.15;
    blade.position.set(x, 0.16, Z); sheet.position.set(x, 0.56, Z);
    tiles.forEach((d, i) => {
      // a day lights as "now" crosses it; the days after the week rise out of the floor one by one, for good
      const born = i < 7 ? -1 : tCap + 0.25 + (i - 7) * 0.32, up = i < 7 ? 1 : EASE.outQuint(clamp01((t - born) / 0.7));
      d.tile.visible = up > 0;
      d.tile.position.y = 0.05 - 0.4 * (1 - up);
      const lit = i < 7 ? EASE.smooth(clamp01((x - (d.x - PITCH / 2)) / PITCH)) : EASE.smooth(clamp01((t - born - 0.3) / 0.6));
      d.mat.emissiveIntensity = 0.06 + 0.95 * lit;
      d.lit = lit;
    });

    // the gate opens as the light reaches it, and is gone by "we don't do the 24 hour caps"
    const open = EASE.io(clamp01((t - tWeek + 0.15) / 0.7)), gone = EASE.smooth(clamp01((t - tCap) / 0.8));
    bar.rotation.x = -open * 1.45;
    gateMat.opacity = lerp(1, 0.4, open) * (1 - gone);
    gate.position.y = -1.3 * gone; gate.visible = gone < 1;

    routes.forEach((r) => {
      const a = clamp01((t - tHost - 0.25 - r.n * 0.14) / 0.6);
      r.line.visible = a > 0;
      r.dots.forEach((d, k) => {
        const p = (((t - tHost) * 0.42 + k / 3 + r.n * 0.17) % 1 + 1) % 1, i = p * 40, i0 = Math.floor(i), f = i - i0;
        const A0 = r.pts[i0], B0 = r.pts[Math.min(40, i0 + 1)];
        d.visible = a > 0.5 && p > 0.03 && p < 0.97;
        d.position.set(lerp(A0[0], B0[0], f), lerp(A0[1], B0[1], f), lerp(A0[2], B0[2], f));
      });
    });

    w.render();
    // labels go on after the picture, so they are placed with this frame's camera
    for (const d of tiles) if (d.label) { const [lx, ly] = project(w.cam, d.x, 0, Z + 1.0); place(d.label, lx, ly, 0.5 + 0.5 * d.lit); }
    const [cx, cy] = project(w.cam, xGate, 1.25, Z - 0.93);
    place(capLabel, cx - 96, cy - 66, clamp01((t - t0 - 0.1) / 0.3) * (1 - clamp01((t - tWeek - 0.6) / 0.4)), 0);
  };
}
