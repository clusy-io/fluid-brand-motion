# Pictures

Half of the style is the footage. The design is quiet so that this can be loud.

## Where they come from

Run the demo in a Fluid sandbox and save what it did: positions at every step, game records, log lines with their times. Then draw the film's shots from that record with a good renderer, on the same
machine. So one run gives as many cameras as you like, and each shot is still what really happened. Record the desktop itself too, once, at its true speed.

What works well: a game engine or a WebGL viewer for thousands of moving things, Blender for one beautiful place, the desktop's own recorder for the desktop.

## Composition

- **Full screen from the first frame.** Not a picture in a box on a background.
- **The upper 40% belongs to the words.** Sky, fog, distance, a dark crowd. Put the horizon there and the subject under it. Look at the shot with the shade on it before you render it.
- **Low camera, long lens.** Knee high, looking slightly up, so that the subject is large and what is behind it is stacked up close. Things come towards the camera.
- **One subject, sharp, whole.** Its nose is not cut off by the frame. In the first frame it is at rest in the composition, even at speed.
- **Then the opposite**: the whole field from above, to the horizon. Alternate very close and very wide.
- **A crowd is a crowd.** If 4,096 robots train at once, show 4,096. A number on screen and the picture under it agree.

## Light and colour

- Late or early sun, long shadows, haze that swallows the distance. It gives depth, and a calm place for the words.
- **One warm subject on a cool or natural ground**: orange cars on grey and green, white robots on violet earth, white and ink pieces on lilac boards. One accent, as in the design.
- Bring our colours into the scene where they would really be: kerbs in indigo and white, boards along the track with the logo's file on them, a violet sky. Never as a filter over everything.
- Bright and clear. A feed is full of dark videos. For a short shot, lift contrast and saturation by about a fifth.
- Looks to avoid: black void with neon, default grey 3D ground, toy-like models, plastic shine, bloom on everything.

## The desktop

- 1920x1080, our own plain wallpaper or none visible. No personal names, tabs, tokens or paths in the picture.
- Three windows are enough: a terminal at large type with the command and two or three lines that count, the live picture, the GPU's meter.
- Type in the terminal at 24 px or more. It has to be readable when the desktop is 1376 px wide.
- Something moves in it from the first frame that is shown.
- Take the clean live picture as its own shot, from the same recording and starting at the same moment. When the camera goes into the window, that shot takes over and nothing gets soft. If the two are even a tenth of a second apart, the window jumps just as the camera starts.

## Files

```
out/assets/wide/hook/0001.jpg ...       1920x1080, JPEG quality 2 to 3, numbered from 0001, one for each film picture
out/assets/tall/hook/0001.jpg ...       1080x1920, drawn again with its own camera
```

Name them in `SHOTS` in `film/words.js`. A few hundred pictures a shot is normal, about 1 GB a film, so they stay out of the repository. Keep the run's record, the scripts that drew the shots and a note on each
licence: in a week somebody will want a different angle.

## Stand-ins

The starter draws a field of cells and a marked desktop, so that words, beats and layout can be judged on the first day. Replace every one of them. A finished film has no drawing that pretends to be footage.
