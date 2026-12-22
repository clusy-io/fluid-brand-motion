# Full GPU desktops for reinforcement learning: the maze film

35.0 seconds, 1920x1080, 60 frames a second, music and no voice. The subject is the GPU desktop; a maze chase in which the chasers learn to
hunt, trained and drawn on one Fluid desktop sandbox with one NVIDIA T4, is the example. (The film before it, about the training itself, is commit
80cdf77 of this branch.)

The film is a page (`film/index.html`) that is a pure function of time: `render.mjs` draws every frame of it in Chrome, and
`build.sh` puts the frames and the music together. It was built inside a sandbox.

| from | what is seen |
|---:|:---|
| 0.0 s | the chase, close, under "The fastest GPU desktops for reinforcement learning."; the runner is caught at 4.0 s and the light goes out |
| 4.5 s | "One ask to an agent.", and the ask, typed in a white block |
| 7.3 s | the block opens into the real desktop: "Its own GPU desktop." |
| 9.8 s | to that desktop's `nvtop`: "Its own NVIDIA GPU." |
| 12.3 s | into its window "maze: one game"; the chasers close in: "Trains and draws on the same GPU."; caught at 18.1 s, when the band comes back |
| 19.6 s | four more catches from other games, a beat each, each with a part of the machine |
| 21.6 s | the camera falls back from the first maze to all of them: "8,192 games at once on one GPU" |
| 26.6 s | the wall falls into its own window on the desktop; the desktop's real 30 minutes run by in 1.5 s beside what they cost, 50 cents |
| 31.1 s | the name, the price, fluid.sh |

- `film/lib.js`: the clock (every cut on a beat of the track). `film/film.js`: the scenes. `film/kit.js`: the machinery
  shared with the Quake film. `film/take.js`: the numbers, written by a script from the run's records, never by hand.
- The footage (`out/assets`, not in git) is recorded from the sandbox's own screen. The scripts that train, draw, record and
  cut it, and the records behind every number, are in the research folder: `sandbox/2026-12-22_training-demos/maze`.
- Music: `music/CREDIT.md`. Type: Geist (SIL Open Font License), in `../fluid-sandbox/edit/overlay/fonts`.

## The upright film

`film/tall.html`, 1080x1920, for a phone: the same length, clock, cuts, words, numbers and music, laid out again. `SHAPE=tall ./build.sh` renders it.

- `film/tall.js` says where everything is, `film/tall.css` what differs from `film/film.css`. Clock, numbers and machinery are the wide film's own files.
- What must be read stands between 14% and 65% of the height and 6% from each side; the apps lay their buttons over the rest.
- The mazes are drawn again upright (`out/assets/tall/{hook,wall,q1..q4}`, not in git) by the same trained policies in the same games; the last wall is 51 games
  across and 161 down, so all 8,192 are in the frame. The desktop is the wide film's recording: whole across the width, then its GPU's monitor, then its game's window.
- The scripts that draw it are in the research folder: `sandbox/2026-12-22_training-demos/maze/tall`.
