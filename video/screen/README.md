# Fluid Sandboxes: a model learns to play a game by looking at the screen

A 38.2 s film, 1920 x 1080, 60 pictures a second, music and no voice. Draft 1, 22 December 2026.

## What it shows, and what is real

Inkling 2 Mini gets one picture of our own game (560 x 320 pixels) and answers one key. It was trained for 90 minutes on one
NVIDIA L4 in a Fluid sandbox, from a scripted teacher. All play is the model's own, from saved runs, drawn again by the game's own code and
screen-recorded on a T4 desktop on Fluid Sandboxes. Every number on screen comes from the run's files, through `film/take.js`
(written by the take's `takejs.py`, not by hand). The take, its scripts, the full table and the licences:
`fluid-research/sandbox/2026-12-22_training-demos/screen` (the owner's research folder).

## Scenes (`film/film.js`; its clock is the track's, 121 beats a minute, four turns of the game to a beat)

| Beat | |
|:---|:---|
| 0 | the trained model plays, full screen; the title stands in the game's sky, behind the runner |
| 8 | the game stops, the screen becomes the small picture the model is given: "One picture in, One key out"; three times, faster |
| 18 | "Before training": three falls, each on its beat |
| 26 | the graph: levels finished of 32, one block for each test; the pause and the resume in the middle, as it was |
| 39 | the real desktop: the replay in a window, the training's log beside it; then into the window |
| 46 | the full run |
| 52 | the same level before and after, from the same moment, with the count of each |
| 68 | the name; "fluid.sh" on the track's last hit (beat 73) |

## Build

`./build.sh`. Needs `out/assets` (the recordings, made by the take's `scripts/inside/make.sh` on a T4 desktop; not in this
repository), Node 20+, Python 3, FFmpeg, Chrome (`CHROME_PATH`, `CHROME_ARGS`) and playwright-core in `../fluid-sandbox/edit`.
Built inside a Fluid sandbox by the take's `scripts/film.py`. Live preview: `node render.mjs serve 4181`.

Music: "Ode to Synths", Alejandro Magaña, Mixkit (`music/CREDIT.md`).
