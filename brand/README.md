# Fluid brand guide

[Logo files](assets/Logos/) · [Current social kit](social-kit/) · [Icons](assets/Icons/) · [Graphics](assets/Graphics/) · [Print](assets/Merch/) · [Design tokens](tokens.json)

[![Indigo Fluid cover with white stepped cells](social-kit/linkedin/company-page-cover-indigo.png)](social-kit/)

Fluid is the AI workload platform: a running job moves to a bigger GPU when it needs one, gives it back when it doesn't, and moves across providers with everything in memory intact. The brand looks like the place its users work, a terminal. The logo is built from terminal cells, there is one colour, indigo, and the type is Geist. Keep every piece quiet and leave the cells as the one strong thing.

## Logo

The logo has two parts drawn on one grid of terminal cells (`cell-width` 6 by `cell-height` 10.5 logo units):

- **The mark**: a tile of 6 by 4 cells stepping ░ ▒ ▓ █ from the top left to the bottom right. The steps are one ink at `step-1` 30%, `step-2` 52%, `step-3` 76% and `step-4` 100%.
- **The wordmark**: FLUID in block cells. Each letter casts a drop half a cell right (`drop-x`) and a third of a cell down (`drop-y`) at `drop` 32%.

The **lockup** is the mark, three cells of space (`lockup-gap`), then the word, with the mark centred on the letters. It is the default; use `fluid-lockup.svg`.

| Use | File |
|---|---|
| Everywhere the name should show: site header, slides, documents, banners | `fluid-lockup.svg` |
| Square spaces: a shirt front, a sticker, a booth panel | `fluid-lockup-stacked.svg` |
| Where the name is already present: avatars, app icons, favicons, a slide corner | `fluid-mark.svg` |
| Below 24px tall | `fluid-mark-flat.svg` (no drop) |
| Next to the mark only, such as the indigo banner's centre | `fluid-wordmark.svg` |

- Pick the ink by the ground, and use the whole logo in that one ink:
  - `indigo` (`fluid-*.svg`) on paper and light photos.
  - `lilac` (`*-on-dark.svg`) on night.
  - `on-indigo` white (`*-white.svg`) on indigo.
  - `*-black.svg` only for one-colour black print.
- Never put indigo on night: the contrast is 1.56:1.
- Use the files. Never set FLUID in a font, and never redraw, round, outline, rotate, re-space or recolour the cells, the steps or the drop.
- Keep clear space of at least `lockup-gap` (a third of the letter height) on every side.
- Keep the lockup's letters at least 12px tall on screen and 5mm in print, and the mark at least 16px.
- For crisp raster exports, size the logo so a cell is a whole 4n by 7n pixels (letters 35, 70, 105 or 140px tall). The SVGs are crisp at any size.
- In running text, write the name as Fluid, never FLUID, and never Portal, the product's old name.

The page's `Logo` component draws any of these in any ink with `currentColor`.

## Colour

