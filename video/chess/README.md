# Chess: a small language model learns to play (Fluid Sandboxes)

34.7 seconds, 1920 x 1080, 60 pictures a second, music, no voice. Every board in it is a saved game of the model, played back
by our own viewer; the numbers come from the run's files. The run, its method and every number's source are in the research
folder `fluid-research/sandbox/2026-12-22_training-demos/chess/README.md`.

- `viewer/`: the six pieces (`pieces.js`, drawn for this film), the board and its games (`view.js`, `game.js`), the page shown on the
  desktop (`live.html`).
- `film/`: the film as a pure function of time, `window.renderAt(seconds)` (`film.js`), type and transitions (`kit.js`), and
  `take.js`, the games, ratings and texts, made by the research folder's `scripts/export.py`. Never written by hand.
- `render.mjs`, `build.sh`: every frame in a browser on a GPU, then FFmpeg. `node render.mjs serve` is a live preview.
  The recorded desktop (`out/assets/desk/*.jpg`) is not in the repo; it is in the research folder's `raw/`.
- `music/`: "The Snail" by Eugenio Mininni, Mixkit's free licence (`music/CREDIT.md`), a waltz at 129 beats a minute. Bars
  of three beats; the scenes change on the first beat of a bar.

Scenes: the mate that ends its game (0 to 4 s); what it writes before training and after two minutes, and how that is
refused (4 to 10 s); the real desktop, close when the move is being written (10 to 13 s); one position, two answers (13 to 17 s); every game as a
small board (17 to 22 s); into one of them, to the mate (22 to 31 s); the name (31 to 35 s). The end card has no price and no GPU's
name; the place for a price is `PRICE` in `film.js`.
