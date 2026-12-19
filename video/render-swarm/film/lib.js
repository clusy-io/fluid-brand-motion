// Shared helpers, loaded before the film (the same easing set the Sandbox film uses, so the two move alike).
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

// ---- the film's clock: everything is cut on the music -------------------------------------------------
const BPM = 130, BEAT = 60 / BPM, FPS = 24;
const beat = (n) => n * BEAT;
// The story in one place. Change the numbers here and every label follows.
// PLACEHOLDERS until a real run is measured: SEC_PER_FRAME (one T4, this scene) and FORK_OVERHEAD_S.
const STORY = {
  prompt: 'make a 10-second city flyover at sunrise',
  frames: 240, secPerFrame: 2.5, copies: 16, forkOverheadS: 3.5,
  title: 'GPU desktops your agents can fork.', url: 'fluid.sh',
};
STORY.oneS = STORY.frames * STORY.secPerFrame;                                   // one sandbox
STORY.manyS = Math.ceil((STORY.frames / STORY.copies) * STORY.secPerFrame + STORY.forkOverheadS);
STORY.speedup = Math.round(STORY.oneS / STORY.manyS);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
/** A length of time in words: 41 s, 10 min. */
const span = (s) => (s < 90 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`);
// scene boundaries, in beats
const CUTS = { hook: 0, desk: 8, slow: 20, fork: 28, swarm: 40, result: 52, end: 58, stop: 65 };
window.TIMELINE = { fps: FPS, duration: beat(CUTS.stop) };
