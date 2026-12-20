// Shared helpers and the film's clock. Loaded after take.js (window.TAKE: the tournament as it was played).
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p,
  out: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  smooth: (p) => p * p * (3 - 2 * p),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
};
const prog = (t, a, d = 0.6, ease = 'outQuint') => EASE[ease](clamp01((t - a) / d));

// ---- the clock: every cut sits on a beat of the track -----------------------------------------------------------
// "Swing is the Answer" (Diego Nava, Mixkit) from 49.217 s of the track to its last hit: 180 BPM, the first beat
// 0.09 s in. Nothing shakes or flashes on a beat: the beats only say when a thing begins.
const FPS = 60, BEAT = 1 / 3;
const B0 = 0.09, at = (beats) => B0 + beats * BEAT;
const K = window.TAKE;
const CLIP = K.clip_beats * BEAT;                         // one highlight's length (every highlight is the same)
const T = { title: at(0), t2: at(2), t3: at(4), how: at(10), how2: at(15), how3: at(20), bracket: at(26) };
// each match: its card, its highlights one after another, its result
let b = 36;
T.m = K.matches.map((m) => {
  const card = at(b), clips = at(b + 4), result = at(b + 4 + m.clips.length * K.clip_beats), end = at(b + 4 + m.clips.length * K.clip_beats + (m.id === 'final' ? 8 : 6));
  b += 4 + m.clips.length * K.clip_beats + (m.id === 'final' ? 8 : 6);
  if (m.id === 'sf2') { T.adv = end; b += 8; }           // after the second semi-final: the bracket fills in
  return { card, clips, result, end };
});
T.champ = at(b); T.lockup = at(b + 6); T.stop = K.length_s;
const CUTS = [T.how, T.bracket, ...T.m.flatMap((x, i) => [x.card, x.clips, x.result]), T.adv, T.champ, T.lockup].sort((x, y) => x - y);
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
