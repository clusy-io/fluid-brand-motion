// The 3D kit every animation is built from: blueprint-style solids (softly shaded indigo faces with
// white edges), the sandbox machine, the robot arm, and the arm's simulation.
//
// One world, used by every figure: a Fluid Sandbox is the machine; the workload it runs is a robot
// arm stacking blocks. Each feature happens to that same machine and that same arm.

import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const W = 1920, H = 1080;
// One colour, indigo: the ground is the brand indigo exactly; solids are paper white or deep indigo,
// lit so their shadow sides fall towards indigo; lilac is the only accent and the only thing that glows.
export const COL = { ground: 0x301c8c, face: 0xe4e3f8, faceDeep: 0x1d1264, mid: 0x4534b6, white: 0xffffff, lilac: 0x9d9cf1, ink: 0x0d0a2e };

// ---- materials (shared, so a wall of sandboxes is cheap) ------------------------------------------
const mats = new Map();
const cached = (key, make) => { if (!mats.has(key)) mats.set(key, make()); return mats.get(key); };
export const lineMat = (color = COL.white, width = 2.4, opacity = 1, dash = null) =>
  cached(`l${color}/${width}/${opacity}/${dash}`, () => new LineMaterial({
    color, linewidth: width, transparent: opacity < 1, opacity, resolution: new THREE.Vector2(W, H),
    dashed: !!dash, dashSize: dash ? dash[0] : 1, gapSize: dash ? dash[1] : 1,
  }));
/** A lit surface. glow > 0 makes it emit its own colour (LEDs, accents); values above 1 bloom. */
export const surface = (color = COL.face, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.rough ?? (color === COL.faceDeep || color === COL.ink ? 0.42 : 0.5), metalness: o.metal ?? (color === COL.faceDeep || color === COL.ink ? 0.35 : 0.04),
  emissive: o.glow ? (o.glowColor ?? color) : 0x000000, emissiveIntensity: o.glow ?? 0, transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1,
});
export const faceMat = (color = COL.face, opacity = 1, o = {}) =>
  cached(`f${color}/${opacity}/${o.glow ?? 0}/${o.rough ?? ''}/${o.metal ?? ''}`, () => surface(color, { ...o, opacity }));

/** A solid: a lit, softly bevelled body that casts and takes shadow. Its crease edges exist as lines too,
 *  hidden unless o.wire (lines only: outlines, ghosts) or o.outline. o.edge: COL.lilac marks an accent part. */
export function solid(geo, o = {}) {
  const g = new THREE.Group();
  if (!o.wire) {
    const accent = o.edge === COL.lilac && o.face === undefined;
    const mesh = new THREE.Mesh(o.faceGeo ?? geo, o.mat ?? faceMat(o.face ?? (accent ? COL.lilac : COL.face), o.faceOp ?? 1, { glow: o.glow ?? (accent ? 0.45 : 0), rough: o.rough, metal: o.metal }));
    mesh.castShadow = o.shadow !== false; mesh.receiveShadow = true;
    g.add(mesh);
  }
  const edges = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(geo, o.angle ?? 28));
  const lines = new LineSegments2(edges, lineMat(o.edge ?? COL.white, o.lw ?? 2.4, o.op ?? 1, o.dash ?? null));
  if (o.dash) lines.computeLineDistances();
  lines.visible = !!o.wire || !!o.outline;
  g.add(lines);
  return g;
}
export const box = (w, h, d, o = {}) => {
  const m = Math.min(w, h, d), sharp = new THREE.BoxGeometry(w, h, d);
  return solid(sharp, { ...o, faceGeo: o.wire || m < 0.035 ? sharp : new RoundedBoxGeometry(w, h, d, 3, o.r ?? Math.min(0.05, m * 0.24)) });
};
export const cyl = (r, h, o, seg = 40) => solid(new THREE.CylinderGeometry(r, r, h, seg), o);
export const at = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };
/** A plain mesh with one of the kit's materials (for rings, plates and other parts with no outline). */
export const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
const ring = (r, tube, mat) => mesh(new THREE.TorusGeometry(r, tube, 12, 56), mat, false);

