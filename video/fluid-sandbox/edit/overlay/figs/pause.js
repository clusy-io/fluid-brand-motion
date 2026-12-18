// "Our GPU snapshotting saves the state, so if you're halfway through a run and you're done for the
// night, just pause it, come back whenever you want, hit resume, and your program picks up right where
// you left it."
//
// The sandbox is training the arm: its monitor shows the run, its fans turn, its lights are on. On
// "saves the state" a scan passes over the GPU and the run's GPU memory is marked saved. On "done for
// the night" the room goes dark. On "pause it" the run is paused the way a player pauses: the picture
// holds, dims, and a pause mark comes up; the GPU stays where it is, its fans wind down and its lights
// go out. The light comes back round (morning). On "hit resume" a play mark comes up, the fans and
// lights return and the arm carries on from the very same pose; the progress bar is pinned where it
// stopped.

import { THREE, COL, machine, monitor, at } from '../kit3d.js';
import { world, el, place, project, camTrack } from './common.js';
import { trainer } from './trainer.js';

export function pause({ s, hud, renderer, A }) {
  const w = world(renderer);
  const m = machine();
  w.scene.add(m.root);
  const mon = monitor();
  at(mon.root, 7.0, 0, -0.3); mon.root.rotation.y = -0.3;
  w.scene.add(mon.root);
  const tr = trainer(renderer, mon);

  const t0 = s.from, tSave = A('saves the state', -0.2), tNight = A('done for the night', -0.15), tPause = A('just pause it', 0.28),
    tBack = A('come back', 0.05), tResume = A('hit resume', 0.3), tWhere = A('right where', -0.05);
  const SPIN_DOWN = 1.5, SPIN_UP = 0.9, OMEGA = 13;

  // simulated time runs, holds from pause to resume, then runs on from the same value
  const live = (t) => (t < tPause ? t - t0 : t < tResume ? tPause - t0 : tPause - t0 + (t - tResume));
  const freezeAt = tr.midCarry(2), tau0 = freezeAt - (tPause - t0);
  // fan angle: full speed, winding down to a stop after the pause, back up after resume
  const turned = (t) => {
    let a = Math.min(t, tPause) - t0;
    if (t > tPause) { const d = Math.min(t - tPause, SPIN_DOWN); a += d - (d * d) / (2 * SPIN_DOWN); }
    if (t > tResume) { const e = t - tResume; a += e < SPIN_UP ? (e * e) / (2 * SPIN_UP) : SPIN_UP / 2 + (e - SPIN_UP); }
    return a * OMEGA;
  };

  // the scan that reads the GPU's state
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(COL.lilac).multiplyScalar(2.4), transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  scan.rotation.y = Math.PI / 2;
  w.scene.add(scan);

  const saved = el(hud, 'chip', 'GPU state saved'), off = el(hud, 'chip quiet', '<b></b>Paused. GPU not billed');
  const keyHome = w.lamp.key.position.clone();
  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [3.3, 2.5, 0], d: 19.5, az: 0.4, el: 0.17 },
    { t: tSave - 0.5, dur: 1.2, tgt: [1.6, 2.2, 0.2], d: 14.5, az: 0.46, el: 0.15 },        // towards the GPU for the scan
    { t: tNight - 0.4, dur: 1.5, tgt: [3.7, 2.7, 0], d: 13.4, az: 0.16, el: 0.11 },        // screen and machine together, for the pause
    { t: tResume + 0.6, dur: 2.2, tgt: [3.4, 2.5, 0], d: 17.5, az: 0.3, el: 0.16 },
  ], 0.012);

  return (t) => {
    const isPaused = t >= tPause && t < tResume;
    const hold = clamp01((t - tPause) / 0.25) * (1 - clamp01((t - tResume) / 0.3));
    const pop = (from) => 0.82 + 0.18 * EASE.back(clamp01((t - from) / 0.32));
    const osd = isPaused ? { kind: 'pause', a: clamp01((t - tPause) / 0.1), s: pop(tPause) }
      : t >= tResume ? { kind: 'play', a: clamp01((t - tResume) / 0.08) * (1 - clamp01((t - tResume - 0.55) / 0.35)), s: pop(tResume) } : null;
    const u = live(t);
    tr.draw({ tau: tau0 + u, run: 0.5 + (u - (tPause - t0)) * 0.011, paused: hold, osd,
      saved: clamp01((t - tSave - 0.75) / 0.3), mark: clamp01((t - tWhere) / 0.3), markAt: 0.5 });

    m.spin(turned(t));
    m.live(1 - EASE.smooth(clamp01((t - tPause - 0.15) / 0.9)) * (1 - EASE.smooth(clamp01((t - tResume) / 0.5))));

    const sweep = clamp01((t - tSave) / 0.9);
    scan.visible = sweep > 0 && sweep < 1;
    scan.position.set(lerp(-2.1, 1.8, EASE.smooth(sweep)), 1.84, 0.62);

    // night, then morning: the room darkens, and while it is paused the light swings round
    const night = EASE.smooth(clamp01((t - tNight) / 1.6)) * (1 - EASE.smooth(clamp01((t - tBack - 0.1) / 1.7)));
    w.bg = new THREE.Color(COL.ground).lerp(new THREE.Color(0x150b4c), 0.8 * night);
    w.lamp.key.intensity = 1.42 * (1 - 0.72 * night); w.lamp.fill.intensity = 1 - 0.5 * night; w.lamp.rim.intensity = 2 * (1 - 0.3 * night);
    const turn = 0.9 * EASE.smooth(clamp01((t - tPause) / Math.max(0.1, tResume - tPause)));
    w.lamp.key.position.set(keyHome.x * Math.cos(turn) - keyHome.z * Math.sin(turn), keyHome.y, keyHome.x * Math.sin(turn) + keyHome.z * Math.cos(turn));

    cam(t);
    w.render();

    const [gx, gy] = project(w.cam, -0.15, 2.75, 0.6);
    const sa = clamp01((t - tSave - 0.8) / 0.25) * (1 - clamp01((t - tNight + 0.3) / 0.3));
    place(saved, gx - 130, gy - 30, sa, (1 - EASE.outQuint(clamp01((t - tSave - 0.8) / 0.5))) * 14);
    const [mx, my] = project(w.cam, -0.15, 5.25, 0.6);
    const oa = clamp01((t - tPause - 0.5) / 0.3) * (1 - clamp01((t - (tResume - 0.2)) / 0.2));
    place(off, mx - 190, my - 30, oa, (1 - EASE.outQuint(clamp01((t - tPause - 0.5) / 0.5))) * 14);
  };
}
