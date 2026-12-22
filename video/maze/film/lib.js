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
  h1: at(7.4), ask: at(9), type: at(9.5), typed: at(12),    // the first words go; the runner is caught at beat 8; the ask, typed
  open: at(14.5), desk: at(16),                             // out of the ask's block the desktop opens; Its own GPU desktop.
  gpu: at(19.5), gpu2: at(21), into: at(24.4),              // to its GPU's monitor; Its own NVIDIA GPU.; into the maze's window
  turn: at(26), same: at(26.6), same2: at(32.5),            // the chase, closing in; caught on the band's return, beat 36
  quick: at(39), back: at(43),                              // four more, a beat each, each with a part of the machine; the first maze again
  w1: at(48), w2: at(49),                                   // the camera falls back from it: 8,192 games at once / on one GPU
  bill: at(53), run: at(54.6), land: at(57.6),              // the wall falls into its window; 30 minutes and 50 cents run up; they hold
  end: at(62), what: at(63), price: at(64), site: at(66), stop: 35.0,
};
const CUTS = [];                                  // (no stepped wipes here: one picture turns into the next)
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