/** A line through points (a path, an arc, a leader). update(points) redraws it. */
export function path(points, o = {}) {
  const geo = new LineSegmentsGeometry();
  const line = new LineSegments2(geo, lineMat(o.color ?? COL.white, o.lw ?? 2.4, o.op ?? 1, o.dash ?? null));
  line.frustumCulled = false;
  line.update = (pts) => {
    const a = [];
    for (let i = 0; i + 1 < pts.length; i++) a.push(...pts[i], ...pts[i + 1]);
    if (a.length) { geo.setPositions(a); if (o.dash) line.computeLineDistances(); }
    line.visible = a.length > 0;
  };
  line.update(points);
  return line;
}

/** Studio light: a soft indigo-tinted fill, a white key that casts the shadows, a lilac rim from behind.
 *  o.shadow is the half-width (world units) of the area that gets shadows. */
export function lights(scene, o = {}) {
  const fill = new THREE.HemisphereLight(0xe6e6ff, 0x2c1a86, o.fill ?? 1.0);
  scene.add(fill);
  const key = new THREE.DirectionalLight(0xffffff, o.key ?? 1.42), s = o.shadow ?? 13, far = s * 2.2 + 14;
  key.position.set(0.44, 0.78, 0.44).multiplyScalar(far * 0.55);
  key.castShadow = true;
  key.shadow.mapSize.set(o.map ?? 4096, o.map ?? 4096);
  Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.035; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0xa9a8ff, o.rim ?? 2.0);
  rim.position.set(-9, 6.5, -10);
  scene.add(key, key.target, rim);
  return { key, rim, fill };
}

/** The floor: it only shows the shadows that fall on it (the ground itself is the page's indigo), under a
 *  faint drafting grid with heavier lines every few cells. */
export function floor(size = 40, step = 1, every = 5) {
  const g = new THREE.Group(), minor = [], major = [];
  for (let i = -size; i <= size; i += step) {
    const into = Math.round(i / step) % every === 0 ? major : minor;
    into.push(-size, 0, i, size, 0, i, i, 0, -size, i, 0, size);
  }
  for (const [pts, op] of [[minor, 0.07], [major, 0.17]]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: COL.white, transparent: true, opacity: op })));
  }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(size * 4, size * 4), new THREE.ShadowMaterial({ color: 0x0a0530, opacity: 0.5 }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = -0.004; shade.receiveShadow = true;
  g.add(shade);
  return g;
}

/** Camera helper: place it by orbit angles around a target. */
export function orbit(camera, target, dist, azimuth, elevation) {
  camera.position.set(target[0] + dist * Math.cos(elevation) * Math.sin(azimuth), target[1] + dist * Math.sin(elevation),
    target[2] + dist * Math.cos(elevation) * Math.cos(azimuth));
  camera.lookAt(target[0], target[1], target[2]);
}
export const camera = (fov = 30) => new THREE.PerspectiveCamera(fov, W / H, 0.1, 400);

