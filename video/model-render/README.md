# Fluid Sandboxes: 22 GPU sandboxes render an architect's model (film 4 of the series)

A 40-second film in the series' form (`../render-swarm`, `../robot-walk`): large light type on the indigo sheet, real
pictures, one comparison, the price. Same clock, music cut and type as `../robot-walk`.

What it shows, in order: "Fastest GPU VMs for 3D rendering."; a Fluid desktop with the model open in Blender
(37.6 million triangles); "Give your agents GPU sandboxes / to render 22 views N× faster"; one view rendered in
Blender's window; `fork()`, one screen becomes 22; the 22 sandboxes, one view each, as a time-lapse of their own
clocks, each tile taking its finished picture at its measured end; four of the pictures large; one T4 against the 22
as two bars; the closing terms and "$1 / GPU hour for NVIDIA T4".

## Where the pictures and numbers come from

The measured run of 20 December 2026 on production, recorded in the research folder
(`fluid-research/sandbox/2026-12-20_rhino-render`, its README has every number and what is not claimed).
`assets.py RAW_DIR` reads that run's records and writes `out/assets/` and `film/take.js`; nothing on screen is typed
by hand. `out/` is not committed: the model is its architect's, and its pictures stay out of this repository.

- Both times are processing only, on each sandbox's own clock, from Blender's start to its last picture written
  (the model's load included). Starts and forks are in neither.
- The wall's time-lapse runs at three speeds (`take.js`, `lapse`): fast to just before the first picture, slowly
  while most arrive, fast to the last. The clock under it always shows the run's own time.
- A tile shows the source's screen, dimmed, until its own picture is written: the copies rendered with no window.
- The desktop's recording was made after the timed run, on the source sandbox: the same model and one of the same
  views, rendered in Blender's window at 1920 x 1080 so that it can be watched.

## Build

    python3 assets.py [RAW_DIR]     # pictures and take.js (--draft while the baseline still runs: its end is estimated)
    ./build.sh [1|2]                # 1080p or 2160p -> out/fluid-sandboxes-model-render-*.mp4
    node render.mjs serve 4180      # live preview: http://127.0.0.1:4180/model-render/film/index.html

It was built inside the source sandbox (the research folder's `scripts/filmbuild.py`), not on a laptop.
Music: "Swing is the Answer", Diego Nava, Mixkit (`music/CREDIT.md`).
