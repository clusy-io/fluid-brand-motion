---
name: fluid-film-style
description: Fluid's house style for product films, distilled from the finished films and the notes on them, with a working starter film that has the main design elements in it. Use it for any video, film, trailer, teaser, launch clip, demo video, reel, short or animated social post for Fluid or Fluid Sandboxes; when someone wants a cut made "in our style" or "like the racing film"; for a vertical version of a film; for a hook, an end card, a price or speed graph, a title card or a transition in a video; and when reviewing a draft film. Use it even when the request does not mention style, because a Fluid film made without it always comes back with the same notes.
---

# Fluid film style

A Fluid film is a real, full-screen, moving picture with very large words on top of it. The words are light Geist, white, centred, in sentence
case. The last line stands in a plain white box in indigo. Between scenes a stepped wipe in lighter indigo climbs across the frame, like the cells
of the logo. If it compares something, there is one white scene, a graph. It ends on the name in block cells and one very large price.

Everything holds still except the picture. That contrast, a wild picture under calm words, is the style.

![The hook, one becomes nine, the graph and the end card](assets/frames/overview.jpg)

## What the film is about

**The film sells the GPU sandbox. The demo is only the picture.** Racing cars, robots, chess, a rendered valley: these are why somebody stops
scrolling. What they must remember is that a full GPU desktop costs a dollar an hour and that they can have one now.

Test each draft like this: cover the picture and read only the words. If a line is about the model, the method, a score or a loss, it goes. A film
that explains how the training works is a good film about the wrong product.

- One film says one thing: a price, a speed, a pause, a fork. Not two. The price on the end card does not count: every film has it.
- Keep talk about AI low. Show the result and name the machine. Do not show a prompt being typed or say what an agent did, unless the person
  asking for the film wants that.