/** A flat picture drawn with canvas calls, as a texture; drawn again once the fonts have loaded. */
export function drawn(pxW, pxH, draw) {
  const canvas = document.createElement('canvas'); canvas.width = pxW; canvas.height = pxH;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const run = () => { draw(canvas.getContext('2d'), pxW, pxH); tex.needsUpdate = true; };
  run(); document.fonts.ready.then(run);
  return tex;
}
const hash1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- the sandbox machine ----------------------------------------------------------------------------
// A tower with its side open to the viewer: a printed board, CPU cooler, four RAM sticks, a GPU mounted
// facing out with two fans, two drives, a power supply. Parts are returned by name so a figure can fly
// them in or pull the machine apart. Everything that lights up (fan rings, the GPU's strip, RAM, drive
// and power LEDs) is driven by live(k): 1 is running, 0 is dark, which is how a paused machine looks.
export function machine() {
  const root = new THREE.Group(), part = {}, leds = [];
  const add = (name, obj, x, y, z) => { at(obj, x, y, z); obj.userData.home = obj.position.clone(); root.add(obj); part[name] = obj; return obj; };
  const led = (color = COL.lilac, glow = 2.2) => { const m = surface(color, { glow, rough: 0.35 }); m.userData.glow = glow; leds.push(m); return m; };
  const dark = { face: COL.faceDeep }, ink = { face: COL.ink };

  const chassis = new THREE.Group();
  chassis.add(at(box(4.76, 0.08, 2.0, dark), 0, 0.04, 0), at(box(4.76, 0.08, 2.0, dark), 0, 4.64, 0), at(box(0.08, 4.6, 2.0, dark), -2.34, 2.34, 0),
    at(box(0.08, 4.6, 2.0, dark), 2.34, 2.34, 0), at(box(4.6, 4.6, 0.08, dark), 0, 2.34, -0.96));
  for (const [x, z] of [[-1.9, -0.6], [1.9, -0.6], [-1.9, 0.6], [1.9, 0.6]]) chassis.add(at(cyl(0.2, 0.12, ink, 24), x, -0.06, z));
  for (let i = 0; i < 9; i++) chassis.add(at(box(0.26, 0.02, 1.2, ink), -1.5 + i * 0.375, 4.69, 0));          // top vent
  chassis.add(at(box(0.03, 4.3, 0.1, { face: COL.lilac, glow: 0.25 }), 2.385, 2.34, 0.82));                    // front accent line
  const power = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), led(COL.white, 1.5), false);
  power.rotation.z = Math.PI / 2; chassis.add(at(power, 2.39, 4.2, 0.45));
  for (let i = 0; i < 2; i++) chassis.add(at(box(0.03, 0.07, 0.2, ink), 2.385, 3.9 - i * 0.16, 0.45));        // ports
  const rear = new THREE.Group();                                                                             // exhaust fan on the back wall
  const rearRing = at(ring(0.62, 0.025, led(COL.lilac, 1.6)), 0, 0.03, 0); rearRing.rotation.x = Math.PI / 2;
  rear.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 40), faceMat(COL.ink), false), rearRing);
  rear.rotation.z = Math.PI / 2; chassis.add(at(rear, -2.28, 3.75, 0.1));
  add('chassis', chassis, 0, 0.12, 0);

  // the board: traces, sockets and chips are printed on it
  const board = new THREE.Group();
  board.add(box(4.0, 3.5, 0.06, { face: 0x23166f }));
  const pcb = drawn(1024, 896, (c, w, h) => {
    c.fillStyle = '#23166f'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(157,156,241,0.34)'; c.lineWidth = 2;
    for (let i = 0; i < 46; i++) {                                              // traces: runs with one 45-degree jog
      const x = 40 + hash1(i) * (w - 80), y = 30 + hash1(i + 50) * (h - 60), len = 80 + hash1(i + 9) * 300, j = (hash1(i + 3) - 0.5) * 120;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * 0.5, y); c.lineTo(x + len * 0.5 + Math.abs(j), y + j); c.lineTo(x + len, y + j); c.stroke();
      c.fillStyle = 'rgba(157,156,241,0.5)'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
    }
    c.fillStyle = '#150c4a';
    for (let i = 0; i < 14; i++) c.fillRect(60 + hash1(i + 70) * (w - 200), 60 + hash1(i + 90) * (h - 160), 36 + hash1(i + 20) * 70, 26 + hash1(i + 30) * 40);
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) c.strokeRect(130, 470 + i * 120, 720, 26);                  // expansion slots
    c.strokeRect(160, 96, 230, 230);                                                         // CPU socket
  });
  board.add(at(mesh(new THREE.PlaneGeometry(3.94, 3.44), new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.6, metalness: 0.1 }), false), 0, 0, 0.034));
  add('board', board, -0.1, 3.0, -0.84);

  const cpu = new THREE.Group();
  cpu.add(at(box(0.95, 0.95, 0.1, dark), 0, 0, -0.26));
  for (let i = 0; i < 9; i++) cpu.add(at(box(1.15, 0.045, 0.5, { rough: 0.3, metal: 0.55 }), 0, -0.5 + i * 0.125, 0.04));
  for (const x of [-0.36, 0.36]) cpu.add(at(cyl(0.05, 1.12, { face: COL.lilac, rough: 0.3, metal: 0.5 }, 16), x, 0, 0.06));     // heat pipes
  cpu.add(at(box(1.19, 1.12, 0.05, dark), 0, 0, 0.31), at(mesh(new THREE.CircleGeometry(0.11, 24), led(COL.lilac, 1.8), false), 0, 0, 0.337));
  add('cpu', cpu, -1.05, 3.72, -0.5);

  const ram = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    ram.add(at(box(0.07, 1.55, 0.42, dark), i * 0.21, 0, 0), at(box(0.085, 1.2, 0.36, { rough: 0.35, metal: 0.4 }), i * 0.21, 0.02, 0.01));
    ram.add(at(mesh(new THREE.BoxGeometry(0.05, 1.5, 0.035), led(COL.lilac, 1.9), false), i * 0.21, 0, 0.215));
  }
  add('ram', ram, 0.1, 3.7, -0.58);

  const gpu = new THREE.Group();
  gpu.add(box(3.7, 1.3, 0.4, { r: 0.07 }));
  gpu.add(at(box(3.7, 1.3, 0.04, dark), 0, 0, -0.215));                                    // backplate
  gpu.add(at(box(0.06, 1.5, 0.5, { rough: 0.3, metal: 0.6 }), -1.9, 0, 0));                // bracket
  gpu.add(at(box(0.5, 0.12, 0.2, ink), 1.3, 0.69, 0));                                     // power connector
  gpu.add(at(mesh(new THREE.BoxGeometry(2.3, 0.045, 0.05), led(COL.lilac, 2.4), false), -0.35, 0.655, 0.12));   // light strip along the top edge
  gpu.add(at(mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ transparent: true, map: drawn(248, 120, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#1d1264'; c.font = '600 92px "Geist Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('T4', w / 2, h / 2 + 6);
  }) }), false), 0, 0, 0.203));
  const fans = [-1.05, 1.05].map((x) => {
    const fan = new THREE.Group(), spin = new THREE.Group();
    const well = mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 48), faceMat(COL.ink), false); well.rotation.x = Math.PI / 2; fan.add(well);
    fan.add(at(ring(0.58, 0.028, led(COL.lilac, 2.4)), 0, 0, 0.03));
    for (let b = 0; b < 9; b++) {
      const blade = box(0.4, 0.15, 0.02, { face: COL.mid, rough: 0.35, shadow: false });
      blade.position.set(0.31, 0, 0); blade.rotation.x = 0.55;
      const arm = new THREE.Group(); arm.rotation.z = (b / 9) * Math.PI * 2; arm.add(blade); spin.add(arm);
    }
    const hub = cyl(0.15, 0.07, { shadow: false }, 24); hub.rotation.x = Math.PI / 2; spin.add(hub);
    spin.position.z = 0.05; fan.add(spin); at(fan, x, 0, 0.19); gpu.add(fan);
    return spin;
  });
  add('gpu', gpu, -0.15, 1.72, 0.2);

  const psu = new THREE.Group();
  psu.add(box(1.55, 0.9, 1.6, dark));
  for (let i = 0; i < 7; i++) psu.add(at(box(1.1, 0.03, 0.02, ink), 0, -0.27 + i * 0.09, 0.81));              // grille
  add('psu', psu, -1.5, 0.62, 0.05);
  const disk = new THREE.Group();
  for (const y of [0, 0.4]) {
    disk.add(at(box(1.5, 0.27, 1.15, { rough: 0.32, metal: 0.5 }), 0, y, 0), at(box(0.7, 0.14, 0.02, dark), -0.25, y, 0.58));
    disk.add(at(mesh(new THREE.CircleGeometry(0.035, 16), led(COL.lilac, 2.2), false), 0.58, y, 0.59));
  }
  add('disk', disk, 1.45, 0.4, 0.1);

  const api = { root, part, fans,
    spin(angle) { fans.forEach((f, i) => { f.rotation.z = i ? -angle : angle; }); },
    /** 1 = running, 0 = dark. */
    live(k) { for (const m of leds) m.emissiveIntensity = m.userData.glow * (0.06 + 0.94 * k); return api; } };
  return api;
}

