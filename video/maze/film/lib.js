// Shared helpers and the film's clock. Loaded after take.js (window.TAKE: the measured run and the footage's lengths).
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
// "Dirty Thinkin'" (Michael Ramir C., Mixkit) from 48.373 s of the track to its last hit: 119.90 beats a minute, a bar's
// first beat 0.04 s in. Four loud bars, seven quiet ones, then the band is back (beat 44, where the runner is caught).
const FPS = 60, BEAT = 60 / 119.9, B0 = 0.04, at = (beats) => B0 + beats * BEAT;
const K = window.TAKE;
const T = {
  hook: 0, h1: at(2), h2: at(4),                 // the chase, close; then: Nobody told them / to surround it.
  desk: at(12), into: at(16.5),                   // the picture falls into its window on the desktop; then into the window
  pair: at(18), pair2: at(22),                   // minute 0, alone; minute 10 beside it, from the same start
  turn: at(30), turn2: at(36), caught: at(44),   // then the chasers learn; the longest shot; the catch on the band's return
  wall: at(48), axis: at(49), line: at(52),      // the same shot, the camera falls back: thousands of games, a column a moment
  bill: at(60), b2: at(61), b3: at(63),          // what it took
  end: at(68), what: at(70), price: at(72), site: at(76), stop: 39.7,
};
const CUTS = [];                                  // (no stepped wipes here: one picture turns into the next)
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
