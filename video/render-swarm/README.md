# Fluid Sandboxes: GPU desktops, forked into a render swarm

[All assets](../../) · [Brand guide](../../brand/) · [The Sandbox film's style guide](../fluid-sandbox/)

**Final cut** &nbsp; 19 December 2026 &nbsp; / &nbsp; approved by the owner for posting &nbsp; / &nbsp; 34.5 s &nbsp; / &nbsp; 1920 × 1080 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; no voice, music only

A launch film for desktops in Fluid Sandboxes. Large light type on the indigo sheet (sentence case, one colour, everything centred), then real footage: a Fluid desktop running Blender, forked into eight, nine windows rendering one flight over Yosemite Valley, the frames joined; then your laptop against Fluid Sandboxes as two bars that grow together; then what else the sandboxes are for, and the price. Earlier drafts are in this folder's history.

## The owner's notes so far, and what the film does with them

- **Nothing shakes or flashes.** A thing appears, by a rise out of its own edge or a fade, and then holds still. Screens do not drift. Scenes change behind a stepped wipe. The footage is held still too: a wall tile shows its window as it stood at its last finished frame (a recording played straight at 30 times speed shows every frame's noise settle), the single desktop is shown once Blender's view has settled, the joined video plays an even three frames to a picture with its frames blended over five, and the wall has one slow look into its middle window.
- **Large type, centred, one colour.** Geist at 400, sentence case, a block's lines all one size (the size at which its longest line fills the frame). Capitals were tried in draft 4 and thrown out, and so was a second colour for some words. "Give your agent swarms GPU sandboxes" is one frame; "to render videos N× faster" is a frame of its own, held about two seconds.
- **The name in the wordmark's cells.** At the start and at the close, "Fluid Sandboxes" is the lockup followed by SANDBOXES drawn in the same block cells (`cellWord` in film.js): the owner's ask, and the one place the brand guide's "use the files" rule is stretched.
- **Square tags, no pills,** as fluid.sh's buttons are square; they only fade.
- **A nature scene:** Yosemite Valley at sunrise on real ground (below). No frame shows the desktop's wallpaper.
- **No numbers over the fork and the wall.** One bar under the wall: the time at its left end, the frames at its right.
- **The comparison is a graph and nothing else:** "Your laptop" and "Fluid Sandboxes", two bars from one floor that start together and climb at one speed (1.7 s for the taller), so their heights are the two times; "N× faster" very large. No cost.
- **The close:** the name, "for", and the changing word large in a white block; then the name over a very large "$1" and "/ GPU hour for NVIDIA T4".
- **Music with no credit and no fee** ([music/CREDIT.md](music/CREDIT.md)); he likes the track.
- **17×, as measured against the laptop's GPU:** his choice over the larger CPU figure.

## What is real

Every picture of a desktop is a screen recording of one run on Fluid's development environment on 19 December 2026, and every number on screen was measured in that run or on the laptop named below.

| On screen | What it is | Measured |
|:---|:---|:---|
| The scene | Yosemite Valley from Tunnel View toward Half Dome. The ground is the U.S. Geological Survey's 3D Elevation Program (public domain); granite, forest, firs, fog, haze and the low sun are made by [scene/make_yosemite.py](scene/make_yosemite.py) | 144 frames, 1920 × 1080, Cycles, 48 samples |
| The desktop | The source sandbox's screen, recorded inside it | A desktop from a template running in 2.2 s; the scene built there in 15 s |
| fork() | `POST /v1/sandboxes/{id}/fork` with `count` 8 | Answered in 1.98 s; all nine rendering within 40 s of the ask |
| The wall | The nine desktops' own recordings as a time-lapse; each tile's count and finish time are its own | 16 frames each, 12.0 s a frame on a T4 |
| 3 min 59 s | The fork asked to the last of the 144 frames written | 239.1 s |
| The laptop | The same file on a MacBook Pro (M5). On its GPU: 28.7 s a frame, 1 h 09 min for the video. On its CPU: 83.4 s a frame, 3 h 20 min | From four frames each; the laptop did not render all 144 |

**Which laptop figure the film states is one line** (`raw/laptop.json` of the take, then `python3 assets.py`): against the laptop's GPU the swarm is 17 times faster; against its CPU, 50 times. The film states the GPU's, the owner's choice. The run cost 0.56 USD (2,020 sandbox seconds at 1.00 USD an hour); the film does not say so.

The run's record: `fluid-research/sandbox/2026-12-19_film-take-2`. One thing found on the way: a fog whose density comes from a noise texture made Cycles end renders on the sandboxes' T4s with a GPU fault (5 of 8 desktops in a first attempt); the scene uses fog of one density, with which 400 frames rendered with no fault.

## The story, on the beat

The music is the last 32 seconds of a 180 BPM swing track; every scene begins on one of its beats ([`T` in lib.js](film/lib.js)). For 11 seconds the band plays, then eight bars of stop-time (one hit a bar), where the fork and the render sit; the band returns when the frames are done.

| Seconds | Scene |
|:---|:---|
| 0.0–3.4 | The name in cells, then **are now / full GPU desktops.** |
| 3.4–6.1 | The real desktop, Blender open on the valley; three square tags under it. |
| 6.1–8.8 | **Give your / agent swarms / GPU sandboxes** |
| 8.8–11.4 | **to render videos / N× faster**, held. |
| 11.4–13.4 | One desktop renders frame 1 in Blender's window, at its own speed. |
| 13.4–15.4 | `fork()`: the one screen becomes nine. |
| 15.4–22.7 | Nine sandboxes render it in parallel; one bar counts the time and the frames; the frame goes into the middle window and back, once. |
| 22.7–25.4 | The joined video plays; a strip shows whose frames are on screen. |
| 25.4–29.4 | Your laptop against Fluid Sandboxes: two bars, then **N× faster**. |
| 29.4–34.5 | The name, **for** training, inference, fine-tuning, rendering, robotics, simulations; then **$1** / GPU hour for NVIDIA T4. |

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
