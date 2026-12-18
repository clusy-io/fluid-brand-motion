// Shared by every figure: the stage (lights, drafting floor, camera), helpers for labels laid over
// the 3D picture, and a way to turn a model into a see-through line "ghost".

import { THREE, W, H, COL, lights, floor, camera } from '../kit3d.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// One post chain for every figure: the picture, a soft bloom on whatever glows (LEDs, screens, lilac
// accents brighter than white), then the output transform. Built on first use, at the canvas's real size.
let fx = null, env = null;
function chain(renderer) {
  if (fx) return fx;
  const pr = renderer.getPixelRatio();
  const target = new THREE.WebGLRenderTarget(Math.round(W * pr), Math.round(H * pr), { type: THREE.HalfFloatType, samples: pr >= 2 ? 2 : 4 });
  const composer = new EffectComposer(renderer, target);
  const pass = new RenderPass(null, null), bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.62, 1.4);
  composer.addPass(pass); composer.addPass(bloom); composer.addPass(new OutputPass());
  bloom.setSize(W, H);   // the glow is the same width in the picture at any render size
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return (fx = { composer, pass, bloom });
}

export function world(renderer, o = {}) {
  const scene = new THREE.Scene(), fxc = chain(renderer);
  if (!env) env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env; scene.environmentIntensity = o.env ?? 0.32;
  const lamp = lights(scene, o);
  const ground = floor(o.floor ?? 60, 1, 5);
  scene.add(ground);
  scene.fog = new THREE.Fog(COL.ground, 30, 90);
  scene.background = new THREE.Color(COL.ground);   // (a Color, not the renderer's clear colour: that one is not converted for off-screen targets)
  const cam = camera(o.fov ?? 30);
  const w = { scene, cam, ground, lamp, bg: COL.ground, bloom: o.bloom ?? 0.42,
    render: () => {
      // distance haze: things far behind the subject sink into the ground colour
      const d = cam.position.length();
      scene.background.set(w.bg); scene.fog.color.set(w.bg); scene.fog.near = d * (o.hazeNear ?? 1.15); scene.fog.far = d * (o.hazeFar ?? 4.2);
      fxc.pass.scene = scene; fxc.pass.camera = cam; fxc.bloom.strength = w.bloom;
      fxc.composer.render();
    } };
  return w;
}

/** Screen position (px in the 1920x1080 frame) of a point in the 3D world. */
const v = new THREE.Vector3();
export function project(cam, x, y, z) {
  v.set(x, y, z).project(cam);
  return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
}

export function el(parent, cls, html = '', tag = 'div') {
  const n = document.createElement(tag);
  n.className = cls;
  n.innerHTML = html;
  parent.appendChild(n);
  return n;
}
/** Put a label at a screen point with an opacity; rise is a small settle from below. */
export function place(node, x, y, a = 1, rise = 0, scale = 1) {
  node.style.opacity = Math.max(0, Math.min(1, a)).toFixed(4);
  node.style.transform = `translate3d(${x.toFixed(2)}px, ${(y + rise).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
}

/** Make every part of a model draw as lines only, in one material whose opacity can be animated. */
export function ghostify(root, color = COL.lilac, width = 2) {
  const mat = new LineMaterial({ color, linewidth: width, transparent: true, opacity: 1, resolution: new THREE.Vector2(W, H), depthWrite: false });
  root.traverse((o) => { if (o.isMesh && !o.isLineSegments2) o.visible = false; if (o.isLineSegments2) { o.material = mat; o.visible = true; } });
  return mat;
}

/** Fly a part in to its resting place from `offset` away, starting at t0. */
export function fly(part, t, t0, offset, dur = 0.7, ease = 'outQuint') {
  const p = EASE[ease](clamp01((t - t0) / dur)), h = part.userData.home;
  part.visible = t >= t0;
  part.position.set(h.x + offset[0] * (1 - p), h.y + offset[1] * (1 - p), h.z + offset[2] * (1 - p));
  return p;
}

/** A camera that moves between held poses. keys: [{ t, dur, tgt: [x,y,z], d, az, el }], in time order;
 *  each pose is eased into over `dur` seconds starting at `t`. A slow orbit is added on top so the
 *  picture is never still. */
export function camTrack(cam, keys, drift = 0.018) {
  const mixPose = (a, b, p) => ({ tgt: a.tgt.map((v, i) => lerp(v, b.tgt[i], p)), d: lerp(a.d, b.d, p), az: lerp(a.az, b.az, p), el: lerp(a.el, b.el, p) });
  return (t) => {
    let pose = keys[0];
    for (let i = 1; i < keys.length; i++) if (t >= keys[i].t) pose = mixPose(pose, keys[i], EASE.io(clamp01((t - keys[i].t) / keys[i].dur)));
    const az = pose.az - (t - keys[0].t) * drift, ce = Math.cos(pose.el);
    cam.position.set(pose.tgt[0] + pose.d * ce * Math.sin(az), pose.tgt[1] + pose.d * Math.sin(pose.el), pose.tgt[2] + pose.d * ce * Math.cos(az));
    cam.lookAt(pose.tgt[0], pose.tgt[1], pose.tgt[2]);
    return pose;
  };
}

/** A ring on the floor that expands and fades: "this is the moment". */
export function pulseRing(scene, THREE_, pathFn, color) {
  const pts = [];
  for (let i = 0; i <= 64; i++) pts.push([Math.cos((i / 64) * Math.PI * 2), 0, Math.sin((i / 64) * Math.PI * 2)]);
  const ring = pathFn(pts, { color, lw: 3 });
  scene.add(ring);
  return (x, y, z, t, start, dur = 0.9, r0 = 0.4, r1 = 3.2) => {
    const p = clamp01((t - start) / dur);
    ring.visible = p > 0 && p < 1;
    ring.position.set(x, y, z);
    ring.scale.setScalar(lerp(r0, r1, EASE.outQuint(p)));
  };
}

/** A picture of a 3D scene as a 2D canvas (for drawing onto a screen inside another scene). */
export function capture(renderer, scene, cam, width, height, clear) {
  const rt = new THREE.WebGLRenderTarget(width, height, { samples: 4 }), buf = new Uint8Array(width * height * 4);
  renderer.setRenderTarget(rt); renderer.setClearColor(clear, 1); renderer.render(scene, cam);
  renderer.readRenderTargetPixels(rt, 0, 0, width, height, buf);
  renderer.setRenderTarget(null); rt.dispose();
  const cv = document.createElement('canvas'); cv.width = width; cv.height = height;
  const img = new ImageData(width, height), enc = (v) => { const x = v / 255; return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { // the target is bottom-up and linear; a canvas wants top-down sRGB
    const i = ((height - 1 - y) * width + x) * 4, o = (y * width + x) * 4;
    img.data[o] = enc(buf[i]); img.data[o + 1] = enc(buf[i + 1]); img.data[o + 2] = enc(buf[i + 2]); img.data[o + 3] = 255;
  }
  cv.getContext('2d').putImageData(img, 0, 0);
  return cv;
}