/** A monitor whose screen is a live 2D canvas: draw on `ctx2d`, then call refresh(). */
export function monitor(pxW = 1280, pxH = 760) {
  const root = new THREE.Group();
  const canvas = document.createElement('canvas'); canvas.width = pxW; canvas.height = pxH;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  root.add(at(box(6.3, 3.9, 0.16, { face: COL.ink, r: 0.06 }), 0, 3.35, 0));
  root.add(at(new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.56), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), 0, 3.35, 0.085));
  root.add(at(box(0.3, 1.3, 0.14, { rough: 0.3, metal: 0.6 }), 0, 0.85, -0.2), at(box(2.0, 0.08, 1.1, { rough: 0.3, metal: 0.6 }), 0, 0.04, -0.1));
  return { root, canvas, ctx2d: canvas.getContext('2d'), refresh() { tex.needsUpdate = true; } };
}

// ---- the robot arm ------------------------------------------------------------------------------------
// A white six-part arm with dark joints: base, turret, shoulder, upper arm, elbow, forearm, wrist, and a
// two-finger gripper that always points down. pose(tip, grip) puts the gripper's tip at a point (solved
// exactly: turret yaw plus a two-link elbow-up solution) and opens or closes the fingers.
const L1 = 2.3, L2 = 2.1, SHOULDER = 1.05, HAND = 0.62;
export function arm() {
  const root = new THREE.Group(), dark = { face: COL.faceDeep }, lilac = { face: COL.lilac, glow: 0.55 };
  root.add(at(cyl(0.66, 0.16, dark), 0, 0.08, 0), at(cyl(0.56, 0.1), 0, 0.2, 0), at(ring(0.6, 0.02, faceMat(COL.lilac, 1, { glow: 1.6 })), 0, 0.165, 0));
  root.children[2].rotation.x = Math.PI / 2;
  const turret = new THREE.Group(); root.add(turret);
  turret.add(at(cyl(0.4, 0.56), 0, 0.5, 0), at(cyl(0.42, 0.06, dark), 0, 0.27, 0));
  const shoulder = at(new THREE.Group(), 0, SHOULDER, 0); turret.add(shoulder);
  const joint = (r, len, o) => { const j = cyl(r, len, o, 36); j.rotation.x = Math.PI / 2; return j; };
  // a joint is a dark drum with a lilac cap at each end
  const knuckle = (r, len) => { const g = new THREE.Group(); g.add(joint(r, len, dark), joint(r * 0.62, len + 0.03, lilac)); return g; };
  shoulder.add(knuckle(0.34, 0.78));
  shoulder.add(at(box(L1, 0.34, 0.36, { r: 0.1 }), L1 / 2, 0, 0), at(box(L1 * 0.5, 0.05, 0.37, dark), L1 / 2, 0, 0));
  const elbow = at(new THREE.Group(), L1, 0, 0); shoulder.add(elbow);
  elbow.add(knuckle(0.27, 0.62));
  elbow.add(at(box(L2, 0.27, 0.28, { r: 0.08 }), L2 / 2, 0, 0), at(box(L2 * 0.5, 0.04, 0.29, dark), L2 / 2, 0, 0));
  const wrist = at(new THREE.Group(), L2, 0, 0); elbow.add(wrist);
  wrist.add(knuckle(0.2, 0.44));
  wrist.add(at(box(0.16, 0.3, 0.16, dark), 0, -0.2, 0), at(box(0.62, 0.1, 0.34, dark), 0, -0.36, 0));
  const fingers = [-1, 1].map((s) => {
    const f = new THREE.Group();
    f.add(box(0.07, 0.3, 0.26, dark), at(box(0.02, 0.2, 0.2, lilac), -s * 0.04, -0.03, 0));
    return at(f, s * 0.28, -0.55, 0);
  });
  wrist.add(...fingers);
  const api = {
    root,
    /** tip = [x, y, z] of the point between the fingertips, in the arm's own space. grip 0 = open, 1 = closed on a block. */
    pose(tip, grip = 0) {
      const yaw = Math.atan2(tip[2], tip[0]);
      const r = Math.hypot(tip[0], tip[2]), h = tip[1] + HAND - SHOULDER;
      const d = Math.min(Math.hypot(r, h), L1 + L2 - 0.02);
      const a1 = Math.atan2(h, r) + Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      const a2 = -(Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)))));
      turret.rotation.y = -yaw; shoulder.rotation.z = a1; elbow.rotation.z = a2; wrist.rotation.z = -(a1 + a2);
      const gap = 0.31 - 0.085 * grip;
      fingers[0].position.x = -gap; fingers[1].position.x = gap;
      return api;
    },
  };
  return api.pose([2.4, 2.0, 0], 0);
}
export const BLOCK = 0.42;
export const block = (o = {}) => box(BLOCK, BLOCK, BLOCK, { r: 0.045, ...o });

