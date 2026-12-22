# Fluid Sandboxes: a vision model learns to write CAD code

A film of 32 seconds, 1920x1080, 60 frames a second. A picture of a machine part goes in, a small open vision model writes the
CadQuery code that builds it, and an hour and a half of training on one GPU is the difference between code that fails and code
that builds the part.

- Every solid in the film is what the model's own code built, line by line. The pictures of them are drawn by our own path tracer.
- The desktop is a recording of a Fluid GPU desktop's own screen, with a small viewer that plays the model's saved answers.
- Every number comes from `film/take.js`, which the research folder's `scripts/numbers.py` makes from the run's records.
- The end card has an empty place for a price: fill `price` in `film/take.js` when there is one.

`film/` is the page, a pure function of time (`node render.mjs still 0 5.2 ...`, `node render.mjs serve`); `build.sh` draws and encodes the film.
The shots (`out/assets`) are not in the repository: the research folder `2026-12-22_training-demos/parts` holds the scripts that make
them (`scripts/inside/shots.py`, `record.sh`, `cut.py`) and the whole account of the run (its `README.md`).

Music: `music/CREDIT.md`. Type: Geist and Geist Mono (OFL 1.1, `../fluid-sandbox/edit/overlay/fonts/OFL.txt`).
