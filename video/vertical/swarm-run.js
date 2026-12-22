// The measured take as a function of the film's time, as in ../render-swarm/film/film.js (same rules, other pictures' names).
// Used by the page, and by need.mjs, which lists the pictures the page will ask for.
const A = '/vertical/out/assets/swarm';
const four = (n) => String(n).padStart(4, '0');
const HERO = K.hero;
const heroName = (sec) => `hero/${four(Math.max(1, Math.min(HERO.pictures, Math.round(sec * HERO.fps) + 1)))}.jpg`;
const DESK_PIC = heroName(HERO.loaded_at_s + 2.0);                                   // Blender open on the scene, at rest
const jobPic = (t) => heroName(HERO.first_pixels_s + 2.4 + (Math.min(t, T.fork) - T.job));   // frame 1 arriving, at its own speed
const FINAL = (t) => Math.max(1, Math.min(STORY.frames, 1 + 3 * Math.round((t - T.play - 0.2) * FPS)));   // the joined video, three frames to a picture
const BOOT_S = Math.min(K.all_running_s + 2, 20);
/** Film time -> seconds since the fork was asked. */
function runAt(t) {
  if (t < T.fork) return -1;
  if (t < T.wall) return lerp(0, BOOT_S, (t - T.fork) / (T.wall - T.fork));
  return lerp(BOOT_S, STORY.swarmS + 0.5, clamp01((t - T.wall) / (T.wallEnd - T.wall)));
}
/** A desktop of the take at second s of the run: how many of its frames are done, and its window as it stood just before the
 *  last of them was written. The source's is the large picture: the film goes into it. */
function tileAt(k, s) {
  const done = k.frame_done_at_s.filter((x) => x <= s).length, total = k.range[1] - k.range[0] + 1;
  const state = s < k.running_s ? 'forking' : s < k.range_at_s ? 'starting' : s >= k.done_at_s ? 'done' : 'rendering';
  const at = done > 0 ? k.frame_done_at_s[done - 1] - 0.6 : k.range_at_s + 4.0;
  const n = Math.max(0, Math.min(k.pictures - 1, Math.floor((at - k.rec_start_s) * K.tile_fps)));
  return { done, total, state, pic: s < k.range_at_s + 0.4 ? 'before.jpg' : `${k.source ? 'whole' : 'tile'}/s${k.tile}/${four(n + 1)}.jpg` };
}
