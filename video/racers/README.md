# Racers

The film sells the machine: a full GPU desktop for $1 an hour. The example is one ask to an agent, "Teach four cars to race
each other", and the race that came out of it.

The film is a page that is a pure function of time (`film/`, `renderAt(seconds)`), 1920x1080, 60 frames a second, cut on the
beats of its track (`music/CREDIT.md`). Every 3D picture in it was drawn by the GPU of one Fluid desktop from what the trained
drivers really did, and the desktop is a recording at its true speed. The words and the price are in `film/take.js`, each
shot's moment in `film/times.js`. Draft 2, the film about the four drivers, is commit 855d52f.

    npm ci                  in ../fluid-sandbox/edit (playwright-core)
    node render.mjs serve   the preview          node render.mjs still 1.2 6.5    single frames
    DRAFT=recut1 bash build.sh    out/fluid-sandboxes-racers-recut1-1080p.mp4
    SHAPE=tall bash build.sh      out/fluid-sandboxes-racers-vertical-1080x1920p60.mp4

The tall film (1080x1920) is the same page with `?shape=tall`: the same words, cuts, music and length, laid out again for a phone
held upright. A `|` in `film/take.js` breaks a line in the tall film and is a space in the wide one. Its 3D shots are drawn again
upright, each with a camera of its own, into `out/assets-tall`.

`out/assets` (the drawn shots, about 1 GB) is not in the repository. The trainer, the simulator, the 3D viewer, the recorded
race and how every number was measured are in the research folder, `2026-12-22_training-demos/racers`.
