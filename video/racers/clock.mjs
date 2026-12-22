// The film's length and where its end card begins, in seconds, read from the page's own clock (film/lib.js).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = (f) => readFileSync(fileURLToPath(new URL(`film/${f}`, import.meta.url)), 'utf8');
const box = { window: {} };
vm.createContext(box);
vm.runInContext(`${read('board.js')}\n${read('times.js')}\n${read('take.js')}\n${read('lib.js')}\nwindow.CLOCK = T;`, box);
console.log(box.window.CLOCK.stop.toFixed(3), box.window.CLOCK.outro.toFixed(3));
