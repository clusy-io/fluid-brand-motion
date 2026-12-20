# Fluid Sandboxes: a live robot-training run, forked into nine

A 34.5 s film for robotics people, in the format of `../render-swarm` (same timeline, type and music), no voice.
Draft 1, 19 December 2026.

## What it shows, and what is real

Every picture of a desktop or a robot comes from one measured run on Fluid Sandboxes (development, nine T4
sandboxes), and every number on screen from that run's files (`film/take.js`, made by `assets.py`).

- A Fluid desktop trains a Unitree G1 to walk: mjlab's own task (`Mjlab-Velocity-Flat-Unitree-G1`) and PPO settings,
  4,096 simulated robots on one T4. The desktop is a screen recording.
- At iteration 327 the sandbox is forked into 8. The fork carries the running trainer; each copy takes a different
  reward and goes on from the next iteration. The wall shows the nine policies at iterations 300, 600, 800, 1,000 and
  1,500: each tile is a rollout its own sandbox filmed (the robot set down, told to walk at 1 m/s), at the rollout's
  own speed (4% under: 25 pictures a second played at 24).
- The best policy by a fixed measure walks full frame.
- The bars: the nine runs took 1 h 07 min on the forked sandboxes; one T4 doing the same in turn (the shared start
  once, then nine branches) would take 7 h 45 min. That second figure is computed from the measured run, not run.

The take, its scripts and the full table: `fluid-research/sandbox/2026-12-19_robot-walk` (the owner's research folder).

## Words on screen

| | |
|:---|:---|
| 0:00 | [Fluid Sandboxes] GPU desktops you can fork. |
| 0:03 | the desktop: Unitree G1 in mjlab, 4,096 simulated robots, One NVIDIA T4 |
| 0:06 | Give your agent swarms GPU sandboxes |
| 0:09 | to train robot policies 7× faster |
| 0:11 | One training run · PPO · 38,000 steps a second. One run tries one reward function |
| 0:13 | fork() · POST /v1/sandboxes/{id}/fork { "count": 8 } |
| 0:15 | The live run, forked: 9 reward functions (time and iteration under the wall) |
| 0:23 | Unitree G1 · walking at 0.9 m/s. Trained in 64 minutes on one T4 |
| 0:25 | 9 training runs: One GPU 7 h 45 min, Fluid Sandboxes 1 h 07 min. 7× faster |
| 0:29 | [Fluid Sandboxes] for rendering, inference, fine-tuning, simulations, training, robotics |
| 0:32 | $1 / GPU hour for NVIDIA T4 |

## Build

`./build.sh [SCALE]` (1 = 1080p, 2 = 2160p). Needs Node 20+, Python 3, FFmpeg and `npm ci` in
`../fluid-sandbox/edit`. `RAW=<the take's raw folder>` when it is not the default. `CHROME_PATH` and `CHROME_ARGS`
name a browser and its flags (in a container: `--no-sandbox`). Draft 1 was built inside a Fluid sandbox by the
take's `scripts/filmbuild.py`. Live preview: `node render.mjs serve 4181`.

Music: "Swing is the Answer", Diego Nava, Mixkit (`music/CREDIT.md`), the same cut as the first film.
