// The six pieces, drawn for this film: five turned on a lathe from an outline of our own, the knight cut from an outline
// of our own and rounded. One square of the board is 1 x 1. Nothing here comes from a published set.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (r, y) => new THREE.Vector2(r, y);
/** A smooth outline through the given points; a point with a third value 1 is a sharp edge. */
let Q = 1;                                                    // 1 for a board seen close, 0 for a wall of small ones
function outline(pts, k = Q ? 7 : 2) {
  const out = [];
  let run = [];
  const flush = () => { if (run.length > 2) out.push(...new THREE.SplineCurve(run).getPoints((run.length - 1) * k)); else out.push(...run); };
  for (const [r, y, sharp] of pts) { run.push(V(r, y)); if (sharp) { flush(); run = [V(r, y)]; } }
  flush();
  return out.filter((p, i) => i === 0 || p.distanceTo(out[i - 1]) > 1e-4);
}
const lathe = (pts, seg = Q ? 48 : 10) => clean(new THREE.LatheGeometry(outline(pts), seg));
function clean(g) { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; }
const ball = (r, y, x = 0, z = 0, s = 24) => { if (!Q) s = r > 0.1 ? 10 : 4; const g = new THREE.SphereGeometry(r, s, s >> 1); g.translate(x, y, z); return clean(g); };
const join = (list) => { const g = mergeGeometries(list, false); g.computeBoundingSphere(); return g; };

/** The foot every piece stands on. */
const foot = (r) => [[0, 0, 1], [r, 0, 1], [r * 1.02, 0.035], [r, 0.075, 1], [r * 0.93, 0.085], [r * 0.9, 0.115], [r * 0.82, 0.14, 1]];

function pawn() {
  return join([lathe([...foot(0.30), [0.205, 0.17], [0.135, 0.26], [0.105, 0.37], [0.1, 0.45, 1], [0.175, 0.475], [0.178, 0.5], [0.1, 0.525, 1], [0, 0.53]]), ball(0.158, 0.655, 0, 0, 32)]);
}
function rook() {
  const parts = [lathe([...foot(0.335), [0.24, 0.18], [0.185, 0.29], [0.165, 0.45], [0.17, 0.58, 1], [0.235, 0.61], [0.24, 0.645, 1], [0.225, 0.66, 1], [0.25, 0.7], [0.262, 0.78, 1], [0.19, 0.78, 1], [0.185, 0.72, 1], [0, 0.72]])];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Shape(), a0 = (i + 0.17) * Math.PI / 3, a1 = (i + 0.83) * Math.PI / 3;
    s.absarc(0, 0, 0.258, a0, a1, false); s.absarc(0, 0, 0.19, a1, a0, true); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, 0.77, 0);
    parts.push(clean(g));
  }
  return join(parts);
}
function bishop() {
  return join([
    lathe([...foot(0.325), [0.21, 0.18], [0.135, 0.3], [0.1, 0.46], [0.095, 0.6, 1], [0.185, 0.625], [0.19, 0.65], [0.12, 0.675, 1], [0.13, 0.7, 1], [0.17, 0.78], [0.165, 0.86], [0.115, 0.95], [0.045, 1.02], [0, 1.03]]),
    ball(0.05, 1.055),
  ]);
}
function queen() {
  const parts = [lathe([...foot(0.36), [0.25, 0.18], [0.165, 0.32], [0.12, 0.52], [0.11, 0.76, 1], [0.205, 0.785], [0.21, 0.815], [0.13, 0.845, 1], [0.13, 0.87], [0.165, 1.0], [0.235, 1.13, 1], [0.195, 1.135, 1], [0.12, 1.12], [0.09, 1.16], [0, 1.185]]), ball(0.062, 1.215)];
  for (let i = 0; i < 9; i++) { const a = i * 2 * Math.PI / 9; parts.push(ball(0.036, 1.145, Math.cos(a) * 0.215, Math.sin(a) * 0.215, 14)); }
  return join(parts);
}
function king() {
  const bar = (w, h, y) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.translate(0, y, -0.0225); return clean(g); };
  return join([
    lathe([...foot(0.37), [0.26, 0.18], [0.18, 0.33], [0.135, 0.55], [0.125, 0.83, 1], [0.22, 0.855], [0.225, 0.885], [0.145, 0.915, 1], [0.145, 0.94], [0.185, 1.1], [0.225, 1.2, 1], [0.2, 1.225], [0.1, 1.275], [0.05, 1.29], [0, 1.29]]),
    bar(0.062, 0.24, 1.4), bar(0.19, 0.062, 1.42),
  ]);
}
function knight() {
  // the head in profile, looking to the right (+x); y is up
  const s = new THREE.Shape();
  s.moveTo(-0.205, 0.12);
  s.bezierCurveTo(-0.235, 0.36, -0.225, 0.62, -0.075, 0.83);       // the back of the neck, up to the ears
  s.bezierCurveTo(-0.055, 0.875, -0.05, 0.915, -0.055, 0.985);     // ear
  s.bezierCurveTo(0.0, 0.955, 0.035, 0.925, 0.06, 0.885);
  s.bezierCurveTo(0.125, 0.85, 0.165, 0.79, 0.2, 0.71);            // the brow and the nose
  s.bezierCurveTo(0.235, 0.645, 0.285, 0.6, 0.31, 0.55);
  s.bezierCurveTo(0.325, 0.5, 0.3, 0.455, 0.255, 0.44);            // muzzle
  s.bezierCurveTo(0.215, 0.43, 0.2, 0.45, 0.175, 0.475);
  s.bezierCurveTo(0.13, 0.5, 0.08, 0.5, 0.045, 0.485);             // jaw
  s.bezierCurveTo(0.075, 0.43, 0.16, 0.36, 0.195, 0.27);           // throat and chest
  s.bezierCurveTo(0.215, 0.21, 0.215, 0.16, 0.205, 0.12);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.075, bevelOffset: -0.05, bevelThickness: 0.105, bevelSegments: Q ? 12 : 2, curveSegments: Q ? 20 : 3 });
  g.translate(0, 0, -0.025);
  // narrower towards the ears and the muzzle, so that it does not look like a biscuit
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), k = 1 - 0.42 * Math.max(0, (y - 0.45) / 0.5) - 0.25 * Math.max(0, (x - 0.1) / 0.2); p.setZ(i, p.getZ(i) * (k + (y < 0.3 ? 0.35 * (0.3 - y) / 0.2 : 0))); }
  for (const k of ['uv', 'normal']) g.deleteAttribute(k);
  const round = toCreasedNormals(mergeVertices(g, 1e-4), 1.0);
  const eye = [ball(0.026, 0.72, 0.07, 0.083, 12), ball(0.026, 0.72, 0.07, -0.083, 12)];
  return join([lathe([...foot(0.33), [0.25, 0.155], [0.0, 0.17]]), clean(round), ...eye]);
}
export function pieces(q) { Q = q; return { P: pawn(), R: rook(), N: knight(), B: bishop(), Q: queen(), K: king() }; }
export const HEIGHT = { P: 0.81, R: 0.88, N: 1.0, B: 1.1, Q: 1.28, K: 1.52 };
