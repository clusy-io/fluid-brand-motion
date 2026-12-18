// "$1 per hour for the whole VM machine. This includes the GPU, CPU, RAM, and disk. No added charge
// before checkout."
//
// The machine and its price: $1 per hour lands on "$1". As he names each part it slides out of the
// machine towards the viewer on a dotted leader and is named, nothing more. On "no added charge" every
// part slides home again and the price stays.

import { COL, machine, path } from '../kit3d.js';
import { world, el, place, project, camTrack } from './common.js';

export function price({ s, hud, renderer, A }) {
  const w = world(renderer);
  const m = machine();
  w.scene.add(m.root);
  const t0 = s.from, tAll = A('No added', -0.1);
  // out: how far the part travels (machine units); name: where its name sits, relative to the part
  const parts = [
    { key: 'gpu', label: 'GPU', on: A('the GPU', -0.12), out: [-1.5, -0.55, 4.6], name: [-1.85, 1.25] },
    { key: 'cpu', label: 'CPU', on: A('CPU', -0.12), out: [-3.0, 0.5, 3.0], name: [-0.6, 1.15] },
    { key: 'ram', label: 'RAM', on: A('RAM', -0.12), out: [0.2, 1.9, 3.0], name: [-0.1, 1.3] },
    { key: 'disk', label: 'Disk', on: A('disk', -0.12), out: [1.2, -0.2, 4.2], name: [1.05, 0.3] },
  ].map((p) => {
    const obj = m.part[p.key], home = obj.userData.home.clone();
    const lead = path([], { color: COL.lilac, lw: 2, dash: [0.14, 0.14], op: 0.85 });
    m.root.add(lead);
    return { ...p, obj, home, lead, node: el(hud, 'lab', p.label) };
  });
  const total = el(hud, 'big', '$1<small>per hour</small>'), note = el(hud, 'note', 'for the whole machine'), note2 = el(hud, 'note', 'No added charges');
  total.style.fontSize = '210px';
  const cam = camTrack(w.cam, [
    { t: t0, dur: 0, tgt: [2.9, 2.6, 1.2], d: 21.5, az: 0.34, el: 0.17 },            // the machine sits left of centre; the price is on the right
    { t: tAll - 0.2, dur: 1.6, tgt: [2.7, 2.5, 0.6], d: 18.5, az: 0.27, el: 0.15 },
  ], 0.02);

  return (t) => {
    m.spin((t - t0) * 12);
    const back = EASE.io(clamp01((t - tAll) / 0.8));
    for (const p of parts) {
      const e = EASE.outQuint(clamp01((t - p.on) / 0.8)) * (1 - back);
      p.obj.position.set(p.home.x + p.out[0] * e, p.home.y + p.out[1] * e, p.home.z + p.out[2] * e);
      p.lead.update(e > 0.1 ? [[p.home.x, p.home.y, p.home.z], [p.obj.position.x, p.obj.position.y, p.obj.position.z]] : []);
    }
    cam(t);
    w.render();
    for (const p of parts) {
      const [x, y] = project(w.cam, p.obj.position.x + p.name[0], p.obj.position.y + p.name[1], p.obj.position.z);
      const a = clamp01((t - p.on - 0.3) / 0.2) * (1 - clamp01((t - tAll) / 0.2));
      place(p.node, x, y - 23, a, (1 - EASE.outQuint(clamp01((t - p.on - 0.3) / 0.5))) * 16);
    }
    const pa = t - (t0 + 0.05), na = t - A('for the whole', -0.1);
    place(total, 1150, 330, clamp01(pa / 0.14), (1 - EASE.outQuint(clamp01(pa / 0.45))) * 40);
    place(note, 1162, 560, clamp01(na / 0.2) * 0.92, (1 - EASE.outQuint(clamp01(na / 0.5))) * 20);
    place(note2, 1162, 612, clamp01((t - tAll - 0.1) / 0.2) * 0.92, (1 - EASE.outQuint(clamp01((t - tAll - 0.1) / 0.5))) * 20);
  };
}
