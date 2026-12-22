// need.mjs: the pictures the render swarm's page will ask for, one path a line (relative to out/assets/swarm), so that only
// those are carried to the machine that draws it. final/ is not listed: assets.py makes it from the rendered frames.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here = dirname(fileURLToPath(import.meta.url));
const src = ['../render-swarm/film/take.js', '../render-swarm/film/lib.js', 'swarm-run.js'].map((f) => readFileSync(join(here, f), 'utf8')).join('\n');
const list = vm.runInNewContext(`${src}
;(() => {
  const out = new Set([DESK_PIC, 'before.jpg']);
  for (let i = 0; i <= Math.round(T.stop * FPS); i++) {
    const t = i / FPS;
    if (t >= T.job && t < T.play) out.add(jobPic(t));
    if (t >= T.fork && t < T.play) K.tiles.forEach((k) => out.add(tileAt(k, runAt(t)).pic));
  }
  return [...out];
})()`, { window: {} });
console.log(list.sort().join('\n'));
