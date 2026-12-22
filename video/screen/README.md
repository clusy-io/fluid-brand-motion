# Fluid Sandboxes: a GPU sandbox paused in the middle of a run

A 33.7 s film, 1920 x 1080, 60 pictures a second, music and no voice. Recut 2, 22 December 2026: recut 1 with the model's
name, Inkling 2 Mini, in the prompt and on a small tag in every picture of the game. The earlier film, about the training
itself, is in this branch's history (draft 2: 3d4088a).

## What it shows, and what is real

A model learned to play our own game in a GPU sandbox with one NVIDIA L4. In the middle of the run the sandbox was paused at step 154 and resumed at step
155; the resume took 8.3 seconds and the 21.3 GiB on the card were the same before and after. The steps, the clock times and the memory
come from the run's records, through `film/take.js` (written by the take's `scripts/recut.py`, not by hand). All play is the model's own, from saved
runs, drawn again by the game's code and screen-recorded on a T4 desktop on Fluid Sandboxes. The runner's stop in the air is the film's picture of the
pause, not a recording of it, so the run's own log stands beside it. The take, its scripts and the licences:
`fluid-research/sandbox/2026-12-22_training-demos/screen` (the owner's research folder).

## Scenes (`film/film.js`; its clock is the track's, 121 beats a minute, four turns of the game to a beat)

| Beat | |
|:---|:---|
| 0 | the trained model plays, full screen; "Give your agent / its own GPU." whole from the first frame |
| 8 | the title's lower block becomes the prompt; "One ask to an agent.", "A full GPU sandbox."; the prompt opens into the desktop |
| 16 | the real desktop: the untrained model falls in a window, the run's log beside it; then into the window, "A whole NVIDIA L4, 24 GB." |
| 32 | one run; "8 vCPU, 16 GB, a shell."; the log's lines come in beside it |
| 42 | paused: one still picture and complete silence for eight beats; "Paused at step 154.", "21 GB of GPU memory, kept." |
| 50 | "Resumed at step 155, in 8 seconds."; the runner and the music go on from where they stopped; the flag |
| 60 | the name, "GPU sandboxes you can pause.", the price; "fluid.sh" on the track's last hit (beat 65) |

## Recut 2 was drawn over recut 1

The finished film is recut 1 with the new words and the tag drawn over its decoded pictures by the take's `scripts/name_it.py`; the sound was
copied. `film/film.js` (`model()`) puts the same tag at the same places, checked by numbers for every picture, but a full render from this source has not been
made since.

## The upright film

`SHAPE=tall ./build.sh` makes the same film at 1080x1920 (`out/film-tall.mp4`); the page is the same with `?shape=tall`. `film/tall.js` holds its places, nothing
else; clock, cuts, words and music come from `film/film.js` and `film/take.js`. It needs `out/assets/tall` (the take's `scripts/inside/tall.py`: the
game drawn again upright from the same saved runs) and `out/assets/desk`.

## Build

`./build.sh`. Needs `out/assets` (the recordings, made by the take's `scripts/inside/make2.sh` on a T4 desktop; not in this
repository), Node 20+, Python 3, FFmpeg, Chrome (`CHROME_PATH`, `CHROME_ARGS`) and playwright-core in `../fluid-sandbox/edit`.
`./build.sh music` makes the music alone. Live preview: `node render.mjs serve 4181`.

Music: "Ode to Synths", Alejandro Magaña, Mixkit (`music/CREDIT.md`).
