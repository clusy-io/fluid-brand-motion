// Fluid brand kit: renders every logo, icon, banner, graphic and print file in ../assets from the logo's cells.
//
//   cd brand && node source/build.ts [filter]
//
// brand-cells.ts is a copy of the landing page's logo cells (fluid-landing/src/versions/hyperbolic/brand-cells.ts);
// kit.ts holds the drawings, SVG output and renderer, banners.ts the banner looks; social-kit.ts uses kit.ts too.
// SVGs are written directly; PNGs are rendered with Playwright and Chromium.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { ROOT, INDIGO, LILAC, PAPER, NIGHT, BLACK, WHITE, inksOn, draw, dither, rise, pattern, svg, page, atN, placed, render, type Shot } from './kit.ts'
import { LOOKS, SITE_FORMATS, LINKEDIN, LINKEDIN_SCALES, siteShot, siteLooksFor, profiles, linkedInShot, linkedInFile, linkedInLogos, shot, type Format } from './banners.ts'

const out = (p: string) => {
  const f = join(ROOT, 'assets', p)
  mkdirSync(dirname(f), { recursive: true })
  return f
}

const write = (path: string, text: string) => writeFileSync(out(path), text + '\n')

// ---------------------------------------------------------------- logo files

const INKS: [string, string][] = [
  ['', INDIGO],
  ['-on-dark', LILAC],
  ['-white', WHITE],
  ['-black', BLACK],
]
for (const [suffix, ink] of INKS) {
  write(`Logos/fluid-lockup${suffix}.svg`, svg(draw('lockup'), { fill: ink, title: 'Fluid' }))
  write(`Logos/fluid-mark${suffix}.svg`, svg(draw('mark'), { fill: ink, title: 'Fluid' }))
  write(`Logos/fluid-wordmark${suffix}.svg`, svg(draw('word'), { fill: ink, title: 'Fluid' }))
}
write('Logos/fluid-mark-flat.svg', svg(draw('flat'), { fill: INDIGO }))
write('Logos/fluid-mark-flat-white.svg', svg(draw('flat'), { fill: WHITE }))
write('Logos/fluid-lockup-stacked.svg', svg(draw('stacked'), { fill: INDIGO }))
write('Logos/fluid-lockup-stacked-white.svg', svg(draw('stacked'), { fill: WHITE }))

// ---------------------------------------------------------------- print files

for (const [suffix, ink] of [['', INDIGO], ['-white', WHITE], ['-black', BLACK]] as const) {
  write(`Merch/fluid-mark-one-ink${suffix}.svg`, svg(dither(draw('mark')), { fill: ink }))
  write(`Merch/fluid-lockup-one-ink${suffix}.svg`, svg(dither(draw('lockup')), { fill: ink }))
}
write('Merch/fluid-mark-spot-light.svg', svg(draw('mark'), { inks: inksOn(INDIGO, WHITE) }))
write('Merch/fluid-lockup-spot-light.svg', svg(draw('lockup'), { inks: inksOn(INDIGO, WHITE) }))
write('Merch/fluid-mark-spot-dark.svg', svg(draw('mark'), { inks: inksOn(LILAC, BLACK) }))
write('Merch/fluid-lockup-spot-dark.svg', svg(draw('lockup'), { inks: inksOn(LILAC, BLACK) }))
write('Merch/fluid-pattern-spot-light.svg', svg(pattern(), { inks: inksOn(INDIGO, WHITE), title: '' }))

// ---------------------------------------------------------------- graphics

write('Graphics/fluid-field.svg', svg(rise(64, 12, 'right', 0.62, 0.45), { fill: INDIGO, title: '' }))
write('Graphics/fluid-field-on-dark.svg', svg(rise(64, 12, 'right', 0.62, 0.45), { fill: LILAC, title: '' }))
write('Graphics/fluid-pattern.svg', svg(pattern(), { fill: INDIGO, title: '' }))
write('Graphics/fluid-pattern-on-dark.svg', svg(pattern(), { fill: LILAC, title: '' }))

// ---------------------------------------------------------------- renders

const shots: Shot[] = []

