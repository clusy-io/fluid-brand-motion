// The games on the screen: one board or some hundreds, every one of them a saved game of the model, played back in 3D
// on the GPU. A shot is a pure function of time (renderAt), so the same page plays live and can be stepped.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { pieces, HEIGHT } from './pieces.js';
import { Game, xz } from './game.js';

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const io = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const smooth = (p) => p * p * (3 - 2 * p);
export const out3 = (p) => 1 - Math.pow(1 - p, 3);
export const COL = { ground: 0x301c8c, light: '#c4bffa', dark: '#5a48cc', white: 0xdfdaf6, black: 0x130c3a, edge: 0x1c1060, win: 0xffffff, loss: 0x1d1160, draw: 0x9d9cf1 };

export class Stage {
  constructor(canvas, { boards = 1, tiles = boards, shadow = 4096, fine = true } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(canvas.width, canvas.height, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(COL.ground);
    const pm = new THREE.PMREMGenerator(r);
    s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.5;
    this.cam = new THREE.PerspectiveCamera(28, canvas.width / canvas.height, 0.1, 900);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
    s.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0x4a38b8, 0.35));
    this.cap = boards;
    const mat = (c, rough, coat) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: 0, clearcoat: coat, clearcoatRoughness: 0.25 });
    this.mat = { w: mat(COL.white, 0.42, 0.5), b: mat(COL.black, 0.3, 0.8) };
    this.set = {};
    const PIECE = pieces(fine ? 1 : 0);
    for (const k of Object.keys(PIECE)) for (const c of ['w', 'b']) {
      const m = new THREE.InstancedMesh(PIECE[k], this.mat[c], boards * (k === 'P' ? 8 : k === 'Q' ? 5 : k === 'K' ? 1 : 4));
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; s.add(m); this.set[k + c] = m;
    }
    // the board: a slab, and its squares drawn once
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? COL.dark : COL.light; g.fillRect(x * 128, y * 128, 128, 128); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
    this.top = new THREE.InstancedMesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.3 }), tiles);
    const slab = new THREE.BoxGeometry(8.7, 0.36, 8.7); slab.translate(0, -0.2, 0);
    this.slab = new THREE.InstancedMesh(slab, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: 0.55 }), tiles);
    for (const m of [this.top, this.slab]) { m.receiveShadow = true; m.castShadow = m === this.slab; m.frustumCulled = false; s.add(m); }
    // the two squares of the last move
    this.mark = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.985, 0.985).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), boards * 2);
    this.mark.frustumCulled = false; this.mark.renderOrder = 2; s.add(this.mark);
    // the soft dark ring where a piece stands
    const rc = document.createElement('canvas'); rc.width = rc.height = 128; const rg = rc.getContext('2d'), gr = rg.createRadialGradient(64, 64, 26, 64, 64, 64);
    gr.addColorStop(0, 'rgba(14,8,50,0.62)'); gr.addColorStop(0.45, 'rgba(14,8,50,0.24)'); gr.addColorStop(1, 'rgba(14,8,50,0)'); rg.fillStyle = gr; rg.fillRect(0, 0, 128, 128);
    this.ring = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.12, 1.12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false }), boards * 32);
    this.ring.frustumCulled = false; this.ring.renderOrder = 3; s.add(this.ring);
    this.M = new THREE.Matrix4(); this.B = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.k = new THREE.Vector3(); this.c = new THREE.Color();
  }
  /** list: [{game, ply (whole part: moves made, fraction: the next one on its way), pos, scale, turn, edge, cover (its squares, 1 to 0), men (its pieces, 1 to 0), fall, stray, bare}] */
  draw(list, cam) {
    const n = {}; for (const k in this.set) n[k] = 0;
    let marks = 0, rings = 0;
    list.forEach((b, bi) => {
      const s = b.scale ?? 1;
      this.B.compose(this.p.set(...(b.pos || [0, 0, 0])), this.q.setFromEuler(this.e.set(b.tip || 0, b.turn || 0, b.roll || 0)), this.k.set(s, s * (b.flat ?? 1), s));
      if ((b.cover ?? 1) >= 1) this.top.setMatrixAt(bi, this.B);
      else this.top.setMatrixAt(bi, this.M.makeScale(b.cover, 1, b.cover).setPosition(0, b.cover > 0 ? 0 : -3, 0).premultiply(this.B));
      this.slab.setMatrixAt(bi, this.B); this.slab.setColorAt(bi, this.c.set(b.edge ?? COL.edge));
      if (b.bare) return;
      const all = b.men ?? 1;
      const g = b.game, i = Math.min(Math.floor(b.ply), g.steps.length), f = i < g.steps.length ? b.ply - i : 0, st = g.before(i), step = g.steps[i];
      const m1 = f > 0.02 ? step : g.steps[i - 1];
      if (m1 && b.marks !== false && all >= 1) for (const q of [m1.from, m1.to]) { const [x, z] = xz(q); this.M.makeTranslation(x, 0.006, z).premultiply(this.B); this.mark.setMatrixAt(marks++, this.M); }
      for (let w = 0; w < g.n; w++) {
        let at = st.at[w]; if (at < 0) continue;
        let [x, z] = xz(at), y = 0, size = 1, tip = 0, type = st.type[w], dir = 0;
        if (f > 0) {
          if (w === step.who) {
            const p = io(clamp01(f / 0.86)), [x1, z1] = xz(step.to), far = Math.hypot(x1 - x, z1 - z);
            const hop = type === 'N' || step.taken >= 0 ? 0.95 : 0.32;
            y = Math.sin(Math.PI * p) * (hop + far * 0.04); x = lerp(x, x1, p); z = lerp(z, z1, p);
            if (step.uci.length > 4 && p > 0.75) type = step.uci[4].toUpperCase();
          } else if (w === step.taken) {                                            // what is taken is knocked off its square
            const p = clamp01((f - 0.52) / 0.4); const [x0, z0] = xz(step.from), l = Math.hypot(x - x0, z - z0) || 1;
            tip = out3(p) * 1.45; dir = Math.atan2(x - x0, z - z0); x += (x - x0) / l * p * 0.9; z += (z - z0) / l * p * 0.9; size = 1 - smooth(clamp01((p - 0.45) / 0.55)); y = Math.sin(Math.PI * Math.min(1, p * 1.2)) * 0.25;
          } else if (step.also && w === step.also.who) { const p = io(clamp01((f - 0.2) / 0.7)), [x1, z1] = xz(step.also.to); x = lerp(x, x1, p); z = lerp(z, z1, p); y = Math.sin(Math.PI * p) * 0.95; }
        }
        if (b.stray && w === b.stray.who) { const [x1, z1] = xz(b.stray.to), p = b.stray.p; x = lerp(x, x1, p); z = lerp(z, z1, p); y = (b.stray.lift ?? 0) + Math.sin(Math.PI * p) * 0.9; }
        if (b.fall && w === g.king) { const p = clamp01(b.fall); tip = 1.52 * (p < 0.62 ? Math.pow(p / 0.62, 2.4) : 1 - 0.1 * Math.sin(Math.PI * clamp01((p - 0.62) / 0.22)) * (p < 0.84 ? 1 : 0)); dir = b.fallTo ?? 0.7; y += 0.33 * Math.sin(Math.min(tip, Math.PI / 2)) * 0.9; }
        size *= all;
        if (size <= 0.01) continue;
        if (y < 0.5 && size > 0.6 && rings < this.ring.instanceMatrix.count) { const k = 1 - y; this.M.makeScale(k, 1, k).setPosition(x, 0.012, z).premultiply(this.B); this.ring.setMatrixAt(rings++, this.M); }
        const white = g.men[w].white, face = white ? 0 : Math.PI;
        this.e.set(0, type === 'N' ? Math.PI + (white ? -0.38 : 0.38) : face, 0); this.q.setFromEuler(this.e);
        if (tip) { const ax = new THREE.Vector3(Math.cos(dir), 0, -Math.sin(dir)); this.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, tip)); }
        this.M.compose(this.p.set(x, y, z), this.q, this.k.set(size, size, size)).premultiply(this.B);
        const key = type + (white ? 'w' : 'b'); if (n[key] < this.set[key].instanceMatrix.count) this.set[key].setMatrixAt(n[key]++, this.M);
      }
    });
    for (const k in this.set) { this.set[k].count = n[k]; this.set[k].instanceMatrix.needsUpdate = true; }
    this.ring.count = rings; this.ring.instanceMatrix.needsUpdate = true;
    this.mark.count = marks; this.mark.instanceMatrix.needsUpdate = true;
    for (const m of [this.top, this.slab]) { m.count = list.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    const c = this.cam; c.position.set(...cam.pos); c.fov = cam.fov || 28; { const d = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]); c.near = d * 0.12; c.far = d * 6 + 60; } c.up.set(...(cam.up || [0, 1, 0])); c.lookAt(...cam.look);
    const { width: vw, height: vh } = this.r.domElement;
    if (cam.shift) c.setViewOffset(vw, vh, 0, -cam.shift * vh, vw, vh); else if (c.view) c.clearViewOffset();
    c.updateProjectionMatrix(); c.updateMatrixWorld();
    const reach = cam.reach || 7, L = cam.look, sh = this.sun.shadow.camera;
    if (this.scene.environmentRotation) this.scene.environmentRotation.y = cam.sun || 0;
    const sa = Math.sin(cam.sun || 0), ca = Math.cos(cam.sun || 0);                       // the light goes round with a view from Black's side
    this.sun.position.set(L[0] + reach * (-0.75 * ca + 0.55 * sa), reach * 2.1, L[2] + reach * (0.75 * sa + 0.55 * ca)); this.sun.target.position.set(...L); this.sun.target.updateMatrixWorld();
    if (sh.right !== reach) { sh.left = sh.bottom = -reach; sh.right = sh.top = reach; sh.near = 0.1; sh.far = reach * 6; sh.updateProjectionMatrix(); }
    this.r.render(this.scene, c);
  }
  /** Where a point of the world is on the screen, in pixels. */
  at(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.r.domElement.width, (1 - v.y) / 2 * this.r.domElement.height]; }
}
export { Game, HEIGHT, THREE };
