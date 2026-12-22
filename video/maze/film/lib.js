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
// "Dirty Thinkin'" (Michael Ramir C., Mixkit) from 52.377 s of the track to its last hit: 119.90 beats a minute, a bar's
// first beat 0.04 s in. Two loud bars, seven quiet ones, then the band is back (beat 36, where the runner is caught); the last
// hit is beat 68.
const FPS = 60, BEAT = 60 / 119.9, B0 = 0.04, at = (beats) => B0 + beats * BEAT;
const K = window.TAKE;
const T = {
  hook: 0, h1: at(1), h2: at(2), h3: at(7),      // the chase, close; Nobody told them / to surround it; the words go, the chase goes on
  desk: at(10), into: at(14.5),                  // the picture falls into its window on the desktop; then into the window
  pair: at(16), turn: at(26),                    // minute 0, alone; minute 1 beside it, from the same start
  turn2: at(30), caught: at(36),                 // then the chasers learn; the catch on the band's return
  quick: at(39), back: at(43),                   // four more, a beat each; then the first maze again, dark
  axis: at(45), line: at(47.5),                  // the camera falls back from it: thousands of games, a column a moment
  bill: at(54), b2: at(55), b3: at(57),          // what it took, over live games
  end: at(60), what: at(61), price: at(62), site: at(64), stop: 35.0,
};
const CUTS = [];                                  // (no stepped wipes here: one picture turns into the next)
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
