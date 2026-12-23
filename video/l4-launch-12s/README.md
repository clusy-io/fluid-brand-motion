# The L4 launch film in twelve seconds

The short cut of [`../l4-launch`](../l4-launch): twelve seconds, 60 pictures a second, 1920x1080 and 1080x1920.
The first two seconds are the twenty second film's, picture for picture.

| Seconds | What is there |
|:---|:---|
| 0 to 2 | The opening: "NVIDIA L4", "Now on Fluid.", and the car goes past |
| 2 to 4.5 | One word a beat, two shots each: Train, Simulate, Infer, Render, Play. "Play." lands on the drop |
| 4.5 to 8 | Pictures alone: one shot of half a second, seven of a quarter, eight of an eighth, the last four closing in on one robot |
| 8 to 9 | "The best GPU sandboxes for your agents." |
| 9 to 12 | The end card with both machines and both prices, still from 9.24 |

- `film/cuts.js` is the cut list. `film/film.js` moves the camera: it comes in fast, rests in the middle of a shot and leaves fast, so two cuts of one
  way read as one movement. It draws the blur of that movement itself, as the mean of up to 16 moments of an open shutter.
- Words land from a larger size in 0.16 s, never wider than the picture, and then stand still.
- `mix.py` cuts the sound from the same two tracks as the long film (`../l4-launch/music/CREDIT.md`).
- `check.py` counts flashes. It measures this cut at 23% (wide) and 19% (upright) of the picture with more than three flashes in one second. A quarter is
  the limit, and the order of the shots from 5 to 8 seconds was chosen for it, so check again after any change there.

```sh
sh build.sh wide      # out/fluid-l4-launch-12s-v1-1080p60.mp4
sh build.sh tall      # out/fluid-l4-launch-12s-v1-vertical-1080x1920p60.mp4
MUSIC=sparta sh build.sh wide
ONLYJOIN=1 sh build.sh wide      # join the pictures already drawn, without drawing them again
```

The shots are read from `../l4-launch/out/assets`, which is not in this repository. Three of them (`quake_b2`, `quake_c2`, `yosemite2`) are pictures
taken out of the finished twenty second film, 15 each, from its pictures 570, 720 and 615 on. They are already graded.

What the film may say is what the long one may say: "NVIDIA L4" stands on a car whose driver was trained on an L4, "Infer." on the chess and parts models
that ran on an L4. Every other picture came from a T4 and does not carry the L4's name.
