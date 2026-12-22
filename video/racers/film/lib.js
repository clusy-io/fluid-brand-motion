// Shared helpers and the film's clock. Loaded after take.js (window.TAKE: the trainings and the race as they were).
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
// "Techno Fights" (Mixkit): 122.96 beats a minute. The film begins at 19.89 s of the track, on the first beat of a
// bar. The drums stop for one bar at 39.45 s, and come back at 41.40 s: the grid stands in that bar, and the race
// starts when they come back. Nothing shakes or flashes on a beat: the beats only say when a thing begins.
const FPS = 60, BEAT = 60 / 122.96;
const B0 = 0.04, at = (beats) => B0 + beats * BEAT;
const K = window.TAKE;
const SPLIT = 8, DESK = 16, FOUR = 24, GRID = 40, RACE = 44, FINISH = 58, OUTRO = 66, PRICE = 70;
const T = {
  wave: 0, wave2: at(1),                       // untrained cars reach the first corner
  split: at(SPLIT),                            // the same corner, trained, beside it, at the same moment
  desk: at(DESK), zoom: at(DESK + 4), full: at(DESK + 7),           // the desktop: the training and its live 3D window on one GPU
  four: at(FOUR),                              // four rewards: one shot for each, where the car does what it was paid for
  grid: at(GRID),                              // the drums stop: four cars on the grid, and how much they have driven
  race: at(RACE),                              // the drums are back: go
  finish: at(FINISH),                          // the winner to the line; its words come as it crosses, the gap as the next one does
  outro: at(OUTRO), price: at(PRICE), stop: at(74) + 0.3,
};
const CUTS = [T.desk, T.outro];
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
