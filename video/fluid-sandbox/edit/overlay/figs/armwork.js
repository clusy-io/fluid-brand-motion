// The arm at work, as a pure function of time: take a block from a feeder, carry it round, set it down,
// go back for the next. Used by the three "doesn't expire" studies, where the arm has to reach higher or
// travel further than the kit's fixed simulation allows.

import { THREE, COL, box, at, block, BLOCK } from '../kit3d.js';

export const ss = (p) => { p = Math.max(0, Math.min(1, p)); return p * p * p * (p * (p * 6 - 15) + 10); };
export const mix = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p);

/** Between two points the way an arm moves: round its base (angle, reach and height each eased), never
 *  straight through its own column. Points are in the arm's own space. */
export function swing(a, b, p) {
  const aa = Math.atan2(a[2], a[0]);
  let d = Math.atan2(b[2], b[0]) - aa;
  if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
  const ang = aa + d * p, r = Math.hypot(a[0], a[2]) + (Math.hypot(b[0], b[2]) - Math.hypot(a[0], a[2])) * p;
  return [r * Math.cos(ang), a[1] + (b[1] - a[1]) * p, r * Math.sin(ang)];
}

// one cycle, as fractions of its length
export const CY = { reach: 0.24, down: 0.35, close: 0.42, lift: 0.53, carry: 0.79, lower: 0.91, open: 0.96 };

/** Where the gripper is at fraction f of a cycle. prev: where it last let go; feed: where the next block
 *  waits; to: where it goes. hover / hoverPrev: the height it travels at, now and in the cycle before.
 *  Returns the tip, the grip (0 open, 1 closed) and where the block is: 'feed', 'hand' or 'down'. */
export function cycle(f, prev, feed, to, hover, hoverPrev = hover) {
  const up = (p, h = hover) => [p[0], h, p[2]];
  if (f < CY.reach) return { tip: swing(up(prev, hoverPrev), up(feed), ss(f / CY.reach)), grip: 0, where: 'feed' };
  if (f < CY.down) return { tip: mix(up(feed), feed, ss((f - CY.reach) / (CY.down - CY.reach))), grip: 0, where: 'feed' };
  if (f < CY.close) return { tip: feed, grip: ss((f - CY.down) / (CY.close - CY.down)), where: 'feed' };
  if (f < CY.lift) return { tip: mix(feed, up(feed), ss((f - CY.close) / (CY.lift - CY.close))), grip: 1, where: 'hand' };
  if (f < CY.carry) { const p = ss((f - CY.lift) / (CY.carry - CY.lift)), tip = swing(up(feed), up(to), p); tip[1] += 0.22 * Math.sin(Math.PI * p); return { tip, grip: 1, where: 'hand' }; }
  if (f < CY.lower) return { tip: mix(up(to), to, ss((f - CY.carry) / (CY.lower - CY.carry))), grip: 1, where: 'hand' };
  if (f < CY.open) return { tip: to, grip: 1 - ss((f - CY.lower) / (CY.open - CY.lower)), where: 'down' };
  return { tip: mix(to, up(to), ss((f - CY.open) / (1 - CY.open))), grip: 0, where: 'down' };
}

/** The feeder: a small dark stand the next block rises out of. Its top is where a block waits. */
export const FEED_TOP = 0.52;
export function feeder() {
  const g = new THREE.Group();
  g.add(at(box(0.86, FEED_TOP, 0.86, { face: COL.faceDeep, r: 0.06 }), 0, FEED_TOP / 2, 0));
  g.add(at(box(0.6, 0.02, 0.6, { face: COL.ink }), 0, FEED_TOP + 0.006, 0));
  g.add(at(box(0.9, 0.03, 0.9, { face: COL.lilac, glow: 0.9 }), 0, 0.05, 0));
  return g;
}

/** A pool of blocks to show and hide. */
export function blocks(scene, n, o = (i) => (i % 3 === 1 ? { edge: COL.lilac } : {})) {
  return Array.from({ length: n }, (_, i) => { const b = block(o(i)); b.visible = false; scene.add(b); return b; });
}
export { BLOCK };
