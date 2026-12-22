# Motion and sound

## The rule under all the others

The camera and the picture may do anything. The design does three things: it **rises**, it **fades**, or it **stands still**. If you cannot say which of the three an element is doing
at a given second, it is doing too much.

| Move | What | How long | Curve |
|:---|:---|:---|:---|
| Rise | A line, or the name, comes up out of its own lower edge. Its box clips it, so it seems to come out of nothing | 0.4 s; 0.28 s for a spec word; 0.2 s for the changing word | out, fifth power |
| Leave | It goes on up and out as the next line rises into its place | 0.2 s | in and out, cubic |
| Fade | Tags, the small line, the price | 0.3 s | linear |
| Land | A screen comes from below, three quarters of a frame | 0.55 s | out, fifth power |
| Go in | The camera into a window, one becomes nine | 0.6 to 1.2 s | in and out, cubic |
| Grow | The graph's bars | 1.7 to 3 s | smoothstep, both at one speed |
| Wipe | See below | 0.76 s | |

```js
out5 = p => 1 - (1 - p) ** 5;   io = p => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;   smooth = p => p * p * (3 - 2 * p)
```

Not used: bounce, elastic, spin, blur, scale-in on type (trailers excepted), letters one by one, typewriter effects, parallax on the design, particles, light leaks,
glitch.

Two lines of a pair come 0.04 to 0.08 s apart, or on two beats if the second one is the surprise ("32,768 cars." and then "One GPU.").

## The stepped wipe

It is the logo's staircase, at the size of the frame. Twelve columns of 160 px (upright eight of 135) in `#4533AE` step up over the old scene and step away off the new one.

- It starts 0.34 s before the cut. Each column covers in 0.17 s (out, cubic), 0.014 s after its neighbour. The frame is full exactly on the beat.
- From 0.02 s after the cut each column leaves upwards in 0.22 s (in and out).
- Every other wipe runs from right to left.
- Three to five in a film, between scenes on different grounds: picture to sheet, sheet to white, white to the end card. Between two full-screen pictures, a hard cut.

![The wipe on its way over a sheet](../assets/frames/wipe.jpg)

## Steady pictures

"It shakes" is mostly said of recordings, not of the design. What helped:

- Record a desktop once it has settled. Start on the frame where the work is already visible, never on an empty wallpaper.
- In a time-lapse, hold each finished picture. Playing a render at 30 times its speed shows every frame's noise settle, and that is flicker.
- Give a joined clip an even step: three film pictures to each of its own, not two and three in turn.
- One slow camera move in a shot. It starts and stops on beats.
- Render 3D with motion blur and enough samples that shadows and leaves do not crawl.
- Never move a screen while something moves inside it, unless the move goes into it.

## Cutting to the beat

Choose the track first, then put every time in the film on a beat: `at(beat) = first + beat * 60 / bpm`. The beats only say **when** a thing begins. Nothing pulses with them.

- Scenes change on the first beat of a bar.
- Look for a place where the drums stop for a bar, and put the still moment there: the cars on the grid, the pause, the fork. The spectacle comes back in with the drums.
- The track's last hit lands on the price or on `fluid.sh`, and rings out under the still card. Cut the track so that the film ends on its own ending. Do not fade it out.
- `beats.py` gives the tempo, the first beat, how far the beats drift, each bar's loudness and the last hit. If the drift is over 0.05 s, check the later cuts by the wave form.

## The music

Real music by people, upbeat, with a pulse: big band drums, funk, breakbeat, electronica, epic drums for a trailer. It should feel like someone is about to win something. No
generated music, no corporate ukulele, no ambient pads.

Licence: free for commercial use and online ads, with no credit needed. [Mixkit](https://mixkit.co/free-stock-music/)'s free licence allows that for online videos, but not for television, radio or games. Read the
licence's own text on the day, and write the track, the artist, the link, the licence and the part that is used into `music/CREDIT.md`. A different track for each film: those below have each carried one already.

| Track | Artist | Beats a minute | It suits |
|:---|:---|---:|:---|
| Swing is the Answer | Diego Nava | 180 | Speed, a build with stop-time in the middle |
| Techno Fights | Alejandro Magaña | 123 | A race, a chase |
| Techno Fest Vibes | Alejandro Magaña | 124 | Robots, a crowd that moves together |
| Dirty Thinkin' | Michael Ramir C. | 120 | Play, mischief |
| Cat Walk | Arulo | 130 | Something being built, step by step |
| The Snail | Eugenio Mininni | 129, a waltz | A long flight over something large |
| Ode to Synths | Alejandro Magaña | 121 | A pause and a restart |
| Epical Drums 02 | Grigoriy Nuzhny | 120 | A trailer |

Whoever asked for the film listens before it is posted. Numbers find the beat, not the feeling.

## Levels

- The whole film at -14 LUFS, peaks under -1.5 dB, 48 kHz, AAC at 320 kbit/s. `build.sh` does this.
- No voice. If somebody wants one, write it beside the script, but cut the film so that it works without.
- Sound effects only in a trailer, three at most: a hit at 0, one at the drop, one on the end card.
- Silence is an effect too. A full stop of the music for a pause of the sandbox was the strongest second in any of the films.

## Flashes

No more than three full-frame changes between light and dark in any second. Fast cuts between bright and dark shots break this easily, and so do white cards between dark pictures. `check.py` counts them. It is
a safety rule (WCAG 2.3.1), not a matter of taste.
