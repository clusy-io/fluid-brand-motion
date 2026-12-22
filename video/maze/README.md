# A chase in which both sides learn: the film

35.0 seconds, 1920x1080, 60 frames a second, music and no voice. A maze chase in which the runner learns first and the three
chasers learn to surround it, trained and drawn in one Fluid desktop sandbox with one NVIDIA T4.

The film is a page (`film/index.html`) that is a pure function of time: `render.mjs` draws every frame of it in Chrome, and
`build.sh` puts the frames and the music together. It was built inside a sandbox.

| from | what is seen |
|---:|:---|
| 0.0 s | the chase, close: "Nobody told them to surround it." |
| 5.0 s | the picture falls into its window on the desktop, the training running beside it; then into that window |
| 8.0 s | the same start played by the policies of minute 0 and of minute 1, side by side, then into the second of them |
| 13.1 s | the chasers learn: one shot that closes in on the runner; it is caught at 18.1 s, when the band comes back |
| 19.6 s | four more catches from other games, a beat each |
| 21.6 s | the first catch's shot goes on: the camera falls back from that maze to 4,096 games, a column for each moment of the training; every maze becomes one plain tile, as bright as the share of it that was lit when its game ended; under them the axis from 0 to 30 minutes, over them the line of the same share |
| 27.1 s | what it took, over live games |
| 30.1 s | the name, the price, fluid.sh |

- `film/lib.js`: the clock (every cut on a beat of the track). `film/film.js`: the scenes. `film/kit.js`: the machinery
  shared with the Quake film. `film/take.js`: the numbers, written by a script from the run's records, never by hand.
- The footage (`out/assets`, not in git) is recorded from the sandbox's own screen. The scripts that train, draw, record and
  cut it, and the records behind every number, are in the research folder: `sandbox/2026-12-22_training-demos/maze`.
- Music: `music/CREDIT.md`. Type: Geist (SIL Open Font License), in `../fluid-sandbox/edit/overlay/fonts`.
