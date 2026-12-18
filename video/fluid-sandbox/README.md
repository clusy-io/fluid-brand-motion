# Editing in the Fluid Sandbox style

[All assets](../../) · [Brand guide](../../brand/) · [14 scenes](reference/) · [Project files](edit/) · [Master and downloads](https://github.com/clusy-io/fluid-brand-motion/releases/tag/sandbox-2026-12-16)

**Reference cut** &nbsp; 16 December 2026 &nbsp; / &nbsp; 1 min 42.17 s &nbsp; / &nbsp; 1920 × 1080 &nbsp; / &nbsp; 24 fps &nbsp; / &nbsp; Rec. 709

[![The opening with the white logo at left and Sandbox at right](reference/frames/01-hook.jpg)](reference/frames/01-hook.jpg)

## Build the sequence

1. **Open on the presenter.** Leave room on both sides of the face. Bring in the white lockup on the product name, then the second word a fraction of a second later. Replace each pair as the speaker moves to the next point.
2. **Show the product once.** Assemble the machine and monitor on the indigo floor. Keep these objects familiar as the story progresses.
3. **Give each feature a visible consequence.** In the reference, the arm freezes and resumes in the same pose. Later, one arm becomes a grid of 25. The viewer can follow the change with the audio muted.
4. **Return to the presenter for each new idea.** The four feature titles last about three to four seconds each. Cut directly into the figure. Hide take changes and shortened pauses under the animation. Let the speaker keep their natural pace.
5. **Close with one action.** Show the address, type the command as it is spoken, then clear the frame for the sign-off. Hold the indigo end card for about four seconds.

| One task | Many paths |
|:---|:---|
| [![Paused GPU and simulation](reference/frames/04-fig-pause.jpg)](reference/frames/04-fig-pause.jpg) | [![The same simulation forked into a grid](reference/frames/08-fig-fork.jpg)](reference/frames/08-fig-fork.jpg) |

## Picture and type

These measurements are from the 1080p edit. Scale them together for another size. For a vertical crop, recompose the side titles before resizing.

| Element | Reference settings |
|:---|:---|
| Presenter | Eye midpoint near `(924, 416)`. Match the eye line across takes. Keep the room slightly darker and less saturated than the subject. The [original camera correction](edit/edl.json) belongs to this shoot. |
| Side titles | Set white Geist at weight 620, tracking −0.045 em, line height 0.98. Right-align the left column at x 690 and start the right column at x 1160. Center both near y 410. Use a soft shadow. |
| Opening | White lockup 118 px tall. “Sandbox” at 168 px follows by 0.14 s. Raise each word 26 px over 0.50 s with a quintic ease-out and fade in over 0.18 s. Hold it still once it arrives. |
| Name block | Start at x 96, y 770. A 44 × 3 px lilac rule sits above the name. Use Geist 48 px at 600 for the name and 30 px at 480 for the role. Show it once. |
| Captions | White Geist 42 px at 560, tracking −0.015 em. One centered phrase, up to 34 characters, 64 px above the bottom. Fade in over 80 ms and out over 60 ms. The [SRT](reference/fluid-sandbox.srt) groups the same speech into longer cues. |
| Command | Geist Mono 50 px at 450 in a dark translucent strip, with a lilac prompt. Type about 26 characters per second. Reserve the bottom line for captions. |
| 3D figures | Use indigo `#301C8C` for the ground, white edges, softly shaded solids, lilac accents and a fine grid. Keep the subject above the caption area. [Objects and materials](edit/overlay/kit3d.js) · [Camera and labels](edit/overlay/figs/common.js) |

## Cut on the words

Use the spoken phrase for each entrance. Find the last frame with eye contact before cutting away, and the first safe moment back. Choose the nearest beat or half-beat inside that interval. The reference track runs at 130.06 BPM. The edit leaves about 0.7 s before numbered points. [See the timing rules](edit/overlay/lib.js) and [shot-by-shot cues](edit/overlay/scenes.js).

The voice target is −16 LUFS with a −1.5 dBTP ceiling. The [measured voice](reference/voice-levels.json) reached −16 LUFS and −1.6 dBTP. The music enters after 1.3 s, sits 18 LU below speech, rises under the card and fades over the last 2.2 s. Recheck levels with the next speaker and track.

## End on the brand

[![The launch end card with its white Fluid logo, price line, address and moving cells](reference/frames/14-end.jpg)](reference/frames/14-end.jpg)

Place the [white lockup](../../brand/assets/Logos/fluid-lockup-white.svg) at x 120, y 356 with a height of 149 px. Below it, use Geist 62 px at 360 for one short line and lilac Geist Mono 44 px at 500 for the address. Stagger the three entrances at 0.10, 0.32 and 0.50 seconds. The stepped field moves at the right edge, clear of the text. Use `end-logo-only.mp4` from the [motion pack](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/motion-clips.zip) to supply new copy in your editor.

## Before delivery

- Watch muted. Confirm each title clears the face, the animation makes the change obvious and every caption fits on the intended screen.
- Listen through the joins with headphones. Check that the returning mouth matches the audio and no syllable is lost.
- Verify the current product name, claims, price, speaker details, command and destination. The December examples are historical.
- For the reference format, export H.264 High, 24 fps, Rec. 709 limited range, 4:2:0 and 48 kHz stereo AAC. The [original encoder](edit/build.py) uses CRF 15 with a 320 kb/s audio target. The master has captions burned in. Avoid showing a second set over it.
