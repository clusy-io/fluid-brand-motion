// Shared helpers and the film's clock. Loaded after take.js.
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p,
  smooth: (p) => p * p * (3 - 2 * p),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
};
const prog = (t, a, d = 0.6, ease = 'outQuint') => EASE[ease](clamp01((t - a) / d));

// ---- the clock: every cut sits on a beat of the track -----------------------------------------------------------
// "Techno Fest Vibes" (Mixkit 124): 124.00 beats a minute. The film begins at its bar 17 (32.957 s). While the field falls
// the track goes dull and stops for one beat; at its bar 24, where its next eight bars begin, the field walks (build.sh).
const FPS = 60, BEAT = 60 / 124;
const at = (beats) => beats * BEAT;
const K = window.TAKE;
const SIDE = 5, DESK = 10, TRAINS = 15, FALL = 20, WALK = 28, SPECS = 36, FORK = 44, SPLIT = 46.5, BIG = 49.5, NINE = 53, GRAPH = 58, OUTRO = 66, PRICE = 70, LAST = 72;
const T = {
  side: at(SIDE), desk: at(DESK), trains: at(TRAINS), zoom: at(17.4), full: at(FALL) - 0.02,
  fall: at(FALL), one: at(24), walk: at(WALK), specs: at(SPECS),
  fork: at(FORK), split: at(SPLIT), big: at(BIG), nine: at(NINE), nine2: at(NINE + 1.5),
  graph: at(GRAPH), grow: at(GRAPH + 0.8), grown: at(61), times: at(61.2), times2: at(62),
  outro: at(OUTRO), price: at(PRICE), stop: at(LAST) + 1.6,
};
const CUTS = [T.desk, T.fork, T.graph, T.outro];
window.TIMELINE = { fps: FPS, duration: T.stop };
window.MARKS = { fall: T.fall, hush: at(WALK - 1), walk: T.walk, outro: T.outro, last: at(LAST), stop: T.stop };
