# Fluid Sandboxes: a model learns to play a game by looking at the screen

A 35.7 s film, 1920 x 1080, 60 pictures a second, music and no voice. Draft 2, 22 December 2026.

## What it shows, and what is real

Inkling 2 Mini gets one picture of our own game (560 x 320 pixels) and answers one key. It was trained for 90 minutes on one
NVIDIA L4 in a Fluid sandbox, from a scripted teacher. All play is the model's own, from saved runs, drawn again by the game's own code and
screen-recorded on a T4 desktop on Fluid Sandboxes. Every number on screen comes from the run's files, through `film/take.js`
(written by the take's `takejs.py`, not by hand). The take, its scripts, the full table and the licences:
`fluid-research/sandbox/2026-12-22_training-demos/screen` (the owner's research folder).

## Scenes (`film/film.js`; its clock is the track's, 121 beats a minute, four turns of the game to a beat)

| Beat | |
|:---|:---|
| 0 | the trained model plays, full screen; the title in two white blocks above the runner |
| 8 | the game stops, the screen becomes the small picture the model is given: "One picture in, One key out"; three times, faster, then the picture is the screen again |
| 18 | "Before training": three falls, on beats 20, 22 and 23 |
| 24 | the graph: levels finished of 32 it never trained on, one block for each test (24 at the end); in the middle the pause, large and held: "Paused mid-training, step 154", "Resumed at the next step, step 155", as it was |
| 36 | the real desktop: the replay in a window, the training's log beside it; then into the window |
| 42 | the same run full screen, "90 minutes on one GPU", to its end on beat 46: one of the 8 levels it still fails, held |
| 50 | above, the untrained model fails eight levels, a hit on nearly every beat; below, the trained one runs through one level and slows at the flag; the count of each |
| 64 | the name, "for training vision models"; "fluid.sh" on the track's last hit (beat 69) |

No price and no GPU name on the screen: it was trained on a GPU customers cannot have yet. The place for a price is in `name()` and in
`facts.price`.

## Build

`./build.sh`. Needs `out/assets` (the recordings, made by the take's `scripts/inside/make.sh` on a T4 desktop; not in this
repository), Node 20+, Python 3, FFmpeg, Chrome (`CHROME_PATH`, `CHROME_ARGS`) and playwright-core in `../fluid-sandbox/edit`.
Built inside a Fluid sandbox by the take's `scripts/film.py`. Live preview: `node render.mjs serve 4181`.

Music: "Ode to Synths", Alejandro Magaña, Mixkit (`music/CREDIT.md`).