// ---- the simulation --------------------------------------------------------------------------------------
// A program is a list of moves: pick block `b` up from where it rests and release it over `to`.
// simulate(program, tau) is a pure function of simulated time. Nothing is stepped, so the same call
// pauses (hold tau), rewinds (decrease tau) and forks (same tau, different program) for free.
//   move: { b, to: [x, y, z] resting place, drop: metres above it the block is let go (it falls the rest),
//           toss: [vx, vz] sideways speed at release, wait: seconds before the move starts }
const HOVER = 2.25, G = 13;
const PHASE = { reach: 0.55, down: 0.28, close: 0.14, lift: 0.3, carry: 0.62, lower: 0.3, open: 0.12, away: 0.26 };
const ss = (p) => { p = Math.max(0, Math.min(1, p)); return p * p * p * (p * (p * 6 - 15) + 10); };
const mix = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

export function program(blocks, moves, home = [2.2, HOVER, 0.6]) {
  const rest = blocks.map((p) => p.slice());
  let t = 0, from = home;
  const steps = moves.map((m) => {
    t += m.wait || 0;
    const src = rest[m.b].slice(), rel = [m.to[0], m.to[1] + (m.drop || 0), m.to[2]];
    const s = { ...m, src, rel, from, t0: t };
    const k = {}; let c = t;
    for (const name of Object.keys(PHASE)) { k[name] = c; c += PHASE[name] * (m.slow || 1); }
    s.k = k; s.end = c; s.fall = Math.sqrt((2 * (m.drop || 0)) / G);
    t = c; from = [rel[0], HOVER, rel[2]]; rest[m.b] = m.to.slice();
    return s;
  });
  return { start: blocks, steps, home, end: t };
}

