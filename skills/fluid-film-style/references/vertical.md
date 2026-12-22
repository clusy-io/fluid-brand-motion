# Upright films

For Reels, Shorts and TikTok: 1080x1920. The same words, cuts, music and length as the wide film, laid out again.

## Where things may stand

```
   0 ┌──────────────┐
     │   picture    │   the app's bar
 269 ├──────────────┤   14%
     │              │
     │    WORDS     │   65 px (6%) free at each side
     │              │
1248 ├──────────────┤   65%
     │   picture    │   captions, buttons, the account's name
     │              │   nothing that must be read or understood
1920 └──────────────┘
```

`?shape=tall&guides=1` in the preview draws this box.

Pictures may go on below 65%, such as the last rows of a 3 by 3. A word, a figure or a label may not: put a tile's label at its top, and take it off the
bottom row.

![The hook, the desktop, one becomes nine, the graph and the end card in an upright film](../assets/frames/upright.jpg)

## Element by element

| | What changes |
|:---|:---|
| Words | The same words in more lines: three or four short ones. If a line does not fit, break it. Do not reword it |
| White box | Two lines may share one box. Still one box in a frame |
| Pictures | A new camera: the subject in the middle third, larger, with sky above it for the words. Draw the shot again |
| Recordings | A recording exists only wide. Show the desktop once, whole, across the full width, with the words above it. Then go into the part that matters |
| A grid | 3 by 3 becomes squares that show only the live windows. Two things side by side become one above the other |
| Counter | Above the grid, not under it |
| Graph | The bars stand side by side as before. The multiple moves into the room above the shorter bar |
| Name | Two lines, FLUID over SANDBOXES |
| End card | Name, price, address, all inside the same band. Two machines stand one above the other |
| Wipe | Eight columns |
| Sound | The same file |

## Not

- The wide film in the middle with bars or a blurred copy above and below.
- A crop through the middle of a wide 3D shot. A 607 px strip of a 1080p recording is soft on a phone, and the subject is usually half outside. If a shot can only be cropped, use it for less than a second.
- New lines, new claims, other music, another length.

## Working order

Make the wide film first, but write the line breaks (`|`) into `words.js` from the start and place each camera twice. Then the upright film is one more render, not one more project. Show stills of the first frame, the
densest frame, the graph and the end card before it.
