// "A Fluid Sandbox is a fully snapshotable virtual computer with a GPU and full root SSH access."
// then "So here are four reasons to care."
//
// The machine builds itself on the drafting floor. On "snapshotable" a scan passes over it and a line
// copy of the whole machine lifts off. On "a GPU" the card flies into its slot and its fans spin up.
// Then the camera eases across to the monitor beside it, slowly and only part of the way, so the machine
// stays in the picture: on "full root SSH access" a terminal logs in as root and nvidia-smi lists the T4.
// On "four reasons" the camera eases back out and four marks appear. The monitor sits right of centre
// while the camera is close, so its white stand never stands behind the subtitle.

import { THREE, COL, W, H, machine, monitor, orbit, box, at } from '../kit3d.js';
import { world, el, place, ghostify, fly } from './common.js';

const GLYPHS = [
  'M-13,-26 V26 M13,-26 V26',                                                                                   // pause
  'M0,0 C16,-30 50,-30 50,0 C50,30 16,30 0,0 C-16,-30 -50,-30 -50,0 C-50,30 -16,30 0,0',                      // no end
  'M-46,0 H-10 M-10,0 C14,0 18,-30 46,-30 M-10,0 H46 M-10,0 C14,0 18,30 46,30',                               // fork
  'M34,0 A34,34 0 1 1 0,-34 M-12,-46 L1,-34 L-12,-22 M0,-16 V0 H14',                                          // wind back
];

