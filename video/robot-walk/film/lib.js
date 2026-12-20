// Shared helpers and the film's one table of numbers. Loaded after take.js (window.TAKE: the measured run).
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p,
  out: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  smooth: (p) => p * p * (3 - 2 * p),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  outCubic: (p) => 1 - Math.pow(1 - p, 3),
  in: (p) => p * p * p,
  io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
};
const prog = (t, a, d = 0.6, ease = 'outQuint') => EASE[ease](clamp01((t - a) / d));

// ---- the film's clock: every cut sits on a beat of the track ----------------------------------------------------
// The music is "Swing is the Answer" (Diego Nava, Mixkit, no credit needed) from 65.22 s of the track to its last
// hit: 180 BPM, the first beat 0.09 s in. For 16.7 seconds the band plays; then eight bars of stop-time, one hit a bar
// with silence between, where the fork and the nine runs sit; the band comes back while the forks walk.
// Nothing shakes or flashes on a beat: the beats only say when a thing begins.
const FPS = 24, BEAT = 1 / 3;
const B0 = 0.09, at = (beats) => B0 + beats * BEAT;        // a film time by its beat
const T = {
  title: at(0), t2: at(2), t3: at(4),                    // [the Fluid lockup] / Fastest GPU VMs / for reinforcement learning.
  desk: at(10),                                          // the real desktop: one training run, held four seconds
  give: at(22),                                          // Give your / agents / GPU sandboxes: one frame
  fast: at(30),                                          // to train robot policies / N× faster: a frame of its own, held four seconds
  job: at(42),                                           // the run on one desktop
  fork: at(50), copies: at(54),                          // the band stops. fork(): one screen becomes nine
  wall: at(56), zoom1: at(64), back1: at(70),            // nine rewards train; one slow look into the best one
  walk: at(76), walk2: at(84),                           // three forks walking, large; the band is back: three more
  race: at(90), faster: at(97),                          // your computer against Fluid Sandboxes; the bars take 1.7 s, the figure holds 2.3 s
  outro: at(104), terms: at(106), lockup: at(112), stop: 39.83,
};
const CUTS = [T.desk, T.give, T.fast, T.job, T.walk, T.race, T.outro];
window.TIMELINE = { fps: FPS, duration: T.stop };

// ---- the story: every number on screen comes from here, and these come from the measured take ------------------
const K = window.TAKE;
const STORY = {
  oneGpuS: K.one_gpu_s,                // the nine runs one after another on one T4 (nine times one run's measured time)
  swarmS: K.swarm_s,                   // the first run's start -> the last of the nine at its last iteration
  sandboxes: K.tiles.length,
  usdPerHour: K.usd_per_hour,
  line2: 'Fastest GPU VMs', line3: 'for reinforcement learning.',
  give: ['Give your', 'agents', 'GPU sandboxes'],
  fast1: 'to train robot policies',
  terms: ['rendering', 'inference', 'fine-tuning', 'simulations', 'training', 'robotics'],
  price: '$1', priceOf: '/ GPU hour for NVIDIA T4',
};
STORY.speedup = Math.round(STORY.oneGpuS / STORY.swarmS);
STORY.fast2 = `${STORY.speedup}× faster`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** A length of time in words: 3 min 05 s, 2 h 52 min. */
const span = (s) => {
  s = Math.round(s);
  if (s >= 3570) { const m = Math.round(s / 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; }
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};
const numberWord = (n) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n);
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