- Every number and every picture comes from a real run. See [Truth](#truth).

## The style at a glance

| | |
|:---|:---|
| Shape | 1920x1080, and 1080x1920 laid out again. 60 pictures a second. 30 to 38 s for a film, 20 s for a trailer, 15 to 28 s if somebody asks for a short one |
| Ground | Indigo `#301C8C` with a fine lilac grid. White only for the graph. Black never |
| Words | Geist 400 to 500, tracking -0.055em, 134 to 256 px in a 1080 frame, centred, white, sentence case |
| Second line | The same type in indigo `#301C8C` in a white box, no radius, a tenth smaller |
| Labels | Square white tags, Geist 550. They fade in and never move |
| Name | The FLUID lockup, then SANDBOXES drawn in the same block cells. At the end, and at the start if the film opens on the name |
| Transition | The stepped wipe, `#4533AE`, 0.76 s, on the beat. Hard cuts inside a scene |
| Graph | Two vertical bars from zero, to scale, growing at one speed. Grey `#8C8C8C` against indigo. The multiple very large beside them |
| Sound | One real, upbeat, licence-free track. No voice. Every cut on a beat. The film works with the sound off |
| End card | Name, `$1` at 330 to 360 px, `/ GPU hour for NVIDIA T4`, `fluid.sh`. About 4 s, the last 2 or more complete and still |

Exact sizes for both shapes, with the CSS: [references/design-elements.md](references/design-elements.md).

## What comes back in the notes, every time

These are real notes from real rounds, turned into rules. The reason matters more than the rule: with the reason you can judge a case that is not
in the list.

| Do | Not | Because |
|:---|:---|:---|
| Hold every word, tag and screen perfectly still once it has landed | Drift, shake, pulse, wobble, a slow zoom on text, a flash on the beat | "Stuff still shakes" was the note in round after round. It makes the film tiring to watch and cheap |
| Sentence case | ALL CAPS | Capitals were tried once and thrown out at once |
| One text colour in a frame: white on indigo, indigo on white | A second colour for a key word | The white box already does that job, and it is bolder |
| Fill the frame: the longest line takes 60 to 90% of the width | Small captions, corner text, a line in the lower third | It is watched on a phone, in a feed, for one second |
| Centre everything | Words that lean left | It reads as an ad, not as a slide |
| Put the hook in the first frame, whole | A fade from black, a logo first, words that build up | The first frame is the thumbnail and the only one most people see |
| Bold, plain claims a buyer cares about: "A full GPU desktop for $1 an hour." | Clever lines that need the film to be understood | A line has to sell before the picture has explained anything |
| One bar that counts, with the time at one end and the count at the other | Numbers that pop up over the picture, several counters | The eye goes to one thing |
| Let the key fact stand: 2 s or more after it has landed | Cutting away as soon as the bar stops | People need to read it, look at the bars, and read it again |
| Real recordings and real 3D scenes | Drawn laptops, cartoon sandboxes, icons of computers, stock footage | Fake pictures make a real product look fake |
| Square corners everywhere | Pills, rounded cards, glass, glows, gradients on type | fluid.sh has square buttons, and the logo is made of cells |
| Say a thing once | A caption that repeats the headline | It doubles the words and halves both |
| Leave air at the top: the first line starts 40 px down, or lower (upright at 269 px) | Words pressed against the edge | It looks like a mistake |

## The shape of a film

Thirty to thirty-eight seconds, six scenes. Times are a guide. The beat decides.

| Seconds | Scene | What it has to do |
|:---|:---|:---|
| 0 to 4 | **Hook** | The best moving picture, full screen. Two large lines, whole in the first frame. A second pair replaces them after 2 s |
| 4 to 9 | **The real desktop** | The recording lands on the indigo sheet under one line, holds still, and the camera goes into its live window until that fills the frame |
| 9 to 18 | **The spectacle** | The picture people will remember: thousands of something, from above, to the horizon. Then the machine in four words, one hard cut each: `NVIDIA T4` / `8 vCPUs` / `16 GB memory` / `Full Linux` |
| 18 to 24 | **The one fact** | The graph, the fork, the pause or the bill, on its own, large, still for 2 s |
| 24 to 30 | Room | A payoff in the picture with no words: the race is won, the flag, the king falls. Not every film has one |
| last 6 | **End card** | The name, one line or a changing word, the price, `fluid.sh` |

Asked for less than 30 s? Cut in this order: the scene without words, the second pair of the hook, two of the four spec words, the desktop's second line. Keep the hook, the
real desktop, the one fact and the end card.

A trailer is another animal: 20 s, cuts of 0.5 s and then 0.25 s, one huge word at a time, a breath, the end card. Both, with scripts from finished
films and how to write a hook: [references/scenes.md](references/scenes.md).

## How to make one

1. **Say the one thing.** One sentence: "A full GPU desktop costs $1 an hour." If the film needs "and", it is two films. If the request names no demo, offer two or three
   and let the person choose: something that moves, with many of it, that a stranger understands without a word.
2. **Write the script as a table**: second, words, picture. Read only the words column aloud. Cut until it sells with the picture covered.
   Put `?` behind every number that has not been measured yet. None may be left at the render.
3. **Get real pictures.** Run the demo in a Fluid sandbox, record the desktop, and draw the 3D scene from what really happened.
   How to frame, light and colour them: [references/pictures.md](references/pictures.md).
4. **Choose the music before you cut.** `beats.py` gives the tempo, the first beat, the drops and the last hit, so that you can cut without hearing it.
   [references/motion-and-sound.md](references/motion-and-sound.md).
5. **Copy the starter** and change `film/words.js` first. It is a complete 32 s film with the main elements in place and stand-in pictures:
   ```sh
   cp -R skills/fluid-film-style/assets/starter video/my-film && cd video/my-film && npm install
   node render.mjs serve                 # live preview; ?shape=tall for upright, &guides=1 for the safe area
   ```
6. **Show stills before a render**: the first frame, the densest frame, the graph and the end card, in both shapes. Most notes come here, and
   they cost seconds instead of an hour.
7. **Render on a machine with a GPU**, a Fluid desktop for example. A film is about 2,000 pictures, and doing that on the laptop somebody works on
   makes both slow. `MUSIC=music/track.mp3 FROM=19.89 ./build.sh my-film`, then the same with `SHAPE=tall`. The starter takes about three minutes for each
   shape on a T4 desktop with `WORKERS=6`. Scenes that are drawn in 3D as they go take longer.
8. **Check it**: `uv run --with numpy python check.py out/my-film-wide.mp4 out/sheet.jpg` counts flashes, says how long the end card stands and how loud
   it is, and makes a contact sheet. Then look at the sheet, and go through [the checklist](#before-it-goes-out).
9. **Hand it over** with its path, length and size, and a table that says what each number on screen is and how it was measured. Whoever asked for the
   film listens to it and posts it. Do not post it yourself.

Rounds are normal. Take each note as an edit to the last cut, not as a reason to start again, and do not polish between rounds.

## The starter

`assets/starter/` draws every frame as a pure function of time, `window.renderAt(seconds)`: no CSS animation, no timers. That is what makes the film
steady, lets you jump to any second in the preview, and lets six browsers render it at once.

| File | What is in it |
|:---|:---|
| `film/words.js` | **Change this first**: the beat, when each thing begins, the words, the numbers, which pictures |
| `film/film.js` | The six scenes. Keep what your film needs and cut the rest |
| `film/kit.js` | The elements (not in it: trailer words, the card for two machines, a cost that runs with time; their values are in the design guide): `block` (large type), `tags`, `nameLine`, `shot`, `shade`, `frameAround`, `counter`, `graph`, `price`, `wipeAt`, and the moves `rise`, `leave`, `say`, `fade` |
| `film/film.css` | Colours and type |
| `film/placeholder.js` | Stand-in pictures. They never go into a finished film |
| `render.mjs`, `build.sh` | Preview, stills, all frames, the MP4 |
| `beats.py`, `check.py` | The music's beats; flashes, loudness, contact sheet |

`"A full|GPU desktop"` breaks at the bar in the upright film only. `block()` makes a line as large as the frame allows, so shorter words are larger
words.

## Upright films

Every film is made in both shapes. The upright one is the same film, cut and sound, **laid out again, never cropped and never with bars or a blurred
copy behind it**. Words stand between 14% and 65% of the height and 6% from the sides, because the apps cover the rest.
[references/vertical.md](references/vertical.md).

## Truth

The films are loud. That works because everything in them is real, and somebody will check.

- Numbers come from your own run, and you can say how each was measured. If one is calculated, the frame says so in the small line.
- Film the real desktop at its true speed, or say that it is a time-lapse. What the 3D picture shows is what the run did, not an animation of it.
- A picture carries a machine's name only if the work in it ran on that machine.
- Bars start at zero and are drawn to scale. Compare like with like: the same work, or the same machine. The small line says what was compared, against
  what and on which date.
- Superlatives ("the best", "the fastest") are for whoever owns the brand to choose. Use the ones you are given. Do not add your own, and do not claim
  "cheapest": a price says it better.
- Prices, specifications and limits change. Read them on fluid.sh on the day you render. The figures in this skill are examples.
- Write down the licence of every model, scene, font and track before the first render.
- No real person's face or voice without their yes. No customer's name or work without theirs.

## Before it goes out

- [ ] Mute it. Does it still sell?
- [ ] Look at the first frame at the size of a phone. Can you read it, and do you want what it says?
- [ ] Cover the picture and read the words. Is every line about the sandbox?
- [ ] Step through it. Does anything drift, jitter or flicker that is not the picture itself?
- [ ] Is every line whole for at least a second, and the key fact for two?
- [ ] Is there one text colour in each frame, no capitals, no rounded corner?
- [ ] Do the cuts sit on beats, and does the last hit land on the end card?
- [ ] Do the bars start at zero, at the right heights?
- [ ] Upright: do all words stand inside the guides?
- [ ] `check.py`: under the flash limit, about -14 LUFS, the end card still for 2 s or more
- [ ] Is every number in the table of what was measured, and every price as on fluid.sh today?

## Which guide holds

- Logo, colours, type and tokens: the repository's `brand/`. It wins over everything here. The one exception is SANDBOXES drawn in the logo's cells.
- A film with a person speaking to the camera: `video/fluid-sandbox/`. It is the presenter film's guide, with side titles and captions.
- A product film without a presenter: this skill.
