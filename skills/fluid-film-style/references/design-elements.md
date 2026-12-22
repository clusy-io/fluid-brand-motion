# Design elements

Exact values for a 1920x1080 frame (**wide**) and a 1080x1920 frame (**upright**). They are in `assets/starter/film/kit.js` and `film.css`, but for the
trailer words, the card for two machines and a cost that runs with time.

1. [Colour](#colour) 2. [Large type](#large-type) 3. [The white box](#the-white-box) 4. [Square tags](#square-tags) 5. [The name](#the-name)
6. [The sheet](#the-sheet) 7. [Words over a picture](#words-over-a-picture) 8. [A screen on the sheet](#a-screen-on-the-sheet) 9. [Spec words](#spec-words)
10. [One becomes nine](#one-becomes-nine) 11. [The counter](#the-counter) 12. [The graph](#the-graph) 13. [The changing word](#the-changing-word)
14. [End cards](#end-cards) 15. [Trailer words](#trailer-words)

![The hook, one becomes nine, the graph and the end card](../assets/frames/overview.jpg)

## Colour

| Name | Hex | Where |
|:---|:---|:---|
| Indigo | `#301C8C` | The sheet. All type on white. Our bar in the graph |
| Wipe | `#4533AE` | The wipe's columns only: the sheet, one step lighter |
| Lilac | `#9D9CF1` | The grid's lines, at 8% and 20%. Never type |
| White | `#FFFFFF` | Type on indigo and on pictures, boxes, tags, the graph's ground |
| Shade | `rgb(24 14 78)` | The dark indigo that lies over the upper part of a picture |
| Shadow | `rgb(13 10 46 / 55%)` | Under a screen, once |
| Grey bar | `#8C8C8C` | The other one's bar |
| Grey ink | `#5C5C5C` | The other one's figure and name |
| Note ink | `#3F3F3F` | The small line on the graph |

Colour in the film comes from the pictures. The design brings indigo and white, nothing else: no red for slow, no green for fast.

## Large type

Geist, one size for a whole block of lines, as large as the block's longest line allows.

| | Wide | Upright |
|:---|:---|:---|
| Hook, plain line | 206 px, weight 500, -0.055em | 190 px |
| Hook, boxed line | 186 px, weight 500 | 170 px |
| Line over the desktop | 134 to 160 px, weight 450 to 500 | 150 to 180 px |
| Line over a picture | 172 px, weight 450 to 500 | 160 to 180 px |
| Spec word | 256 px, weight 500 | 200 px |
| Small connecting word ("for", "are now") | 120 px, weight 400 | 120 px |
| Longest line's width | at most 1700 px | at most 950 px |
| First line's top | 40 px or lower | 269 px |
| Letters that fit in a line | 18 at 206 px, 23 at 160 px, 28 at 134 px | 11 at 190 px, 13 at 160 px |

- Line height 1.14 for a plain line, 1.12 in the box, 0.1em between lines.
- Tracking -0.055em at these sizes. At 100 px and less, -0.04em. Loosen "Th" to -0.015em, or the two letters touch.
- Weight falls as words get longer. Three words can be 500. Eight words are better at 400 to 450. Never above 600.
- Four or five words in a line, at most two lines wide or four upright. If it does not fit at 110 px, the sentence is too long.
- End a sentence with its full stop. A single term ("16 GB memory", "training") has none.
- Geist Mono only for a real command or call, at 88 px: `fork()`.

## The white box

```css
.box > span { padding: 0 0.21em 0.045em; background: #fff; color: #301c8c; line-height: 1.12; }
```

The last line of a pair stands in it. It is the only emphasis there is, so it holds the words that sell: "for $1 an hour.", "One GPU.", "17× faster". One
box in a frame. No radius, no shadow, no border. It rises with its line, as one piece.

![A title with its last line in the white box](../assets/frames/title.jpg)

## Square tags

| | Wide | Upright |
|:---|:---|:---|
| Height, type | 60 px, 30 px | 80 px, 40 px |
| Padding, gap | 26 px, 20 px | 34 px, 20 px |

Geist 550, -0.025em, white with indigo type. On white, turned round: indigo with white type. For small facts under a screen ("A real Linux desktop", "One NVIDIA T4") and
for what is being looked at ("Minute 0", "Minute 60"). At most three in a row, at most two rows in a whole film. They fade in over 0.3 s, a beat apart, where
they will stay.

## The name

The lockup's file, then SANDBOXES drawn in the wordmark's own cells: 6 by 10.5 units, with a drop half a cell right and a third of a cell down at 32%.
`cellWord('SANDBOXES')` in `kit.js` draws it.

| | Wide | Upright |
|:---|:---|:---|
| Layout | One line, 122 px high, 52 px between the words | Two lines, 112 px high |
| Top | 212 px on the end card, 236 px on a title | 290 px |

It rises like any line, then stands. Never set FLUID or SANDBOXES in a font, and never draw any other word this way.

## The sheet

Indigo with a grid that is felt more than seen: lines every 48 px at 8% lilac, every 240 px at 20%, 1.5 px thick. It never moves. It carries the desktop, the
fork, title cards and the end card.

## Words over a picture

```js
linear-gradient(180deg, rgba(24,14,78,0.92) 0, rgba(24,14,78,0.74) 440px, rgba(24,14,78,0) 720px)   // wide; upright it ends at 1150px
```

Dark indigo over the upper part of the picture, gone before the subject begins. It makes white words readable on any footage and pulls every film
towards the brand. No text shadow, no blurred panel, no black. When a scene has no words, it fades out in 0.25 s and the picture stands alone.

Leave the words' place empty in the picture itself: sky, fog, distance. See [pictures.md](pictures.md).

![White words over a full-screen picture](../assets/frames/hook.jpg)

## A screen on the sheet

The recording of a desktop: a 3 px white line at 92% around it and one soft shadow, `0 44px 120px rgb(13 10 46 / 55%)`. No browser frame, no laptop, no tilt,
no reflection.

| | Wide | Upright |
|:---|:---|:---|
| Place | 272, 286, 1376 by 774 | 0, 780, 1080 by 607: the full width |

It lands from below in 0.55 s, holds still for about a second and a half so that people see it is a real desktop, then the camera goes into its live window in one
move of 0.9 to 1.2 s until the window's picture fills the frame. As the camera leaves, the rest of the desktop goes to the sheet in 0.25 s. Its white title bars
would pass behind the words otherwise.

![A whole desktop on the sheet](../assets/frames/desktop.jpg)

## Spec words

`NVIDIA T4`, `8 vCPUs`, `16 GB memory`, `Full Linux`: one at a time, 256 px, each for two beats, each on a new shot, hard cut on the beat. The word rises in 0.28 s. It is
the fastest part of the film, and the plainest: the reader gets the machine in four seconds without a list.

## One becomes nine

For a fork. The source lands large, alone. On a beat it shrinks to the middle of a 3 by 3 while eight copies come out from behind it, 0.7 s, all on one curve. Then every
tile shows its own work, really different from the others.

Wide: tiles of 396 by 223 with 16 px between. Upright: squares of 307 px with 14 px between, each showing only its desktop's live window.
Tiles hold their last finished picture. They do not flicker through a render's noise.

## The counter

One bar for everything that counts: the time at its left end, the count at its right (`3:14`, `116 / 144 frames`). 16 px high, white on 20% white, figures in tabular
numbers, 56 px. Wide it stands under the nine, 1328 px long. Upright it stands above them. Nothing else in the frame counts.

![Nine desktops and one bar that counts](../assets/frames/nine.jpg)

## The graph

White ground. Two vertical bars from one floor. They start together and grow at one speed, so that a second (or a dollar) is the same height in both. The shorter one stops at
its value and waits. That is the whole argument, and it needs no axis, no legend and no grid.

| | Wide | Upright |
|:---|:---|:---|
| Taller bar | 620 px high, 400 px wide | 520 px high, 430 px wide |
| Figure above each bar | up to 200 px, weight 500, both the same size | up to 112 px |
| Name under each bar | 60 px, weight 450 | 54 px |
| The multiple | at the right: `17×` 300 px over `faster` 172 px | in the room above the shorter bar |
| What it compares | a dark tag, top right | a dark tag, top left |
| Small line | 38 px, bottom right | 38 px, under the names, above 1248 px |

- The other one is grey and stands left: `Your laptop`, `Your computer`, or a provider's name. Ours is indigo and stands right: `Fluid Sandboxes`.
- The figures count with the bars. Their size comes from the widest thing either says on the way, not from the last one, so that none leaves its bar or the margin. Drop the seconds from ten minutes on: `31 min`.
- Growth takes 1.7 s or more. Faster than that, nobody sees that the bars started together.
- The multiple comes a beat after the bars stop, then the frame holds for 2 s.
- One comparison in a film: time or price, never both. A price has two decimals (`$1.00`), a time reads as people say it (`3 min 59 s`, `1 h 09 min`).
- A cost that runs with time can be two lines from zero instead of two bars, with the same colours and rules.

![Two bars from zero and one very large multiple](../assets/frames/graph.jpg)

## The changing word

On the end card, before the price: the name, a light "for", and one word in a white box that changes on each beat: training, inference, fine-tuning, rendering, robotics,
simulations. Up to 230 px, one size for all of them (the longest decides), each rising in 0.2 s. Six words, then the price.

## End cards

**One machine.** The name. Then `$1` at 330 px (upright 360), weight 500, -0.06em, and under it `/ GPU hour for NVIDIA T4` at 80 px, weight 400 (upright 76). The dollar sign is taller than the figure: leave 60 px or more between it and the name. A beat or two later `fluid.sh` at
96 px (upright 110). Everything fades or rises once and then stands, complete, for 2 s or more. No button, no QR code, no "learn more", no list of features.

![The name, the price and the address](../assets/frames/end-card.jpg)

**Two machines.** The name on top at 84 px. Two columns of the same weight with a 2 px line between them in `#8D86F0`: the GPU's name 96 px, the price 222 px at weight 600 with `/ hour` at 68 px, then GPU
memory, vCPUs and memory at 64 px. A new one may wear a small white tag, `New`. Upright the two stand one above the other.

## Trailer words

`Train.` `Infer.` `Simulate.` `Render.` `Play.` One word over one shot. Weight 600, up to 430 px (upright 380), optically centred on the upper third. It lands from 1.14 to 1.0 in 0.3 s and keeps growing 3% a
second with the camera. This is the only place where type moves after it has landed, because a shot lasts half a second. A flat tint, `#1D0E6E` at 32%, lies over the shot.
