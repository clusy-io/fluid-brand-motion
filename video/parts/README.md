# Fluid Sandboxes: we gave an agent the best GPU VM on the market and went to sleep

A film of 32 seconds, 1920x1080, 60 frames a second. An agent gets one ask and a GPU sandbox of its own. In one night it makes the data, trains a small
model to turn pictures into 3D parts, tests it and stops the sandbox. The film shows the parts, the desktop you can watch it on, and the night's clock times.

- Every solid in the film is what the trained model's own code built. The pictures of them are drawn by our own path tracer; the opening is the same
  footage run backwards, its light turned over and tinted.
- The desktop is a recording of a Fluid GPU desktop's own screen, with a small viewer that plays the model's saved answer.
- Every clock time and number comes from `film/take.js`, which the research folder's `scripts/numbers.py` makes from the sandbox's records.

`film/` is the page, a pure function of time (`node render.mjs still 0 5.2 ...`, `node render.mjs serve`); `build.sh` draws and encodes the film.
The shots (`out/assets`) are not in the repository: the research folder `2026-12-22_training-demos/parts` holds the scripts that make
them (`scripts/inside/shots.py`, `take2.sh`, `cut.py`) and the whole account of the run (its `README.md`).

`SHAPE=tall sh build.sh` makes the same film laid out for a phone held upright, 1080x1920 (`film/index.html?shape=tall`); its shots are `build_tall` and `wall_tall`.

Music: `music/CREDIT.md`. Type: Geist (OFL 1.1, `../fluid-sandbox/edit/overlay/fonts/OFL.txt`).
