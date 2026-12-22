# Chess: the best GPU VMs for model training (Fluid Sandboxes)

34.7 seconds, 1920 x 1080, 60 pictures a second, music, no voice. The film is about the GPU sandbox; chess is what
ran in it. Every board is a saved game of the run, played back by our own viewer. The run, its method and every number's source are in the research
folder `fluid-research/sandbox/2026-12-22_training-demos/chess/README.md`.

- `viewer/`: the six pieces (`pieces.js`, drawn for this film), the board and its games (`view.js`, `game.js`), the page shown on the
  desktop (`live.html`).
- `film/`: the film as a pure function of time, `window.renderAt(seconds)` (`film.js`), type and transitions (`kit.js`), and
  `take.js`, the games, made by the research folder's `scripts/export.py`. Never written by hand.
- `render.mjs`, `build.sh`: every frame in a browser on a GPU, then FFmpeg. `node render.mjs serve` is a live preview.
  The recorded desktop (`out/assets/desk/*.jpg`) is not in the repo; it is in the research folder's `raw/`.
- The tall film, 1080 x 1920, is the same page with `?shape=tall`: `SHAPE=tall sh build.sh`. Same words, cuts and sound; the wall is 44 by 84
  boards, the cameras stand closer, and everything that is read stays between 14% and 65% of the height, 6% clear of the sides.
- `music/`: "The Snail" by Eugenio Mininni, Mixkit's free licence (`music/CREDIT.md`), a waltz at 129 beats a minute. Bars
  of three beats; the scenes change on the first beat of a bar.

Scenes: the hook over the falling king (0 to 4 s); one ask, and the block it is typed in opens into the recorded desktop (4 to 11 s); the
flight over 3,696 boards, 84 by 44 (11 to 17 s); into one of them, to the mate (17 to 24 s); the hourly price times the hours, one L4, at
Modal and with us (24 to 31 s); the name and the price (31 to 35 s). The hook is one line, `HOOK` in `film.js`. The first cut, about the
training itself, is commit 4e3ae60.
