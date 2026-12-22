# Racers

Four AI drivers learn to drive in Fluid Sandboxes. The simulator, the car, the circuit and the learning are the same for all
four; only the reward differs: calm steering, sliding, the inside edge, passing. Then they race each other.

The film is a page that is a pure function of time (`film/`, `renderAt(seconds)`), 1920x1080, 60 frames a second, cut on the
beats of its track (`music/CREDIT.md`). Every picture in it was drawn by the GPU of a sandbox from what the drivers really
did; the numbers are in `film/take.js`, the race's standings in `film/board.js`, each shot's moment in `film/times.js`.

    npm ci                  in ../fluid-sandbox/edit (playwright-core)
    node render.mjs serve   the preview          node render.mjs still 1.2 6.5    single frames
    bash build.sh           out/fluid-sandboxes-racers-draft1-1080p.mp4 (DRAFT=name for another)

`out/assets` (the drawn shots, about 1 GB) is not in the repository. The trainer, the simulator, the 3D viewer, the recorded
race and how every number was measured are in the research folder, `2026-12-22_training-demos/racers`.
