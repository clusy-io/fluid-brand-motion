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
// One match's own film: ?ep=sf1 | sf2 | final. Its title, how it is played, its highlights one after another, its
// result, the bracket as it stands after it, the name.
const EP = new URLSearchParams(location.search).get('ep') || 'sf1';
const MATCH = K.matches.find((m) => m.id === EP);
const CLIPS = MATCH.ep_clips;
const CLIP = K.clip_beats * BEAT;
const T = { title: at(0), t2: at(2), t3: at(4), how: at(10), how2: at(16), clips: at(22) };
T.result = at(22 + CLIPS.length * K.clip_beats); T.bracket = at(22 + CLIPS.length * K.clip_beats + 9);
T.lockup = at(22 + CLIPS.length * K.clip_beats + 21); T.stop = K.ep_length[EP];
const CUTS = [T.how, T.clips, T.result, T.bracket, T.lockup];
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
