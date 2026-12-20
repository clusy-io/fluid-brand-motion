# Fluid Sandboxes: four AI models play a Quake II RTX tournament

A one-minute film (1920x1080, 30 frames a second) of a real tournament played on 20 December 2026: GPT-6.3 Astra,
GPT-6 Luna, Claude Fable 5.2 and Claude Opus 5.5, each playing Quake II RTX through a screen, mouse and keyboard in
a Fluid GPU sandbox. Record, method and every file: the research folder
`fluid-research/sandbox/2026-12-20_quake-tournament/` (its README says what a model is given and how the score is
counted).

- `film/index.html`, `film.js`, `film.css`, `lib.js`: the film as a function of time (`window.renderAt(t)`), in the
  look of the earlier Sandbox films. The type and the bracket are drawn; the match pictures are real recordings.
- `film/take.js`: made by the research folder's `scripts/pick.py` from the matches' records: every name, score, kill
  line and caption. Not written by hand.
- `out/assets/`: the highlights' pictures, cut from the screen recordings by `scripts/inside/cut.py` at the game's own
  speed (the recordings ran ten times slower, as the game did). Not in the repository.
- `build.sh`: music, every frame (`render.mjs`, Playwright), one MP4. It was built inside a sandbox
  (`scripts/film.py` of the research folder).
- `music/`: the same track as the earlier films, from 49.2 s (see `music/CREDIT.md`).

What the film says, and where it comes from: the bracket and scores (each match's `result.json`); the kill lines are
the game's own obituary lines; a caption under a highlight is what that model wrote it saw in its turn before the
kill; "the game's clock ran 10x slow" is `timescale 0.1`, and the pictures are shown at the game's own speed.
