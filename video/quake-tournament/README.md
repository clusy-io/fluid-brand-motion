# Fluid Sandboxes: four AI models play a Quake II RTX tournament

Four films (1920x1080, 60 frames a second) of a real tournament played on 20 December 2026 by GPT-6.3 Astra,
GPT-6 Luna, Claude Fable 5.2 and Claude Opus 5.5, each playing Quake II RTX through a screen, mouse and keyboard in
a Fluid GPU sandbox. Record, method and every file: the research folder
`fluid-research/sandbox/2026-12-20_quake-tournament/` (its README says what a model is given, how the score is
counted, and why the bracket was played twice: the films show the second run, with smooth hands).

- **A film a match** (`film/episode.html?ep=sf1 | sf2 | final`, 35.5 s each): the two models' names over the match's
  first highlight, how it is played (the two screens), six highlights (the live score, the game's own kill line, the
  other player's screen in the corner, what the model wrote it saw), the result, the bracket as it stands after the
  match, the name.
- **The one-minute film** (`film/index.html`, 59.5 s): the bracket, three or four highlights a match, the champion.
- `film/kit.js` is the machinery the episode page uses (pictures, screens, type, the grid, the wipe, the preview's
  player); `film/film.js` still carries its own copy of it. `film/lib.js` and `film/lib-ep.js` are the two clocks:
  every cut sits on a beat of the track.
- `film/take.js`: made by the research folder's `scripts/pick.py` from the matches' records: every name, score, kill
  line and caption, and each film's length. Not written by hand.
- `out/assets/`: the highlights' pictures, cut from the screen recordings by `scripts/inside/cut.py` at the game's
  own speed (the recordings ran ten times slower, as the game did), 60 a game second. Not in the repository.
- `build.sh`: music, every frame (`render.mjs`, Playwright), one MP4; `EP=sf1 sh build.sh` builds a match's film.
  Built inside sandboxes (`scripts/film.py` of the research folder).
- `music/`: the same track as the earlier films (see `music/CREDIT.md`); each film starts on a bar that makes it end
  on the track's last hit.

What the films say, and where it comes from: the bracket and scores (each match's `result.json`); the kill lines are
the game's own obituary lines; a caption under a highlight is what that model wrote it saw in its last turn before
the kill; "the game's clock ran 10x slow" is `timescale 0.1`, and the pictures are shown at the game's own speed.

Not checked by ear: the music's cut points (they are bar-aligned by the track's tempo, as in the earlier films).