There is one brand colour. Use `indigo` (#301c8c) for the logo on light grounds, filled buttons, the indigo banners and the app icon ground. On dark grounds the brand colour becomes `lilac` (#9d9cf1). The `mark` token picks between them by theme.

| Token | Hex | RGB | Print start |
|---|---|---|---|
| `indigo` | #301c8c | 48 28 140 | C66 M80 Y0 K45 |
| `lilac` | #9d9cf1 | 157 156 241 | C35 M35 Y0 K5 |
| `night` | #0b0c0e | 11 12 14 | rich black |
| `paper` | #ffffff | 255 255 255 | uncoated white |

- Set text in `ink`, `ink-soft` and `ink-muted` on `surface` and `surface-soft`. Headlines and taglines use `ink-soft`, as the site does.
- `ink-muted` reads only on `surface` (4.5:1); on `surface-soft` in light, use `ink-soft`.
- `ramp-1` to `ramp-4` are the mark's steps flattened onto the ground. Use them only for fields, patterns and print; never for text.
- Contrast that holds:
  - `on-indigo` on `indigo`: 12.6:1.
  - `lilac` on `night`: 7.9:1.
  - `lilac` on `indigo`: 5.1:1.
- No other hues: no greens, reds or gradients in brand pieces. Product status colours belong to the product UI, not to this system.
- The print values are plain conversions, a starting point only. Match indigo on a printed proof before a run. No Pantone has been chosen yet.

## Type

- Set everything in Geist (`sans`); set commands, file names and URLs in Geist Mono (`mono`). Both are variable fonts under the SIL Open Font License, in `fonts/`.
- Headlines are light, not bold: `display` and `title` at weight 360, `headline` at 380, all with tight negative tracking. Body copy is `body`, 16px at 400.
- Use one headline per piece. Under the logo, the tagline is `tagline`, about four tenths of the logo's letter height.
- On terminal pieces, set the command in `command`: the `$` prompt in `ink-muted`, `fluid` in `lilac`, and the rest in `ink`, ending in a solid lilac cursor cell.
- Write sentence case in running text. Taglines keep Title Case.

## Graphics

Every graphic is drawn in the logo's own cells, at the logo's 4:7 cell shape, in the same four steps: fields of cells, and GPUs drawn in terminal characters.

- `fluid-field.svg` (and `-on-dark`): a field solid in one corner, stepping down to nothing toward the middle. Put the solid corner on the side away from the words.
- `fluid-pattern.svg` (and `-on-dark`): a seamless 16 by 8 cell tile of diagonal steps, for backgrounds, packaging and textiles. It repeats on all four edges.
- Use at most one field or pattern per piece, and never under words or the logo.
- The `CellField` component draws a field of any size in any ink.
- The GPU drawings are a graphics card with two fans, a GPU package from above (the die's cores, three memory stacks a side), and four packages at the mark's four steps. `source/ascii.ts` draws them at any height in rows; shades and box lines are drawn as shapes on the cell grid, as a terminal draws them. Use one GPU per piece, in one ink, with nothing else beside the logo and the address.
- Use no photos, other illustrations, icons-as-decoration or emoji in brand pieces.

## Social

`social-kit/` holds every LinkedIn and X upload in three folders: `linkedin/`, `x/` and `other/` (the logo files and YC Bookface). Its README says which file goes where and `overview.png` shows them all. `node source/social-kit.ts` rebuilds the whole folder. The kit was reorganised on 5 December 2026, and the earlier looks (GPU drawings, terminal, night, the website look) were retired.

The banners and post images share one layout (the owner, 5 December 2026):

- The website's water, held still, is solid at the left edge and steps ░ ▒ ▓ █ down to nothing about halfway across.
- The lockup sits on the right at the first banners' proportions: about a sixth of a LinkedIn cover's width.
- Under it, "The Runtime for AI Workloads" is set in Geist Mono at weight 500, exactly the lockup's width, about three tenths of the letters' height.
- Each comes in **indigo** (water, logo and line in white) and **white** (all in indigo).

- Files are drawn from whole-pixel cells at three times the size the site shows (LinkedIn's banners) or twice it (everything else), so the site's compression has the most to work with.
- LinkedIn's company logo is the mark with its drop at about 62% of the square's width. The X profile picture is smaller, so a circle crop never cuts it.
- The profile photo covers the bottom-left of LinkedIn and X banners. Only the water sits there, never the logo or words.
- The banners carry the website's line, "The Runtime for AI Workloads". "The AI Workload Platform" remains the line for other pieces, and "The AI Compute Layer" is retired. For the Enterprise page, use "The State of the Art in Live Migration".
- `assets/Social/` and `assets/Icons/` still hold the design system's copies of the earlier looks. Upload from `social-kit/`.

## Print and merch

Each print file uses the inks of one colourway. Hand the printer the SVG.

- **Spot colour** (`fluid-mark-spot-light.svg`, `fluid-lockup-spot-light.svg`): four opaque inks on white or light garments: #301c8c, #6252a8, #9389c3, #c1bbdd. The drop prints in the lightest ink.
- **Spot colour, dark garments** (`*-spot-dark.svg`): lilac and its steps on black: #9d9cf1, #7777b7, #52517d, #2f2f48.
- **One ink** (`fluid-mark-one-ink*.svg`, `fluid-lockup-one-ink*.svg`, in indigo, white or black): the steps become dot patterns (░ 25%, ▒ 50%, ▓ 75%). Print the mark at least 30mm tall so the dots stay at least 1mm. This is the version for screen printing, engraving and foil.
- **Embroidery**: use the spot-colour mark (four threads). The one-ink dots do not stitch.
- **Pattern** (`fluid-pattern-spot-light.svg`): the seamless tile in the four light inks, for tote bags, wrapping and sleeves.
- **App icons** (`app-icon-1024.png` and smaller) are full-bleed squares; the stores round the corners.

## Voice

- The name is Fluid. The product for engineers is Fluid Compute. Never write Portal.
- Write plainly, in short sentences, to engineers. Lead with what a job can do ("moves while it runs"), not with adjectives.
- Make only cleared claims: the paper's benchmarks, with a link to the paper. Do not claim production workload counts, savings percentages, case studies, or "cheaper than any competitor".
- No emoji, exclamation marks or hype words in brand pieces.

## Working with the source

The artwork above is ready to use. To change the underlying cells or regenerate exports, use Node 24 or later and Chrome. From this folder run the following commands on a working branch.

```sh
npm ci
npm run assets
npm run social
```

With no local Chrome, install Chromium once with `npx playwright-core install chromium`. To select a browser explicitly, set `CHROME_PATH` to its executable. The asset generator writes into `assets/`. The social generator writes the standard sizes to `social-kit/`. Preserve separately produced files such as the 8,000 px logo and dated price comparison when regenerating.

- [Cell geometry](source/brand-cells.ts) and [drawing helpers](source/kit.ts) define the mark and lockups.
- [Social layout](source/social-kit.ts) controls the cover, post and profile artwork. [Earlier banners](assets/Social/) are design history.
- [Components](components/) are for a React 18 host that supplies ReactDOM, the Fluid bundle and design tokens. The HTML snippets are component previews.
- [Fonts](fonts/) contains the web builds and their [SIL Open Font License](fonts/OFL.txt). Desktop editors may need the desktop builds of Geist and Geist Mono.
- [The Sandbox price graphic](assets/Graphics/sandbox-price-x-2026-12-16.png) and [its HTML source](assets/Graphics/sandbox-price-x-2026-12-16.html) document the December 2026 launch. Recheck the prices and comparisons before reuse.
