// Prints the storyboard's scenes with their times on the timeline, as JSON (used by build.py for clips).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'overlay');
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['timeline.js', 'lib.js', 'scenes.js']) vm.runInContext(readFileSync(join(dir, f), 'utf8').replace(/^const /gm, 'var '), ctx);
console.log(JSON.stringify(ctx.window.SCENES.map((s) => ({ id: s.id, layout: s.layout, fig: s.fig || null, from: s.from, to: s.to }))));
