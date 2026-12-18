// Fast consistency check. No source takes, render or browser needed.
import { readFileSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = name => readFileSync(join(root, name));
const scenes = JSON.parse(execFileSync(process.execPath, ['tools/scenes.mjs'], { cwd: root }));
const edl = JSON.parse(read('edl.json'));
const meta = JSON.parse(read('overlay/timeline.js').toString().replace(/^window.TIMELINE = /, '').replace(/;\s*$/, ''));
const n = Math.round(meta.fps * meta.duration);
assert.equal(meta.fps, edl.fps);
assert.equal(scenes[0].from, 0);
assert.equal(new Set(scenes.map(s => s.id)).size, scenes.length);
assert.equal(scenes.at(-1).to, meta.duration);
assert.ok(Math.abs(meta.duration - meta.speech_end - edl.end_card_sec) < 0.002);
for (const [i, s] of scenes.entries()) {
  assert.ok(s.from < s.to && (!i || scenes[i-1].to === s.from), s.id);
  if (s.fig) assert.ok(read('overlay/figs/' + s.fig + '.js').length);
  const frame = String(i+1).padStart(2, '0') + '-' + s.id + '.jpg';
  assert.ok(read('../reference/frames/' + frame).length);
}
for (const take of new Set(edl.segments.map(s => s.take))) {
  assert.ok(JSON.parse(read('transcripts/' + take + '.json')).segments.length);
}
for (const f of ['out/preview.mp4', '../reference/fluid-sandbox-720p.mp4']) {
  assert.ok(statSync(join(root, f)).size > 1024);
}
const tmp = mkdtempSync(join(tmpdir(), 'fluid-captions-'));
try {
  const out = join(tmp, 'captions.srt');
  execFileSync(process.execPath, ['tools/captions.mjs', out], { cwd: root });
  assert.equal(readFileSync(out,'utf8').replaceAll('\r\n','\n'), read('../reference/fluid-sandbox.srt').toString().replaceAll('\r\n','\n'));
} finally {
  rmSync(tmp, { recursive:true, force:true });
}
console.log(scenes.length + ' scenes · ' + n + ' frames · ' + meta.words.length + ' timed words · SRT matches the reference');