export function what({ s, hud, renderer, A }) {
  const w = world(renderer);
  const m = machine();
  w.scene.add(m.root);
  const mon = monitor();
  at(mon.root, 7.0, 0, -0.3); mon.root.rotation.y = -0.3; mon.root.userData.home = mon.root.position.clone();
  w.scene.add(mon.root);

  const ghost = machine();
  ghost.part.gpu.visible = false;
  const ghostMat = ghostify(ghost.root, COL.lilac, 2.2);
  w.scene.add(ghost.root);
  const scan = new THREE.Group();
  scan.add(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 5.6), new THREE.MeshBasicMaterial({ color: COL.lilac, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })));
  scan.add(box(2.8, 5.6, 0.02, { wire: true, edge: COL.lilac, lw: 3 }));
  scan.rotation.y = Math.PI / 2;
  w.scene.add(scan);
  const flash = box(3.9, 1.5, 0.6, { wire: true, edge: COL.lilac, lw: 3 });
  w.scene.add(flash);

  const t0 = s.from, tSnap = A('fully snapshotable', -0.05), tGpu = A('with a GPU', -0.1), tSsh = A('full root', -0.2), tFour = A('So here are', -0.15), tMarks = A('four reasons', -0.05);

  // the four marks, as flat labels over the picture
  const marks = GLYPHS.map((d, i) => el(hud, 'mark',
    `<svg width="170" height="170" viewBox="-85 -85 170 170"><rect x="-78" y="-78" width="156" height="156" rx="22" fill="rgba(13,10,46,0.8)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>` +
    `<path d="${d}" transform="scale(0.98)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`));

  // the terminal on the monitor
  const c = mon.ctx2d, CWD = mon.canvas.width, CHT = mon.canvas.height;
  const typed = (str, t, start, cps = 26) => str.slice(0, Math.max(0, Math.floor((t - start) * cps)));
  function terminal(t) {
    c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, CWD, CHT);
    c.fillStyle = '#1c1d21'; c.fillRect(0, 0, CWD, 64);
    c.fillStyle = '#8a8a8a'; c.font = '400 30px "Geist Mono"'; c.textBaseline = 'middle';
    c.fillText('root@sandbox', 34, 33);
    c.font = '400 60px "Geist Mono"';
    // a prompt is on the screen from the start; the login is typed on "full root", the listing follows
    const rows = [[['$ ', '#8c8c8c'], [typed('ssh root@sandbox', t, tSsh + 0.1), '#ededed']]];
    if (t >= tSsh + 0.95) rows.push([['root@sandbox:~# ', '#9d9cf1'], [typed('nvidia-smi', t, tSsh + 1.05), '#ededed']]);
    if (t >= tSsh + 1.5) rows.push([['GPU  Name      Memory', '#8c8c8c']], [['0    Tesla T4  16 GB', '#ededed']], [['root@sandbox:~# ', '#9d9cf1']]);
    let y = 150, x = 0;
    rows.forEach((row) => { x = 44; row.forEach(([str, col]) => { c.fillStyle = col; c.fillText(str, x, y); x += c.measureText(str).width; }); y += 92; });
    c.fillStyle = '#9d9cf1'; c.fillRect(x + 6, y - 92 - 34, 32, 66);                                                // cursor cell: steady, like a terminal's while typing
    mon.refresh();
  }

  return (t) => {
    // build: the chassis is already dropping in on the first frame, then the parts follow
    fly(m.part.chassis, t, t0 - 0.3, [0, 6, 0], 0.8);
    fly(m.part.board, t, t0 + 0.1, [0, 0, 6], 0.7);
    fly(m.part.psu, t, t0 + 0.24, [-6, 0, 3], 0.7);
    fly(m.part.cpu, t, t0 + 0.4, [0, 0, 7], 0.7);
    fly(m.part.ram, t, t0 + 0.54, [0, 3, 6], 0.7);
    fly(m.part.disk, t, t0 + 0.68, [6, 0, 3], 0.7);
    fly(mon.root, t, t0 + 0.5, [0, 0, -9], 0.9);

    // snapshot: a scan crosses the machine, then a line copy of it lifts off
    const sweep = clamp01((t - tSnap) / 0.75);
    scan.visible = sweep > 0 && sweep < 1;
    scan.position.set(lerp(-2.7, 2.7, EASE.smooth(sweep)), 2.5, 0);
    const lift = EASE.outQuint(clamp01((t - (tSnap + 0.7)) / 1.5));
    ghost.root.visible = t > tSnap + 0.7 && lift < 1;
    ghost.root.position.set(-lift * 1.6, lift * 3.4, -lift * 2.5);
    ghost.root.scale.setScalar(1 - 0.5 * lift);
    ghostMat.opacity = 0.95 * (1 - EASE.in(clamp01((t - (tSnap + 1.5)) / 0.7)));

    // the GPU arrives
    const g = m.part.gpu, gp = EASE.outQuint(clamp01((t - tGpu) / 0.8)), h = g.userData.home;
    g.visible = t >= tGpu;
    g.position.set(h.x + 7 * (1 - gp), h.y + 3 * (1 - gp), h.z + 5 * (1 - gp));
    g.rotation.set(0, (1 - gp) * -1.1, (1 - gp) * 0.35);
    const u = t - (tGpu + 0.55);
    m.spin(u < 0 ? 0 : u < 1.2 ? 6.5 * u * u : 9.36 + 15.6 * (u - 1.2));
    const fl = clamp01((t - (tGpu + 0.6)) / 0.6);
    flash.visible = fl > 0 && fl < 1;
    flash.position.set(h.x, h.y + 0.12, h.z); flash.scale.setScalar(1 + 0.5 * EASE.outQuint(fl));

    terminal(t);

    // camera: a slow orbit that never stops; across to the monitor for the login; back out for the four marks.
    // Both moves are long and gently eased (a quick in-and-out here read as a jump).
    const toMon = EASE.smooth(clamp01((t - (tGpu + 0.3)) / 1.9)) * (1 - EASE.smooth(clamp01((t - (tFour - 0.45)) / 1.5)));
    const drift = (t - t0) * 0.022;
    orbit(w.cam, [lerp(2.6, 4.7, toMon), lerp(2.25, 2.7, toMon), 0], lerp(19.5, 14.2, toMon), lerp(0.5 - drift, 0.2, toMon), lerp(0.2, 0.13, toMon));
    w.render();

    marks.forEach((node, i) => {
      const a = t - (tMarks + i * 0.2);          // on "four", once the camera is back out and the sky above the monitor is clear
      place(node, 505 + i * 248, 60, clamp01(a / 0.18), (1 - EASE.outQuint(clamp01(a / 0.5))) * 34);
    });
  };
}
