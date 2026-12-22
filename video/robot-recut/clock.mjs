// The moments the music needs, in seconds, read from the page's own clock (film/lib.js): the fall, the hush, the walk, the end card, the last hit, the end.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = (f) => readFileSync(fileURLToPath(new URL(`film/${f}`, import.meta.url)), 'utf8');
const box = { window: {} };
vm.createContext(box);
vm.runInContext(`${read('take.js')}\n${read('lib.js')}`, box);
const m = box.window.MARKS;
console.log([m.fall, m.hush, m.walk, m.outro, m.last, m.stop].map((x) => x.toFixed(4)).join(' '));
