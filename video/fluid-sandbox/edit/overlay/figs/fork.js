// "This is really cool for simulation, when you finally hit the conditions you care about and now you
// want to test a bunch of different scenarios, fork it right there into as many sandboxes as you want.
// Every one of them starts from the exact same point."
//
// One sandbox: the arm misses the part once, then finally grasps it (the condition). Dotted paths fan out:
// the scenarios worth trying. On "fork it right there" the sandbox splits into nine, then twenty-five,
// every arm frozen in the identical pose as the camera pulls back over the wall of them. On "the exact
// same point" all of them pulse together, then each one plays a different continuation.

import { THREE, COL, arm, block, BLOCK, box, cyl, at, path } from '../kit3d.js';
import { world, camTrack } from './common.js';

const S = 9.2, HOVER = 2.3;                       // sandbox tile pitch; carry height
const PART = [2.7, 0.62, 0.7];                    // where the part sits, on a pedestal
const ss = (p) => { p = clamp01(p); return p * p * p * (p * (p * 6 - 15) + 10); };
const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);
const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Value of a keyframed track at time t. keys: [[t, value], ...]; eased between neighbours. */
const track = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ss((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};

function sandbox() {
  const g = new THREE.Group(), a = arm();
  g.add(a.root);
  g.add(box(S - 1.2, 0.02, S - 1.2, { wire: true, op: 0.75, lw: 2 }));
  g.add(at(cyl(0.34, 0.4, {}, 20), PART[0], 0.2, PART[2]));
  const part = block({ edge: COL.lilac, lw: 2.8 });
  g.add(part);
  const glow = box(S - 1.2, 0.02, S - 1.2, { wire: true, edge: COL.lilac, lw: 3.2 });
  g.add(glow);
  return { g, a, part, glow };
}

export function fork({ s, hud, renderer, A }) {
  const w = world(renderer, { floor: 110 });
  const t0 = s.from, tHit = A('you care about', 0.05), tGhost = A('and now you want', 0.1), tFork = A('fork it right', 0.1),
    tMany = A('as many', -0.1), tSame = A('every one of them', 0.15), tPlay = tSame + 0.85;

  // the original's take: a miss, then the grasp at tHit, then it lifts the part and holds
  const miss = [1.9, 0.62, 1.7], home = [2.1, HOVER, -0.4], HOLD = [PART[0], HOVER, PART[2]];
  const tipKeys = [
    [t0 - 0.4, home], [t0 + 0.5, [miss[0], HOVER, miss[2]]], [t0 + 0.85, miss], [t0 + 1.2, miss], [t0 + 1.6, [miss[0], HOVER, miss[2]]],
    [tHit - 0.75, [PART[0], HOVER, PART[2]]], [tHit - 0.3, PART], [tHit + 0.25, PART], [tHit + 0.75, HOLD],
  ];
  const gripKeys = [[t0, [0]], [t0 + 0.85, [0]], [t0 + 1.02, [1]], [t0 + 1.2, [1]], [t0 + 1.4, [0]], [tHit - 0.3, [0]], [tHit, [1]]];

  // 25 sandboxes on a 5 x 5 grid; index 0 is the original, in the middle
  const cells = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) cells.push({ i, j, ring: Math.max(Math.abs(i), Math.abs(j)) });
  cells.sort((a, b) => a.ring - b.ring);
  const boxes = cells.map((c, k) => {
    const sb = sandbox();
    w.scene.add(sb.g);
    // what this copy tries after the fork: where it takes the part, how high it lets go, whether it throws it
    const ang = -1.2 + hash(k, 1) * 3.6, rad = 1.7 + hash(k, 2) * 1.8;
    const dest = [rad * Math.cos(ang), BLOCK / 2 + 0.01, rad * Math.sin(ang)];
    return { ...c, ...sb, k, dest, drop: hash(k, 3) < 0.45 ? 0.3 + hash(k, 4) * 1.6 : 0, toss: hash(k, 5) < 0.3 ? [(hash(k, 6) - 0.5) * 5, (hash(k, 7) - 0.5) * 5] : [0, 0], pace: 0.75 + hash(k, 8) * 0.7 };
  });

  // the scenarios, drawn as dotted arcs from the held part, before the fork
  const ghosts = [3, 7, 11, 14, 18, 21].map((k) => {
    const d = boxes[k].dest, pts = [];
    for (let i = 0; i <= 24; i++) { const p = i / 24, m = mix(HOLD, d, p); m[1] += 1.5 * Math.sin(Math.PI * p); pts.push(m); }
    const line = path([], { color: COL.lilac, lw: 2.2, dash: [0.16, 0.14], op: 0.9 });
    w.scene.add(line);
    return { line, pts };
  });

  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [1.2, 1.5, 0.3], d: 13.5, az: 0.75, el: 0.2 },
    { t: tHit - 0.5, dur: 1.0, tgt: [PART[0] - 0.4, 1.5, PART[2]], d: 9.5, az: 0.95, el: 0.16 },   // in for the grasp
    { t: tGhost - 0.2, dur: 1.2, tgt: [1.2, 1.6, 0.3], d: 14, az: 0.7, el: 0.26 },
    { t: tFork - 0.15, dur: 1.6, tgt: [0, 0.5, 1.5], d: 46, az: 0.5, el: 0.62 },                   // back: nine of them
    { t: tMany - 0.1, dur: 1.9, tgt: [0, 0, 3.5], d: 76, az: 0.36, el: 0.7 },                      // back again: twenty-five
    { t: tPlay - 0.2, dur: 2.6, tgt: [0, 0, 2.5], d: 66, az: 0.3, el: 0.62 },
  ], 0.014);

  return (t) => {
    const tip0 = track(tipKeys, t), grip0 = track(gripKeys, t)[0], holding = t >= tHit;
    for (const b of boxes) {
      // where this sandbox is: the copies slide out of the original, ring by ring
      const born = b.ring === 0 ? -Infinity : b.ring === 1 ? tFork + 0.05 * b.k : tMany + 0.03 * b.k;
      const e = EASE.outQuint(clamp01((t - born) / 1.0));
      const fromI = b.ring === 2 ? Math.sign(b.i) * Math.min(1, Math.abs(b.i)) : 0, fromJ = b.ring === 2 ? Math.sign(b.j) * Math.min(1, Math.abs(b.j)) : 0;
      b.g.visible = t >= born;
      b.g.position.set(lerp(fromI, b.i, e) * S, 0, lerp(fromJ, b.j, e) * S);

      // what its arm is doing: the shared take up to the fork, then its own continuation
      const u = (t - tPlay) * b.pace;
      let tip = tip0, grip = grip0, part = holding ? tip0 : PART;
      if (u > 0) {
        const above = [b.dest[0], HOVER, b.dest[2]], rel = [b.dest[0], b.dest[1] + b.drop, b.dest[2]];
        tip = u < 0.9 ? mix(HOLD, above, ss(u / 0.9)) : u < 1.3 ? mix(above, rel, ss((u - 0.9) / 0.4)) : u < 1.5 ? rel : mix(rel, above, ss((u - 1.5) / 0.4));
        grip = u < 1.3 ? 1 : 1 - ss((u - 1.3) / 0.15);
        if (u < 1.3) part = tip;
        else { const f = (u - 1.3) / b.pace, fall = Math.sqrt((2 * b.drop) / 13), land = Math.min(f, fall + 0.25);
          part = [rel[0] + b.toss[0] * land, Math.max(b.dest[1], rel[1] - 6.5 * f * f), rel[2] + b.toss[1] * land]; }
      }
      b.a.pose(tip, grip);
      b.part.position.set(...part);
      // all of them light up together on "the exact same point", and the original lights when it grasps
      const beat = Math.max(Math.sin(Math.PI * clamp01((t - tSame) / 0.55)), Math.sin(Math.PI * clamp01((t - tSame - 0.6) / 0.55)), b.ring === 0 ? Math.sin(Math.PI * clamp01((t - tHit) / 0.7)) : 0);
      b.glow.visible = beat > 0.02;
      b.glow.scale.setScalar(1 + 0.05 * beat);
    }
    ghosts.forEach((gh, n) => {
      const p = EASE.outQuint(clamp01((t - tGhost - n * 0.12) / 0.8));
      gh.line.update(t < tFork + 0.4 ? gh.pts.slice(0, Math.round(p * (gh.pts.length - 1)) + 1) : []);
    });
    cam(t);
    w.render();
  };
}
