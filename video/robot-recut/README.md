# Train a robot, fork it while it trains

The robot walk film in the style of the racers film: full-screen 3D pictures, very large words, the real desktop, one graph, the name. 36.4 seconds, 60 frames
a second, in two shapes from one page: 1920x1080, and 1080x1920 (`?shape=tall`), laid out again.

- `film/take.js`: the words and the numbers. `film/lib.js`: the clock, on the beats of the music. `film/film.js`: the scenes. `film/film.css`: both layouts.
- `build.sh` builds the film (`SHAPE=tall` for the vertical one). `node render.mjs still 1.2 9.7` draws single frames.
- The pictures (`out/assets`) and the music are not in this repository: they are made by the research folder `sandbox/2026-12-22_robot-film`, whose README says what
  each one is, how each number was measured, and every licence. Music: "Techno Fest Vibes" by Alejandro Magaña (Mixkit free licence), as `music/techno-fest-vibes.mp3`.
