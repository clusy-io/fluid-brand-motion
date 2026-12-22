[![Fluid — The Runtime for AI Workloads](brand/social-kit/linkedin/company-page-cover-indigo.png)](brand/)

# Fluid brand & motion

[Brand guide](brand/) · [Video style guide](video/fluid-sandbox/) · [Scene index](video/fluid-sandbox/reference/) · [Film style skill](skills/fluid-film-style/) · [All downloads](https://github.com/clusy-io/fluid-brand-motion/releases/tag/sandbox-2026-12-16)

Use the **Fluid Sandbox launch film** as the reference for a video with a presenter. For a product film without one, use the [film style skill](#make-a-film-in-our-style). The opening puts the name on either side of the presenter. Each feature gets a short title, then a demonstration in the same indigo world. The closing card carries one line and one address.

| [Opening](video/fluid-sandbox/reference/frames/01-hook.jpg) | [Feature animation](video/fluid-sandbox/reference/frames/06-fig-uptime.jpg) | [Closing card](video/fluid-sandbox/reference/frames/14-end.jpg) |
|:---|:---|:---|
| [![Presenter and white lockup](video/fluid-sandbox/reference/frames/01-hook.jpg)](video/fluid-sandbox/reference/frames/01-hook.jpg) | [![Two robot arms on an indigo grid](video/fluid-sandbox/reference/frames/06-fig-uptime.jpg)](video/fluid-sandbox/reference/frames/06-fig-uptime.jpg) | [![White lockup and stepped cells](video/fluid-sandbox/reference/frames/14-end.jpg)](video/fluid-sandbox/reference/frames/14-end.jpg) |

## Start here

| I need to… | Open or download |
|:---|:---|
| Grab a logo | **[Logo pack](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/fluid-logos.zip)** · [Indigo SVG](brand/assets/Logos/fluid-lockup.svg) / [PNG](brand/assets/Logos/fluid-lockup.png) · [White SVG](brand/assets/Logos/fluid-lockup-white.svg) / [PNG](brand/assets/Logos/fluid-lockup-white.png) · [Lilac SVG](brand/assets/Logos/fluid-lockup-on-dark.svg) |
| Prepare a post | [Current social kit](brand/social-kit/) · [LinkedIn](brand/social-kit/linkedin/) · [X](brand/social-kit/x/) · [Bookface](brand/social-kit/other/) |
| Use the full brand kit | [Brand ZIP](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/fluid-brand.zip) · [Fonts](brand/fonts/) · [Tokens](brand/tokens.json) · [Graphics](brand/assets/Graphics/) · [Icons](brand/assets/Icons/) · [Print](brand/assets/Merch/) |
| Study an edit | [Download the offline scene player](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/scene-player.zip), unzip and open `index.html`. Jump to any of the 14 scenes and loop it. |
| Find the finished film | [1080p master](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/fluid-sandbox-1080p.mp4) · [720p review](video/fluid-sandbox/reference/fluid-sandbox-720p.mp4) · [Captions](video/fluid-sandbox/reference/fluid-sandbox.srt) |
| Cut a new video | **[Motion clips](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/motion-clips.zip)** · [Clean camera cut and audio](https://github.com/clusy-io/fluid-brand-motion/releases/download/sandbox-2026-12-16/edit-media.zip) · [Editable project](video/fluid-sandbox/edit/) |

## Make a film in our style

[![The hook, one becomes nine, the graph and the end card](skills/fluid-film-style/assets/frames/overview.jpg)](skills/fluid-film-style/)

**[skills/fluid-film-style](skills/fluid-film-style/)** is the style of our product films as a skill for Claude Code: the rules and the reason for each, exact sizes for both shapes, scripts, where to find music, and a starter film with the main elements in it. Read it as a guide, or install it once and ask for a film:

```sh
mkdir -p ~/.claude/skills && ln -s "$PWD/skills/fluid-film-style" ~/.claude/skills/fluid-film-style
```

Then, in Claude Code: "Make a 30 second film about our new GPU, in our style." To start by hand, copy the starter and change `film/words.js`:

```sh
cp -R skills/fluid-film-style/assets/starter video/my-film && cd video/my-film && npm install && node render.mjs serve
```

## Match the brand

Use **indigo `#301C8C` on paper `#FFFFFF`**, **white on indigo** and **lilac `#9D9CF1` on night `#0B0C0E`**. Keep a third of the letter height clear around the lockup. Use the supplied artwork for the logo, Geist for speech and headings, and Geist Mono for commands and URLs.

Choose new social assets from [the current kit](brand/social-kit/). The older designs in [the archive](brand/assets/Social/) are kept for reference. Treat all prices, claims, names and commands in the December 2026 film as launch copy. Verify them before publishing a new edit.

## Add another project

Keep shared artwork in `brand/`. Use a new `video/<project>/` folder for each production. Include a short guide, representative frames, a viewing copy, captions and editable source. Attach heavy media to a dated private release and link it from the guide. Preserve the [Sandbox release](https://github.com/clusy-io/fluid-brand-motion/releases/tag/sandbox-2026-12-16) as the reference cut.
