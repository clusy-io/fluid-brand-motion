# Vertical versions of the first films (1080 x 1920)

Reels, Shorts and TikTok versions of three films in this folder's neighbours: `render-swarm`, `quake-tournament` (the
one-minute film and the three episodes) and `model-render`. Each is laid out again for a tall frame. Nothing is a crop of
the finished wide film, and there is no blurred copy behind.

A page loads the wide film's own `take.js` and `lib.js`: the same numbers, the same words, the same clock. Lines are broken
again, never reworded: `broken()` in `kit.js` stops the page when a line is not the wide film's, word for word. The sound is
the wide film's stream, copied bit for bit.

Words stand between 14% and 65% of the height, with 6% free at each side. The first picture has the hook whole.

| File | What |
| --- | --- |
| `kit.js`, `kit.css` | what the pages share: windows onto pictures, type, the name, the grid, the wipe, the graph, the player |
| `swarm.*`, `swarm-run.js` | the render swarm: the desktop whole, then nine desktops three by three, then the valley over the whole frame |
| `quake.*`, `episode.*`, `quake-kit.js` | the tournament: the player's screen fills the frame, the other's stands small under it |
| `model.*` | the building: 22 views three wide, then four finished views over the whole frame |
| `need.mjs` | lists the pictures the swarm page needs |
| `segments.py` | copies the seconds the Quake films show out of the matches' recordings, without coding them again |
| `assets.py` | makes the pages' pictures (in `out/assets`, not committed) |
| `render.mjs`, `build.sh` | stills, frames, the finished file |

## Make one again

On a machine with Node 20+, FFmpeg, Chrome and `playwright-core` (`npm ci` in `../fluid-sandbox/edit`):

```sh
python3 assets.py swarm IN          # or model, quake: assets.py says what IN holds
FILM=swarm node render.mjs still 0 16.2 29 33.9
FILM=swarm SOUND=swarm.m4a sh build.sh
FILM=episode EP=sf1 SOUND=episode-sf1.m4a sh build.sh
```

The building is the architect's own model. No picture of it is in this repository, and none may be added.
