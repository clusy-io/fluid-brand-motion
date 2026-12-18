// Writes the video's subtitles as an .srt file for upload (X, YouTube, LinkedIn).
//   node tools/captions.mjs out/name.srt
// Same words and word times as the subtitles in the picture (lib.js CAPTIONS, with its fixes), regrouped
// into fuller cues of up to two lines, the way a caption file is read, with the punctuation the
// transcriber dropped in the fork sentence put back.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'overlay');
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['timeline.js', 'lib.js']) vm.runInContext(readFileSync(join(dir, f), 'utf8').replace(/^const /gm, 'var '), ctx);

const LINE = 37, PUNCT = [['different scenarios fork', 'different scenarios, fork'], ['you want every one', 'you want. Every one'], ['same point', 'same point.']];
const ws = ctx.CAPTIONS.flatMap((c) => c.words.map((w) => ({ ...w })));
for (const [from, to] of PUNCT) {
  const a = from.split(' '), b = to.split(' ');
  const i = ws.findIndex((_, k) => a.every((x, j) => ws[k + j] && ws[k + j].w === x));
  if (i < 0) throw new Error('not in the captions: ' + from);
  b.forEach((w, j) => { ws[i + j].w = w; });
}
const text = (c) => c.map((w) => w.w).join(' ');
const WEAK = /^(a|an|the|and|or|but|to|of|for|with|on|at|in|into|as|you|we|it's|is|do|don't|can|your|our|that|so|if|just|every|one)$/i;
const weak = (w) => WEAK.test(w.w);
/** One line if it fits, else the best two: near the middle, after a comma if one is close, not ending on a small word. */
const lines = (c) => {
  const s = text(c);
  if (s.length <= LINE) return { cost: 0, out: s };
  let best = null;
  for (let k = 1; k < c.length; k++) {
    const a = text(c.slice(0, k)), b = text(c.slice(k));
    if (a.length > LINE || b.length > LINE) continue;
    const cost = Math.abs(a.length - b.length) / 4 - (/,$/.test(a) ? 5 : 0) + (weak(c[k - 1]) ? 4 : 0);
    if (!best || cost < best.cost) best = { cost, out: a + '\n' + b };
  }
  return best;
};
// Sentences (and anything set apart by a real pause) are divided into cues so that as few as possible are
// needed, none is a stray word or two, and breaks fall after commas rather than after "a" or "the".
const runs = [];
let run = [];
ws.forEach((w, i) => {
  if (run.length && w.s - run[run.length - 1].e > 0.6) { runs.push(run); run = []; }
  run.push(w);
  if (/[.?!]$/.test(w.w) || i === ws.length - 1) { runs.push(run); run = []; }
});
const cues = runs.flatMap((r) => {
  const n = r.length, best = Array(n + 1).fill(null);
  best[0] = { cost: 0, from: -1 };
  for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) {
    if (!best[i]) continue;
    const c = r.slice(i, j), fit = lines(c);
    if (!fit) continue;
    const cost = best[i].cost + 10 + Math.max(0, fit.cost) + (j < n ? (/,$/.test(r[j - 1].w) ? -4 : weak(r[j - 1]) ? 8 : 3) : 0)
      + (n > 3 && text(c).length < 16 ? 12 : 0) + (text(c).length > 62 ? 3 : 0);
    if (!best[j] || cost < best[j].cost) best[j] = { cost, from: i };
  }
  const out = [];
  for (let j = n; j > 0; j = best[j].from) out.unshift(r.slice(best[j].from, j));
  return out;
});
const tc = (t) => { const ms = Math.round(Math.max(0, t) * 1000); const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const srt = cues.map((c, i) => {
  const from = c[0].s - 0.08, to = Math.min(c[c.length - 1].e + 0.3, cues[i + 1] ? cues[i + 1][0].s - 0.08 : Infinity);
  return `${i + 1}\n${tc(from)} --> ${tc(to)}\n${lines(c).out}\n`;
}).join('\n');
writeFileSync(process.argv[2], srt);
console.log(cues.length, 'cues');
