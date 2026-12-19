# Fluid Sandboxes: GPU desktops, forked into a render swarm

[All assets](../../) · [Brand guide](../../brand/) · [The Sandbox film's style guide](../fluid-sandbox/)

**Draft 3** &nbsp; 19 December 2026 &nbsp; / &nbsp; 34.5 s &nbsp; / &nbsp; 1920 × 1080 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; no voice, music only

A launch film for desktops in Fluid Sandboxes. Light type on the indigo sheet, then real footage: a Fluid desktop running Blender, forked into eight, nine windows rendering one flight over Yosemite Valley, the frames joined; then the same video on a laptop against the swarm, drawn as fluid.sh draws a race; then what else the sandboxes are for. Drafts 1 and 2 are in this folder's history.

## What changed from draft 2 (the owner's notes)

- **Nothing shakes or flashes.** Lines rise out of their own edge, screens glide, scenes change behind a stepped wipe.
- **A nature scene, not the classroom.** Yosemite Valley at sunrise, built on real ground (below).
- **Numbers as fluid.sh sets them:** light figures, a number above its small label, hairlines, pill labels; the comparison is the site's race (white paper, grey ink, the indigo accent).
- **The order he asked for:** "Give your agent swarms GPU sandboxes to render videos N× faster", the fork and the parallel render, a separate time comparison, then "Fluid Sandboxes for training, inference, fine-tuning, rendering, robotics, simulations".
- **Music with no credit and no fee** ([music/CREDIT.md](music/CREDIT.md)).

## What is real

Every picture of a desktop is a screen recording of one run on Fluid's development environment on 19 December 2026, and every number on screen was measured in that run or on the laptop named below.

| On screen | What it is | Measured |
|:---|:---|:---|
| The scene | Yosemite Valley from Tunnel View toward Half Dome. The ground is the U.S. Geological Survey's 3D Elevation Program (public domain); granite, forest, firs, fog, haze and the low sun are made by [scene/make_yosemite.py](scene/make_yosemite.py) | 144 frames, 1920 × 1080, Cycles, 48 samples |
| The desktop | The source sandbox's screen, recorded inside it | A desktop from a template running in 2.2 s; the scene built there in 15 s |
| fork() | `POST /v1/sandboxes/{id}/fork` with `count` 8 | Answered in 1.98 s; all nine rendering within 40 s of the ask |
| The wall | The nine desktops' own recordings as a time-lapse; each tile's count and finish time are its own | 16 frames each, 12.0 s a frame on a T4 |
| 3 min 59 s | The fork asked to the last of the 144 frames written | 239.1 s |
| $0.56 | 2,020 sandbox seconds at the T4 sandbox's price, $1.00 an hour by the second | |
| The laptop | The same file on a MacBook Pro (M5). On its GPU: 28.7 s a frame, 1 h 09 min for the video. On its CPU: about 85 s a frame, about 3 h 25 min | From four frames (GPU) and two (CPU); the laptop did not render all 144 |

**Which laptop figure the film states is one line** (`raw/laptop.json` of the take, then `python3 assets.py`): against the laptop's GPU the swarm is 17 times faster; against its CPU, about 51 times. This draft states the GPU's.

The run's record: `fluid-research/sandbox/2026-12-19_film-take-2`. One thing found on the way: a fog whose density comes from a noise texture made Cycles end renders on the sandboxes' T4s with a GPU fault (5 of 8 desktops in a first attempt); the scene uses fog of one density, with which 400 frames rendered with no fault.

## The story, on the beat

The music is the last 32 seconds of a 180 BPM swing track; every scene begins on one of its beats ([`T` in lib.js](film/lib.js)). For 11 seconds the band plays, then eight bars of stop-time (one hit a bar), where the fork and the render sit; the band returns when the frames are done.

| Seconds | Scene |
|:---|:---|
| 0.0–4.4 | **Fluid Sandboxes / are now / full GPU desktops.** |
| 4.4–7.4 | The real desktop, Blender open on the valley. *A real Linux desktop. One NVIDIA T4. Running in 2.2 s.* |
| 7.4–10.8 | **Give your agent swarms / GPU sandboxes / to render videos / N× faster.** |
| 10.8–13.4 | One desktop renders frame 1 in Blender's window, at its own speed. *1 desktop, 12 s a frame, 144 frames.* |
| 13.4–15.4 | `fork()`: the one screen becomes nine. |
| 15.4–22.7 | Nine sandboxes render it in parallel: a clock, a frame count and the cost; the frame goes into two windows and back. |
| 22.7–25.4 | The joined video plays; a strip shows whose frames are on screen. |
| 25.4–29.1 | The race: a laptop against nine sandboxes on one clock, then **N× faster**, the two times, the cost. |
| 29.1–34.5 | **Fluid Sandboxes for** training, inference, fine-tuning, rendering, robotics, simulations; then the lockup. |

## A voice, if one is added

| At | Line |
|:---|:---|
| 0.2 | Fluid Sandboxes are now full GPU desktops. |
| 4.6 | A real Linux desktop on a real GPU, running in two seconds. |
| 7.5 | Give your agent swarms GPU sandboxes, and render videos many times faster. |
| 10.9 | One desktop renders one frame at a time. |
| 13.5 | So fork it. |
| 15.6 | Nine sandboxes render the video in parallel. |
| 22.9 | A hundred and forty-four frames, joined. |
| 25.6 | An hour on a laptop. Four minutes on Fluid. |
| 29.2 | Fluid Sandboxes: for training, inference, fine-tuning, rendering, robotics and simulations. |

## Change it

| Change | File |
|:---|:---|
| The words, the closing terms, where each scene begins | [lib.js](film/lib.js) |
| The scenes and their motion | [film.js](film/film.js) |
| Type sizes, positions, colours | [film.css](film/film.css) |
| The measured numbers | [take.js](film/take.js): made by [assets.py](assets.py) from the take's files; do not edit it |
| The scene that is rendered | [scene/make_yosemite.py](scene/make_yosemite.py), then run the take again |
| The music | [build.sh](build.sh) cuts it from `music/`; another track needs its own beat times in `T` |

## Preview and render

```sh
(cd ../fluid-sandbox/edit && npm ci)      # once: the browser driver
python3 assets.py                          # once: the pictures, from the take's folder (about 700 MB in out/assets)
node render.mjs serve                      # the live preview, with Play and a scrubber: no render needed to try an edit
node render.mjs still 5 14.3 22            # stills at those seconds -> out/stills/
./build.sh                                 # music, 828 frames, out/fluid-sandboxes-render-swarm-1080p.mp4
./build.sh 2                               # the same at 3840 x 2160
```

The recordings and rendered frames are not in this repository; they are in the research folder named above.