export function simulate(prog, tau) {
  const pos = prog.start.map((p) => p.slice()), spin = prog.start.map(() => 0);
  let tip = prog.home, grip = 0, held = -1, busy = -1;
  prog.steps.forEach((s, i) => {
    if (tau < s.t0) return;
    const up = (p) => [p[0], HOVER, p[2]], d = (name) => PHASE[name] * (s.slow || 1), k = s.k;
    busy = i;
    if (tau < k.down) { tip = mix(s.from, up(s.src), ss((tau - k.reach) / d('reach'))); grip = 0; }
    else if (tau < k.close) { tip = mix(up(s.src), s.src, ss((tau - k.down) / d('down'))); grip = 0; }
    else if (tau < k.lift) { tip = s.src; grip = ss((tau - k.close) / d('close')); }
    else if (tau < k.carry) { tip = mix(s.src, up(s.src), ss((tau - k.lift) / d('lift'))); grip = 1; held = s.b; }
    else if (tau < k.lower) { const p = ss((tau - k.carry) / d('carry')); tip = mix(up(s.src), up(s.rel), p); tip[1] += 0.35 * Math.sin(Math.PI * p); grip = 1; held = s.b; }
    else if (tau < k.open) { tip = mix(up(s.rel), s.rel, ss((tau - k.lower) / d('lower'))); grip = 1; held = s.b; }
    else if (tau < k.away) { tip = s.rel; grip = 1 - ss((tau - k.open) / d('open')); held = -1; }
    else { tip = mix(s.rel, up(s.rel), ss((tau - k.away) / d('away'))); grip = 0; held = -1; }
    if (tau >= k.open) { // let go: the block falls from the release point, drifting if it was tossed
      const f = tau - k.open, land = Math.min(f, s.fall), toss = s.toss || [0, 0];
      pos[s.b] = [s.rel[0] + toss[0] * land, Math.max(s.to[1], s.rel[1] - 0.5 * G * f * f), s.rel[2] + toss[1] * land];
      spin[s.b] = (s.tumble || 0) * land;
    } else if (tau >= k.lift) pos[s.b] = tip.slice();
  });
  if (held >= 0) pos[held] = tip.slice();
  return { tip, grip, pos, spin, held, busy };
}
