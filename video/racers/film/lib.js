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
const TRAIN = 4, ASK = 9, OPEN = 13, TRAINS = 19, MASS = 25, SPECS = 32, GRID = 40, RACE = 44, PASS = 46, FINISH = 51, GRAPH = 56, OUTRO = 66, PRICE = 70;
const T = {
  train: at(TRAIN),                            // the first shot's second line, in the first one's place
  ask: at(ASK),                                // one white block: what the owner asked
  open: at(OPEN) - 0.1,                        // the block opens into the desktop
  trains: at(TRAINS), zoom: at(21.5), full: at(24),   // the desktop holds, then into its live 3D window
  mass: at(MASS),                              // the training's cars
  specs: at(SPECS),                            // four driving shots, a word on each: what the machine is
  grid: at(GRID),                              // the drums stop: four cars on the grid
  race: at(RACE), pass: at(PASS), finish: at(FINISH),  // the drums are back: go, the pass for the lead, the line
  graph: at(GRAPH), grow: at(GRAPH + 0.8), grown: at(58.8), less: at(59), less2: at(60),
  outro: at(OUTRO), price: at(PRICE), stop: at(74) + 0.3,
};
const CUTS = [T.ask, T.graph, T.outro];
window.TIMELINE = { fps: FPS, duration: T.stop };
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
