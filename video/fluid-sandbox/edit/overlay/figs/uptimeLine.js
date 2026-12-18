// "If you want to run it for a week, run it for a week. If you want to host your app on it, leave it
// running and we don't do the 24 hour caps."
//
// Study 1, past the line. The arm rides a track, laying a row of blocks beside it: one block, one step
// along. A line of light crosses the floor: the 24-hour limit. On the far track an outlined arm, somebody
// else's sandbox, has stopped at it with a block still in its hand, and its track ends there. Our arm
// sets its next block down past the line without slowing, and keeps going; the camera comes round ahead
// of it, so the row it has laid runs back into the distance and its own track runs on.

import { THREE, COL, arm, box, at, path, mesh, surface } from '../kit3d.js';
import { world, el, place, project, ghostify, pulseRing, camTrack } from './common.js';
import { cycle, ss, feeder, blocks, FEED_TOP, BLOCK, CY } from './armwork.js';

const PITCH = 0.72, PERIOD = 1.3, DECK = 0.34;
const ROW_Z = 2.0, FAR = -7.4;                         // the row lies this far in front of the track; the far track
const FEED = [-1.5, FEED_TOP + BLOCK / 2, 0], TO = [0.3, BLOCK / 2 - DECK + 0.01, ROW_Z], HOVER = 1.95;
const X_LINE = TO[0] + PITCH / 2, LAID = 13;           // the line falls between block 0 and block 1

/** A track with a carriage on it carrying the arm and its feeder. `to` is where the track ends. */
function rig(from, to) {
  const g = new THREE.Group(), len = to - from, mid = (from + to) / 2;
  g.add(at(box(len, 0.06, 1.5, { face: COL.faceDeep, rough: 0.9, metal: 0 }), mid, 0.03, 0));
  for (const z of [-0.5, 0.5]) g.add(at(box(len, 0.07, 0.09, { face: COL.mid, rough: 0.6, metal: 0.05 }), mid, 0.095, z));
  const car = new THREE.Group(), a = arm();
  car.add(at(box(3.3, 0.2, 1.62, { face: COL.faceDeep, r: 0.05 }), -0.62, DECK - 0.1, 0), at(box(3.34, 0.035, 1.66, { face: COL.lilac, glow: 0.7 }), -0.62, DECK - 0.18, 0));
  car.add(at(a.root, 0, DECK, 0), at(feeder(), FEED[0], DECK, 0));
  g.add(car);
  return { g, car, a };
}

export function uptimeLine({ s, hud, renderer, A }) {
  const w = world(renderer, { shadow: 17, floor: 80 });
  const t0 = s.from, tCross = A('run it for a week', 1.3), tCap = A("we don't", 0.1);
  const T0 = tCross - (1 + CY.lower) * PERIOD;        // cycle 1 sets its block down, past the line, on the second "run it for a week"

  const ours = rig(-34, 60);
  w.scene.add(ours.g);
  const pool = blocks(w.scene, LAID + 8);
  const rowX = (k) => k * PITCH + TO[0];

  // somebody else's sandbox: stopped at the line, mid-carry, for good
  const other = rig(-34, X_LINE - 0.06);
  other.g.position.z = FAR;
  const held = cycle(0.66, TO, FEED, TO, HOVER);
  other.car.position.x = (ss((0.66 - 0.04) / 0.7)) * PITCH - 0.0;
  other.a.pose(held.tip, 1);
  const theirs = new THREE.Group();
  for (let k = -LAID; k <= 0; k++) theirs.add(at(box(BLOCK, BLOCK, BLOCK, {}), rowX(k), BLOCK / 2, ROW_Z));
  theirs.add(at(box(BLOCK, BLOCK, BLOCK, {}), other.car.position.x + held.tip[0], DECK + held.tip[1], held.tip[2]));
  other.g.add(theirs);
  const ghost = ghostify(other.g, COL.lilac, 1.7);
  ghost.opacity = 0.42;
  w.scene.add(other.g);

  // the 24-hour limit: a line of light across both tracks, with a faint curtain standing on it
  const Z0 = FAR - 1.6, Z1 = ROW_Z + 1.5, zl = Z1 - Z0, zm = (Z0 + Z1) / 2;
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(COL.white).multiplyScalar(2.4), toneMapped: false, transparent: true });
  const line = at(mesh(new THREE.BoxGeometry(0.075, 0.05, zl), lineMat, false), X_LINE, 0.03, zm);
  const curtainMat = new THREE.MeshBasicMaterial({ color: COL.lilac, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false });
  const curtain = at(new THREE.Mesh(new THREE.PlaneGeometry(zl, 1.5), curtainMat), X_LINE, 0.75, zm);
  curtain.rotation.y = Math.PI / 2;
  w.scene.add(line, curtain);
  const label = el(hud, 'lab', '24-hour limit');
  const ring = pulseRing(w.scene, THREE, path, COL.lilac);

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [0.5, 1.2, -1.9], d: 19.5, az: 0.5, el: 0.34 },
    { t: t0 + 0.9, dur: 5.6, tgt: [2.3, 1.1, -2.0], d: 21.5, az: 0.9, el: 0.35 },      // round ahead of the arm: the row runs back, the track runs on
  ], 0.006);

  return (t) => {
    const u = (t - T0) / PERIOD, n = Math.floor(u), f = u - n;
    const c = cycle(f, TO, FEED, TO, HOVER);
    const cx = (n - 1 + ss((f - 0.04) / 0.7)) * PITCH;      // one step along per block, taken while it carries
    ours.car.position.x = cx;
    ours.a.pose(c.tip, c.grip);

    pool.forEach((b, i) => {
      const k = i - LAID;                                   // block k is laid in cycle k; the ones before the scene are already down
      b.visible = k <= n;
      if (k < n || (k === n && c.where === 'down')) b.position.set(rowX(k), BLOCK / 2 + 0.01, ROW_Z);
      else if (k === n && c.where === 'hand') b.position.set(cx + c.tip[0], DECK + c.tip[1], c.tip[2]);
      else if (k === n) b.position.set(cx + FEED[0], DECK + FEED[1] - (1 - ss(f / 0.2)) * BLOCK, 0);   // the next one rises out of the feeder
    });

    // the line stays lit until "we don't do the 24 hour caps", then it is simply gone
    const gone = EASE.smooth(clamp01((t - tCap) / 0.9));
    lineMat.opacity = 1 - gone; curtainMat.opacity = 0.17 * (1 - gone);
    line.visible = curtain.visible = gone < 1;
    ring(rowX(1), 0.03, ROW_Z, t, tCross + 0.02, 1.0, 0.35, 2.4);

    cam(t);
    w.render();
    const [lx, ly] = project(w.cam, X_LINE, 0, Z1 + 0.35);
    place(label, lx - 318, ly - 44, clamp01((t - t0 - 0.05) / 0.3) * (1 - gone), 0);
  };
}