// Logo PNGs, transparent
for (const [name, kind, ink, n] of [
  ['fluid-lockup.png', 'lockup', INDIGO, 16],
  ['fluid-lockup-white.png', 'lockup', WHITE, 16],
  ['fluid-mark.png', 'mark', INDIGO, 32],
  ['fluid-mark-white.png', 'mark', WHITE, 32],
  ['fluid-lockup-stacked.png', 'stacked', INDIGO, 12],
] as const) {
  const d = draw(kind)
  const { w, h } = atN(d, n)
  shots.push({ file: `Logos/${name}`, w, h, clear: true, html: page(w, h, 'transparent', placed(d, n, 0, 0, { fill: ink })) })
}

// App icons and avatars: the flat mark centred on a square ground
const tile = (file: string, side: number, n: number, ground: string, ink: string, clear = false) => {
  const d = draw('flat')
  const { w, h } = atN(d, n)
  shots.push({
    file,
    w: side,
    h: side,
    clear,
    html: page(side, side, clear ? 'transparent' : ground, placed(d, n, Math.round((side - w) / 2), Math.round((side - h) / 2), { fill: ink })),
  })
}
tile('Icons/app-icon-1024.png', 1024, 16, INDIGO, WHITE)
tile('Icons/app-icon-512.png', 512, 8, INDIGO, WHITE)
tile('Icons/app-icon-192.png', 192, 3, INDIGO, WHITE)
tile('Icons/apple-touch-icon-180.png', 180, 3, INDIGO, WHITE)
tile('Icons/favicon-32.png', 32, 1, 'transparent', INDIGO, true)
tile('Icons/avatar-indigo.png', 800, 14, INDIGO, WHITE)
tile('Icons/avatar-paper.png', 800, 14, PAPER, INDIGO)
tile('Icons/avatar-night.png', 800, 14, NIGHT, LILAC)

// ---------------------------------------------------------------- banners

const FORMATS: Format[] = [
  { id: 'linkedin-banner', w: 1584, h: 396, text: 'right', n: 2, tag: 32, cmd: 40 },
  { id: 'linkedin-cover', w: 1128, h: 191, text: 'right', n: 1, tag: 17, cmd: 22 },
  { id: 'x-header', w: 1500, h: 500, text: 'right', n: 3, tag: 44, cmd: 46 },
  { id: 'link-card', w: 1200, h: 630, text: 'left', n: 3, tag: 44, cmd: 46 },
  { id: 'screen', w: 1920, h: 1080, text: 'left', n: 5, tag: 72, cmd: 76 },
]

for (const f of FORMATS) {
  for (const [look, make] of Object.entries(LOOKS)) shots.push(shot(`Social/${f.id}-${look}.png`, f, make))
}

// The website's looks: the waterfall and the pool with the lockup, no words, for the same five places (each at the
// website look's own size, SITE_FORMATS: its LinkedIn page cover is 1512 by 256).
for (const f of FORMATS) {
  const site = SITE_FORMATS.find((x) => x.id === f.id)!
  shots.push(siteShot(`Social/${f.id}-waterfall.png`, site, 'waterfall'))
  shots.push(siteShot(`Social/${f.id}-pool.png`, site, 'pool'))
  if (siteLooksFor(site).includes('waterfall-text')) {
    shots.push(siteShot(`Social/${f.id}-waterfall-text.png`, site, 'waterfall-text'))
    shots.push(siteShot(`Social/${f.id}-pool-text.png`, site, 'pool-text'))
  }
}

// LinkedIn's banners in their own layout (water left, the word and the line right) at 1x, 2x and 4x, and its square
// logo with the mark large.
for (const f of LINKEDIN) for (const k of LINKEDIN_SCALES) shots.push(linkedInShot(`Social/${linkedInFile(f, k)}`, f, k))
const liLogos = linkedInLogos('Icons')
shots.push(...liLogos.shots)
for (const [file, text] of liLogos.svgs) write(file, text)

// Large profile pictures, PNG and SVG: the icon, the lockup and the stacked lockup on white and on indigo.
const profile = profiles('Icons')
shots.push(...profile.shots)
for (const [file, text] of profile.svgs) write(file, text)

// ---------------------------------------------------------------- render

await render(shots, out, process.argv[2])
console.log(`wrote ${shots.length} renders and the SVGs under ${join(ROOT, 'assets')}`)
