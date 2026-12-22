# The L4 launch film

Twenty seconds, 60 pictures a second, in two shapes: 1920x1080 and 1080x1920. Very fast cuts from our films, almost no words, and an end card with the
T4 and the L4.

- `film/`: the page that is the film (`window.renderAt(seconds)`, `?shape=tall` for the upright one). `film/cuts.js` is the cut list.
- `mix.py`: the sound, cut from one track on its own beats (120 a minute), with three sounds. `music/CREDIT.md` names them and their licences.
- `render.mjs`, `build.sh`: draw every picture and join them with the sound. `check.py` counts light and dark changes: no more than three flashes a second.
- The shots (`out/assets`, not in this repository) are drawn by the scripts of the research folder `sandbox/2026-12-22_l4-launch-film/scripts/inside`,
  with each film's own viewer, recordings and policies. Only the cameras are new. The recorded Quake II RTX match and the nine desktops exist only wide.

```sh
sh build.sh wide      # out/fluid-l4-launch-v1-1080p60.mp4
sh build.sh tall      # out/fluid-l4-launch-v1-vertical-1080x1920p60.mp4
MUSIC=sparta sh build.sh wide
```

What the film may say: the words "NVIDIA L4" stand on a car whose driver was trained on an L4, "Infer." on the chess and parts models that ran on an L4.
Every other picture came from a T4 and does not carry the L4's name.
