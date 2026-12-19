# Fluid desktops: fork and swarm

[All assets](../../) · [Brand guide](../../brand/) · [The Sandbox film's style guide](../fluid-sandbox/)

**Draft** &nbsp; 18 December 2026 &nbsp; / &nbsp; 30.0 s &nbsp; / &nbsp; 1920 × 1080 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; no voice, music only

A 30 second launch film for GPU desktops, in the Sandbox film's world: the same indigo floor, the same machine and monitor, the same type and end card. It uses that film's [3D kit](../fluid-sandbox/edit/overlay/kit3d.js) and [scene helpers](../fluid-sandbox/edit/overlay/figs/common.js) directly, so a change to either shows in both.

## The story, on the beat

The track is 130 BPM. Every cut is on a beat; the table is [`CUTS` in lib.js](film/lib.js).

| Beats | Seconds | Scene | What the viewer sees |
|:---|:---|:---|:---|
| 0–8 | 0.0–3.7 | Hook | "One prompt." The prompt is typed. "One GPU desktop." |
| 8–20 | 3.7–9.2 | 01 Build | The machine and its monitor assemble. On the screen an agent's pointer places a city in Blender, building by building. |
| 20–28 | 9.2–12.9 | 02 Render | One sandbox renders frame 1 of 240, bucket by bucket. The music holds its breath. |
| 28–40 | 12.9–18.5 | 03 Fork | A flash: the snapshot. The desktop becomes four, then sixteen, each frozen on the same picture. |
| 40–52 | 18.5–24.0 | 04 Swarm | Every copy renders its own frames. Finished frames fly to a strip of 240. One sandbox's clock against sixteen. |
| 52–58 | 24.0–26.8 | 05 Film | The finished flyover plays. The time it took. |
| 58–65 | 26.8–30.0 | End | The lockup, one line, one address. |

## The numbers are placeholders until measured

Everything the film claims is in one object, [`STORY` in lib.js](film/lib.js): 240 frames, 2.5 seconds a frame on one T4, 16 copies, 3.5 seconds for the fork. The labels (10 minutes, 41 s, 15×) are computed from those four. **Nobody has run this render yet.** Before the film is published: run the real scene once on one sandbox and once forked, put the measured numbers in `STORY`, and render again. Also check that a workspace may run 16 sandboxes at once (the docs' limit was 10 on 18 December 2026) and that a desktop can be forked with the render under way; if not, change the story to what is true.

## Change it

| Change | File |
|:---|:---|
| The prompt, the numbers, the end card's line and address, where the cuts fall | [lib.js](film/lib.js) |
| The scenes: cameras, what each screen shows, the words, the strip | [film.js](film/film.js) |
| The picture the agent makes (the city, the sunrise, the flyover) | [art.js](film/art.js) |
| Type sizes and positions | [film.css](film/film.css) |
| The music | [music.py](music.py): made in code, so nothing is licensed. Replace `out/music.wav` with a licensed track at 130 BPM and the cuts still land. |

## Preview and render

```sh
(cd ../fluid-sandbox/edit && npm ci)      # once: three and the browser driver
node render.mjs serve                      # the live preview, with Play and a scrubber
node render.mjs still 5 14.3 22            # stills at those seconds -> out/stills/
./build.sh                                 # music, 720 frames, out/fluid-desktops-swarm-1080p.mp4
./build.sh 2                               # the same at 3840 x 2160
```
