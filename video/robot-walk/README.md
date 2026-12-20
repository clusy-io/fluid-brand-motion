# Fluid Sandboxes: a live robot-training run, forked into nine

A 39.8 s film for robotics people, in the format of `../render-swarm` (the same type and music, four bars longer), no
voice. Draft 2, 19 December 2026.

## What it shows, and what is real

Every picture of a desktop or a robot comes from one measured run on Fluid Sandboxes (development, nine T4
sandboxes), and every number on screen from that run's files (`film/take.js`, made by `assets.py`).

- A Fluid desktop trains a Unitree G1 to walk: mjlab's own task (`Mjlab-Velocity-Flat-Unitree-G1`) and PPO settings,
  4,096 simulated robots on one T4. The desktop is a screen recording.
- At iteration 327 the sandbox is forked into 8. The fork carries the running trainer; each copy takes a different
  reward and goes on from the next iteration. The wall shows the nine policies at iterations 300, 600, 800, 1,000 and
  1,500: each tile is a rollout its own sandbox filmed (the robot set down, told to walk at 1 m/s), at the rollout's
  own speed (4% under: 25 pictures a second played at 24).
- Six of the forks' last policies walk, large, three at a time (an upright cut of each sandbox's own rollout).
- The bars ("Your computer, one T4" against "Fluid Sandboxes, nine T4s"): the nine runs took 1 h 07 min on the forked
  sandboxes; one T4 doing the same in turn (the shared start
  once, then nine branches) would take 7 h 45 min. That second figure is computed from the measured run, not run.

The take, its scripts and the full table: `fluid-research/sandbox/2026-12-19_robot-walk` (the owner's research folder).

## Words on screen

| | |
|:---|:---|
| 0:00 | [Fluid] Fastest GPU VMs for reinforcement learning. |
| 0:03 | the desktop, held four seconds: Unitree G1 in mjlab, 4,096 simulated robots, One NVIDIA T4 |
| 0:07 | Give your agents GPU sandboxes |
| 0:10 | to train robot policies 7× faster (held four seconds) |
| 0:14 | One training run · PPO · 38,000 steps a second. One run tries one reward function |
| 0:17 | fork() · POST /v1/sandboxes/{id}/fork { "count": 8 } |
| 0:19 | The live run, forked: 9 reward functions (time and iteration under the wall) |
| 0:25 | three forks walking, then three more: Unitree G1 · asked to walk at 1 m/s. Each trained 64 minutes on one T4 |
| 0:30 | 9 training runs: Your computer (one T4) 7 h 45 min, Fluid Sandboxes (nine T4s) 1 h 07 min. 7× faster |
| 0:35 | [Fluid Sandboxes] for rendering, inference, fine-tuning, simulations, training, robotics |
| 0:37 | $1 / GPU hour for NVIDIA T4 |

## The owner's notes

After draft 1 (19 December): "let's not give your agents swarms. Give your agents GPU sandboxes"; the opening:
"just say fast GPU VMs for reinforcement learning", then "Instead of fast, actually say fastest"; the comparison:
"do like computer instead of one GPU"; "show a bit more examples of walking, like maybe different forks"; "take a bit
of a pause after the first time you show the desktop", and after the speed. "Fastest" is his claim: nothing in the
take compares Fluid with anyone else.

## Build

`./build.sh [SCALE]` (1 = 1080p, 2 = 2160p). Needs Node 20+, Python 3, FFmpeg and `npm ci` in
`../fluid-sandbox/edit`. `RAW=<the take's raw folder>` when it is not the default. `CHROME_PATH` and `CHROME_ARGS`
name a browser and its flags (in a container: `--no-sandbox`). Both drafts were built inside a Fluid sandbox by the
take's `scripts/filmbuild.py`. Live preview: `node render.mjs serve 4181`.

Music: "Swing is the Answer", Diego Nava, Mixkit (`music/CREDIT.md`): the first film's cut begun four bars earlier
(from 1:05.22 of the track).
