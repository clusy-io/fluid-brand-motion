// Shared helpers and the film's one table of numbers. Loaded after take.js (window.TAKE: the measured run).
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p,
  out: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  smooth: (p) => p * p * (3 - 2 * p),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  in: (p) => p * p * p,
  io: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2),
  back: (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),
};
const prog = (t, a, d = 0.6, ease = 'out') => EASE[ease](clamp01((t - a) / d));

// ---- the film's clock: every cut sits on a hit of the track ---------------------------------------------------
// The music is "Swing Has Swung" (Shane Ivers, silvermansound.com, CC BY 4.0) from 96.00 s of the track: 194.95 BPM,
// the first beat 0.08 s in. The times below are that excerpt's own beats and brass hits (music.sh prints them).
const FPS = 24, BEAT = 60 / 194.95, BEAT0 = 0.08;
const T = {
  title: 0.08, t2: 1.31, t3: 1.93, punch: 3.16,          // FLUID SANDBOXES / ARE NOW / FULL GPU DESKTOPS.
  desk: 4.08,                                            // the real desktop
  give: 8.09, g2: 8.70, g3: 9.31,                        // GIVE YOUR / AGENT SWARMS / GPU SANDBOXES.
  job: 10.54, laptop: 12.08,                             // the render, and what it costs a laptop
  fork: 13.93, stabs: [14.23, 14.41, 14.72, 14.84, 15.03],
  wall: 15.47, zoom1: 17.63, back1: 18.85, zoom2: 19.65, back2: 20.68, wallEnd: 21.62,
  done: 21.93, play: 22.86,
  result: 26.55, faster: 27.17, cost: 27.78, fine: 28.70,
  end: 29.63, stop: 33.0,
};
window.TIMELINE = { fps: FPS, duration: T.stop };

// ---- the story: every number on screen comes from here, and these come from the measured take ------------------
const K = window.TAKE;
const STORY = {
  frames: K.frames,
  laptopS: K.laptop_s,                 // one MacBook Pro (M5, 10 cores), Cycles on the CPU, the same file
  swarmS: K.last_frame_s,              // the fork asked -> the last of the 145 frames written
  sandboxes: K.tiles.length,
  usdPerHour: K.usd_per_hour,
  line1: 'Fluid Sandboxes', line2: 'are now', line3: 'full GPU desktops.',
  give1: 'Give your', give2: 'agent swarms', give3: 'GPU sandboxes.',
  title: 'GPU desktops your agents can fork.', url: 'fluid.sh',
};
STORY.speedup = Math.round(STORY.laptopS / STORY.swarmS);
/** What the sandboxes have cost at second s of the run: each is charged by the second while it runs. */
const costAt = (s) => K.tiles.reduce((sum, x) => sum + Math.max(0, Math.min(s, x.done_at_s) - x.billed_from_s), 0) * STORY.usdPerHour / 3600;
STORY.usd = costAt(1e9);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** A length of time in words: 3 min 05 s, 2 h 52 min. */
const span = (s) => {
  s = Math.round(s);
  if (s >= 3600) return `${Math.floor(s / 3600)} h ${String(Math.round((s % 3600) / 60)).padStart(2, '0')} min`;
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};
const usd = (x) => `$${x.toFixed(2)}`;
