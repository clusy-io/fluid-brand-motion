# Fluid Sandbox editing project

[Visual guide](../) · [Scene index](../reference/) · [Download media](https://github.com/clusy-io/fluid-brand-motion/releases/tag/sandbox-2026-12-16)

The launch film combines a graded camera cut with editable HTML, CSS and Three.js graphics. Choose a starting point based on what you need to change.

## In Premiere, Resolve or Final Cut

1. Create a **1920 × 1080, 24 fps, Rec. 709** sequence with 48 kHz audio.
2. Download [edit-media.zip](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/edit-media.zip). Place `fluid-sandbox_cut.mov` at frame zero. It includes dialogue. To hear the complete launch mix, mute the MOV and align `audio_mix.wav` at zero. The mix runs four seconds beyond the camera for the card.
3. Import the [motion pack](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/motion-clips.zip). The six feature clips and two end cards are silent, with no subtitles. The original in-picture labels remain. Use the [scene index](../reference/) for placement. Put new copy over `end-logo-only.mp4`.
4. Add new text using the [type and motion settings](../#picture-and-type). Use the [launch SRT](../reference/fluid-sandbox.srt) only with the matching edit. For a different voiceover, retime the text.

## Preview the editable graphics

With Node 20 or later and npm, start here from the repository root. No original footage or Python setup is needed for this preview.

```sh
cd video/fluid-sandbox/edit
npm ci
npm test
npm run preview
```

Open [the preview](http://127.0.0.1:4173/overlay/index.html) in a WebGL 2 browser. Pick a scene, use the caption checkbox, or press Space to play and pause. [Jump to the fork](http://127.0.0.1:4173/overlay/index.html?scene=fig-fork) or [try the timer study](http://127.0.0.1:4173/overlay/index.html?scene=fig-uptime&swap=fig-uptime:uptimeTimer). Stop the server with Ctrl+C.

[The small proxy](out/preview.mp4) contains the graded background and the mix. [The review film](../reference/fluid-sandbox-720p.mp4) already has titles and captions. Mixing up those two files will double the text.

## Change a scene

| Change | File |
|:---|:---|
| Title text, speaker, timing, last line or URL | [Storyboard](overlay/scenes.js) |
| Fonts, positions, sizes, shadows, labels | [Styles](overlay/overlay.css) |
| Entrance easing, typed command, end-card cells | [Animation engine](overlay/engine.js) and [text helpers](overlay/lib.js) |
| Camera, machine, GPU, arm and the grid | [3D objects](overlay/kit3d.js) and [scene helpers](overlay/figs/common.js) |
| A single animation | [Figures](overlay/figs/). The finished uptime scene is [uptimeNight.js](overlay/figs/uptimeNight.js). |
| Cuts, audio, pacing, framing, grade | [Edit decisions](edl.json), [build stages](build.py) and [camera look](look.py) |
| Word timings in the assembled cut | [Generated timeline](overlay/timeline.js). The [four transcripts](transcripts/) are in source-take time. |

For a quick adaptation, duplicate this project folder or work on a branch. Change the last `title` and `url` in the storyboard. Review the card and adjust its type if the headline runs into the moving field. For a new script, update phrase cues in both the storyboard and the affected figures. The `at()` helper finds the words in the transcript before display corrections. A missing phrase stops the render.

The [logo snapshots](overlay/brand/) and [font snapshots](overlay/fonts/) keep the original look reproducible. Use the [shared kit](../../../brand/) for new projects.

## Render a clip or new overlay

Use Python 3, FFmpeg and ffprobe with an H.264 encoder, plus the Node packages above. The renderer uses a Playwright Chromium install or local Chrome. Install Chromium with `npx playwright-core install chromium` if needed. Set `CHROME_PATH` to specify a browser executable. Run these examples from this folder.

```sh
npm run scenes
python3 tools/export.py fig-fork --mute --no-captions
python3 tools/export.py r1 --overlay-only --no-captions
python3 tools/export.py end --logo-only --mute
python3 tools/export.py all
```

Outputs go to `out/exports/`. Import a presenter overlay as a 24 fps PNG sequence with alpha. Full-screen figures and the end card cover the background. `all` renders one film and can use several GB of temporary space. Set `WORKERS=2` on a machine with limited memory. Use `npm run captions` to generate `out/captions.srt` for the launch script. Review the launch-specific corrections in [the caption tool](tools/captions.mjs) for any new script.

The exporter uses the 540p proxy as a fallback. For full-resolution presenter footage, extract the `out/` contents of [edit-media.zip](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/edit-media.zip) into this project's `out/` folder, keeping `preview.mp4`. The expected files are `out/fluid-sandbox_cut.mov` and `out/audio_mix.wav`. The 1080p graphics are rendered afresh. Use the [original master](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/fluid-sandbox-1080p.mp4) for an exact copy of the delivered film.

## Recut from camera originals

Only this path needs [camera-selects.zip](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/camera-selects.zip). It contains the four whole takes used by the edit, including unused speech. Keep these files internal. Extract the dated folders alongside `edit/`, retaining each `Cam 2.mp4` and `Advanced/mic1.wav`. The other takes and the second angle are unnecessary.

The original bed is **“Cat Walk” by Arulo**, Mixkit item 371. It is audible in the finished mix. The standalone stock track is excluded. For a rebuild with that music, obtain it under the applicable license and place it at `music/cat-walk_arulo_mixkit-371.mp3` in this folder. Without it, the original build script creates a voice-only mix and regenerates the timeline without beat alignment. Keep the checked-in timeline and use the supplied mix for overlay-only revisions.

Run the following in a working copy. The original build writes a new proxy and timeline, then renders the whole film. Check changes before committing.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 build.py joins
python3 build.py all
```

The original pipeline generates its own shot-specific LUTs from camera YCbCr data. Applying those tables as ordinary RGB presets in a video editor changes the colors. Match [the reference frames](../reference/) when grading another shoot.
