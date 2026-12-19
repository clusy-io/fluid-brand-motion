# Fluid Sandboxes: GPU desktops, forked into a render swarm

[All assets](../../) · [Brand guide](../../brand/) · [The Sandbox film's style guide](../fluid-sandbox/)

**Draft 2** &nbsp; 19 December 2026 &nbsp; / &nbsp; 33.0 s &nbsp; / &nbsp; 1920 × 1080 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; no voice, music only

A launch film for desktops in Fluid Sandboxes. Big type on the indigo sheet, then real footage: a Fluid desktop running Blender, forked into eight, nine windows rendering one animation, the frames joined, the time and the price. It replaces the first draft (a drawn machine and a made-up city), which is in this folder's history.

## What is real

Every picture of a desktop is a screen recording of one run on Fluid's development environment on 19 December 2026, and every number on screen was measured in that run or on the laptop named below. Nothing is multiplied.

| On screen | What it is | Measured |
|:---|:---|:---|
| The desktop, Blender opening | The source sandbox's screen, recorded inside it at 10 pictures a second | Desktop from a template running in 1.9 s |
| The scene | Blender's **Classroom** demo scene by Christophe Seux (CC0), with its own 145-frame camera move | 1920 × 1080, Cycles, 64 samples, Open Image Denoise |
| fork() | `POST /v1/sandboxes/{id}/fork` with `count` 8 | Answered in 2.01 s; all nine rendering 15.8 s after the ask |
| The wall | The nine desktops' own recordings, as a time-lapse; each tile's count and finish time are its own | 16 or 17 frames each, about 10.1 s a frame on a T4 |
| 3 min 13 s | The fork asked to the last of the 145 frames written | 193.1 s |
| $0.46 | 1,647 sandbox seconds at the T4 sandbox's price, $1.00 an hour by the second | Counted from the ask for all nine |
| 2 h 52 min | The same file on a MacBook Pro (M5, 10 cores), Cycles on the CPU | 71.4 s a frame, from six frames' CPU time; the whole 145 were not rendered there |
| 54× | 2 h 52 min over 3 min 13 s | |

Two things a careful viewer should know, and the film's small print says the first: the laptop figure is the laptop's **CPU**. On that Mac's GPU a frame takes about as long as on one T4, so against a laptop that renders on its GPU the swarm's gain is the number of sandboxes (about 8 times here), not 54. And the laptop's time is computed from six frames, not a run of all 145.

The run's record, scripts and raw files: `fluid-research/sandbox/2026-12-19_film-take` (the take: `scripts/take.py`; the laptop: `raw/laptop.json`).

## The story, on the beat

The music is 33 seconds of a 195 BPM big band track; every cut is on one of its hits ([`T` in lib.js](film/lib.js)).

| Seconds | Scene | What the viewer sees |
|:---|:---|:---|
| 0.0–4.1 | Title | **Fluid Sandboxes / are now / full GPU desktops.** One line a hit. |
| 4.1–8.1 | The desktop | The real desktop; Blender opens on the scene. *A real Linux desktop. One NVIDIA T4. Running in 1.9 s.* |
| 8.1–10.5 | The ask | **Give your / agent swarms / GPU sandboxes.** |
| 10.5–13.9 | The job | Blender rendering frame 1 in its window, at its own speed. *On a laptop: 2 h 52 min*, counting down. |
| 13.9–15.5 | fork() | The one screen becomes nine on the brass stabs. |
| 15.5–21.9 | The wall | Nine windows render their shares; a clock, a frame count and the cost run; the frame goes into two of the windows and back. |
| 21.9–22.9 | Done | **145 frames. Done.** |
| 22.9–26.6 | Joined | The finished animation plays; a strip shows whose frames are on screen. |
| 26.6–29.6 | The result | One laptop, 2 h 52 min, struck through. Nine sandboxes, 3 min 13 s. **54× faster.** $0.46 for the whole render. |
| 29.6–33.0 | End | The lockup, one line, one address, on the track's last chord. |

## A voice, if one is added

The film is cut to stand without a voice. If one is recorded, these lines fit the scenes (about 62 words; start each at the second given):

| At | Line |
|:---|:---|
| 0.2 | Fluid Sandboxes are now full GPU desktops. |
| 4.3 | A real Linux desktop on a real GPU, running in two seconds. |
| 8.2 | So give your agent swarms GPU sandboxes. |
| 10.7 | Here is a real render: 145 frames. On a laptop, nearly three hours. |
| 14.0 | Fork the desktop into eight. |
| 15.8 | Nine sandboxes, each rendering its share. |
| 22.0 | Done, and joined. |
| 26.7 | Three hours became three minutes, for forty-six cents. |
| 29.8 | Fluid Sandboxes. GPU desktops your agents can fork. |

## Music

"Swing Has Swung" by Shane Ivers, CC BY 4.0: free for commercial use **with a credit wherever the film is posted** ([the line to paste](music/CREDIT.md)), or 30 USD for a licence with no credit.

## Change it

| Change | File |
|:---|:---|
| The words, where the cuts fall, how the numbers are worded | [lib.js](film/lib.js) |
| The scenes | [film.js](film/film.js) |
| Type sizes and positions | [film.css](film/film.css) |
| The measured numbers | [take.js](film/take.js): made by [assets.py](assets.py) from the take's files; run the take again and make it again, do not edit it |
| The music | [build.sh](build.sh) cuts it from `music/`; a different track needs its own hit times in `T` |

## Preview and render

```sh
(cd ../fluid-sandbox/edit && npm ci)      # once: the browser driver
python3 assets.py                          # once: the pictures, from the take's folder (about 1 GB in out/assets)
node render.mjs serve                      # the live preview, with Play and a scrubber
node render.mjs still 5 14.3 22            # stills at those seconds -> out/stills/
./build.sh                                 # music, 792 frames, out/fluid-sandboxes-render-swarm-1080p.mp4
./build.sh 2                               # the same at 3840 x 2160
```

The recordings and rendered frames are not in this repository (about 600 MB); they are in the research folder named above.
