// The social kit (the owner, 5 Dec 2026): every LinkedIn and X upload, one folder per site plus `other/`, each file
// drawn from the logo's cells at two or three times the size the site keeps, so its own compression has the most to
// work with. One layout everywhere: the website's water (the landing's CellFall) held still, solid at the left edge
// and stepping down to nothing about halfway across, and the logo with one line under it on the right, at the
// proportions of the first banners. On indigo the water and logo are white; on white they are indigo.
//
//   node source/social-kit.ts [filter]      renders into social-kit/ (KIT_DIR=<folder> renders elsewhere)
import { copyFileSync, mkdirSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { ROOT, INDIGO, PAPER, WHITE, draw, field, pixels, page, svg, type Drawing } from './kit.ts'
import { MARK_W, GAP, WORD_W, WORD_H } from './brand-cells.ts'

const KIT = join(ROOT, process.env.KIT_DIR ?? 'social-kit')
const only = process.argv[2]

/** The website's headline, the one line under the logo on every banner. */
export const TAGLINE = 'The Runtime for AI Workloads'

type GroundName = 'indigo' | 'white'
const GROUNDS: Record<GroundName, { ground: string; ink: string }> = {
  indigo: { ground: INDIGO, ink: WHITE },
  white: { ground: PAPER, ink: INDIGO },
}

// ---------------------------------------------------------------- the water

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

/**
 * The landing's CellFall held still and turned to face right: solid in the bottom left corner, stepping ░▒▓█ down to
 * nothing by `reach` of the width at the bottom and `slope` less at the top, each step's edge rippled as water over a
 * weir, with a few single cells one step deeper running down the bands. The ripple runs across the width as on the
 * website's fourteen columns, so finer cells do not turn it to noise; no cell stands alone on an edge.
 */
export function water(cols: number, rows: number, reach: number, slope: number, t = 2.2, drops = 5) {
  const grid: number[][] = []
  for (let j = 0; j < rows; j++) {
    grid[j] = []
    for (let i = 0; i < cols; i++) {
      const a = i / Math.max(1, cols - 1) // 0 at the left edge
      const b = (rows - 1 - j) / Math.max(1, rows - 1) // 0 at the bottom
      const u = a * 14
      const wave = 0.055 * Math.sin(2 * Math.PI * (b * 1.7 + t * 0.16) + u * 0.85) + 0.025 * Math.sin(2 * Math.PI * (b * 3.1 + t * 0.29) - u * 0.4)
      const x = a / reach + b * slope + wave
      grid[j][i] = x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4)
    }
  }
  // a run one cell long takes its left neighbour's step, and nothing hangs over a lower step
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < rows; j++) for (let i = 1; i < cols - 1; i++) if (grid[j][i] !== grid[j][i - 1] && grid[j][i] !== grid[j][i + 1]) grid[j][i] = grid[j][i - 1]
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) if (grid[j][i] > grid[j + 1][i]) grid[j][i] = grid[j + 1][i]
  }
  // drops: inside a band (its neighbours on all four sides the same step), never beside another
  const rnd = seeded(cols * 131 + rows * 17)
  for (let k = 0, tries = 0; k < drops && tries < 2000; tries++) {
    const i = 1 + Math.floor(rnd() * (cols - 2))
    const j = 1 + Math.floor(rnd() * (rows - 2))
    const l = grid[j][i]
    if (l < 1 || l > 3) continue
    if (grid[j][i - 1] !== l || grid[j][i + 1] !== l || grid[j - 1][i] !== l || grid[j + 1][i] !== l) continue
    grid[j][i] = l + 1
    grid[j][i + 1] = l // keep a step's width around it, so no two drops touch
    k++
  }
  // how far each row reaches, in cells from the left edge
  const edges = grid.map((row) => row.reduce((e, l, i) => (l > 0 ? i + 1 : e), 0))
  return { d: field(cols, rows, (i, j) => grid[j][i]), edges }
}

/** The water's cell for a banner `h` px tall: about ten rows, the one that leaves the thinnest cut row at the top. */
function waterStep(h: number) {
  let best = { np: Math.round(h / 70), cut: Infinity }
  for (let np = Math.round(h / 84); np <= Math.round(h / 63); np++) {
    const ch = 7 * np
    const cut = (Math.ceil(h / ch) * ch - h) / ch
    if (cut < best.cut) best = { np, cut }
  }
  return best.np
}

// ---------------------------------------------------------------- the files

type Shot = { file: string; w: number; h: number; html: string; clear?: boolean }

/**
 * A banner: `w` by `h` px as the site keeps it, drawn at `k` times that. `n` is the logo's grid step at the drawn size
 * (a cell 4n by 7n px); `reach` and `slope` the water's shape.
 */
type Banner = { file: string; label: string; w: number; h: number; k: number; n: number; reach: number; slope: number; t?: number }

const BANNERS: Banner[] = [
  { file: 'linkedin/company-page-cover', label: 'LinkedIn company page: cover image', w: 1512, h: 256, k: 3, n: 4, reach: 0.64, slope: 0.36 },
  { file: 'linkedin/personal-profile-banner', label: 'LinkedIn personal profile: background photo', w: 1584, h: 396, k: 3, n: 6, reach: 0.64, slope: 0.36 },
  { file: 'linkedin/post', label: 'LinkedIn post image', w: 1200, h: 627, k: 2, n: 4, reach: 0.6, slope: 0.34 },
  { file: 'x/header', label: 'X profile header', w: 1500, h: 500, k: 2, n: 4, reach: 0.62, slope: 0.36 },
  { file: 'x/post', label: 'X post image', w: 1600, h: 900, k: 2, n: 5, reach: 0.6, slope: 0.34 },
]

const LOCKUP_W = MARK_W + GAP + WORD_W // the lockup without its drop, in logo units

function banner(b: Banner, g: GroundName): Shot {
  const { ground, ink } = GROUNDS[g]
  const W = b.w * b.k
  const H = b.h * b.k
  // the water: about ten rows of cells down the banner, its cut row at the top, its solid corner at the bottom; no
  // drops, which read as stray cells when the water stands still
  const np = waterStep(H)
  const cols = Math.ceil(W / (4 * np))
  const rows = Math.ceil(H / (7 * np))
  const top = H - rows * 7 * np
  const { d: wet, edges } = water(cols, rows, b.reach, b.slope, b.t, 0)
  const wetSvg = pixels(wet, (2 * np) / 3, 0, top, ink, ground)
  // the logo and its line, as one block centred down the banner and across the dry part beside it
  const s = (2 * b.n) / 3
  const lw = Math.round(LOCKUP_W * s)
  const letters = Math.round(WORD_H * s)
  const size = Math.round(10.5 * b.n * 10) / 10 // Geist Mono at this size is the lockup's width at no tracking
  const gap = Math.round(9 * b.n)
  const blockH = letters + gap + Math.round(size * 0.74)
  const y = Math.round((H - blockH) / 2)
  const beside = edges.filter((_, j) => top + (j + 1) * 7 * np > y && top + j * 7 * np < y + blockH)
  const dry = Math.max(...beside) * 4 * np
  const x = Math.round((dry + W) / 2 - lw / 2)
  const logo = pixels(draw('lockup'), s, x, y, ink, ground)
  const line =
    `<p class="abs" data-fit="${lw}" style="left:${x}px;top:${y + letters + gap}px;margin:0;font-family:'Geist Mono',monospace;` +
    `font-size:${size}px;line-height:1;font-weight:500;color:${ink};white-space:nowrap;display:inline-block">${TAGLINE}</p>`
  const art = `<svg class="abs" style="left:0;top:0" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${wetSvg}${logo}</svg>`
  return { file: `${b.file}-${g}.png`, w: W, h: H, html: page(W, H, ground, art + line + FIT) }
}

/** Sets each [data-fit] line's tracking so its letters span exactly its data-fit px. */
const FIT = `<script>window.fit = () => { for (const el of document.querySelectorAll('[data-fit]')) {
  el.style.letterSpacing = '0px'; const w0 = el.getBoundingClientRect().width; const n = el.textContent.length
  const ls = (Number(el.dataset.fit) - w0) / (n - 1); el.style.letterSpacing = ls + 'px'; el.style.marginRight = -ls + 'px' } }</script>`

/** The mark with its drop, centred on a square `side` px across at grid step n. */
function square(file: string, side: number, n: number, g: GroundName): Shot {
  const { ground, ink } = GROUNDS[g]
  const m = draw('mark')
  const s = (2 * n) / 3
  const x = Math.round((side - m.w * s) / 2)
  const y = Math.round((side - m.h * s) / 2)
  const art = `<svg class="abs" style="left:0;top:0" xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges">${pixels(m, s, x, y, ink, ground)}</svg>`
  return { file, w: side, h: side, html: page(side, side, ground, art) }
}

/**
 * YC Bookface's wide logo, which it crops to 426:240: 2130 by 1200 is that shape five times over. The lockup or the
 * mark alone, centred with room all round so the crop takes nothing.
 */
function bookface(kind: 'lockup' | 'mark', n: number, g: GroundName): Shot {
  const { ground, ink } = GROUNDS[g]
  const d = draw(kind)
  const s = (2 * n) / 3
  const x = Math.round((2130 - d.w * s) / 2)
  const y = Math.round((1200 - d.h * s) / 2)
  const art = `<svg class="abs" style="left:0;top:0" xmlns="http://www.w3.org/2000/svg" width="2130" height="1200" viewBox="0 0 2130 1200" shape-rendering="crispEdges">${pixels(d, s, x, y, ink, ground)}</svg>`
  return { file: `other/yc-bookface-${kind}-${g}.png`, w: 2130, h: 1200, html: page(2130, 1200, ground, art) }
}

/** A logo on a transparent ground, its see-through steps kept see-through, at grid step n. */
function clearLogo(file: string, d: Drawing, n: number, fill: string): Shot {
  const s = (2 * n) / 3
  const w = Math.ceil(d.w * s)
  const h = Math.ceil(d.h * s)
  return { file, w, h, clear: true, html: page(w, h, 'transparent', svg(d, { fill, px: [w, h], title: '' })) }
}

const shots: Shot[] = []
for (const b of BANNERS) for (const g of ['indigo', 'white'] as GroundName[]) shots.push(banner(b, g))
// LinkedIn shows a company's logo as a square it cannot zoom; the mark is 15% smaller than the 5 Dec website set's
shots.push(square('linkedin/company-page-logo-white.png', 2048, 49, 'white'), square('linkedin/company-page-logo-indigo.png', 2048, 49, 'indigo'))
// X crops a profile picture to a circle: the mark's corners stay inside it
shots.push(square('x/profile-picture-indigo.png', 2048, 40, 'indigo'), square('x/profile-picture-white.png', 2048, 40, 'white'))
shots.push(
  clearLogo('other/fluid-lockup-indigo.png', draw('lockup'), 16, INDIGO),
  clearLogo('other/fluid-lockup-white.png', draw('lockup'), 16, WHITE),
  clearLogo('other/fluid-mark-indigo.png', draw('mark'), 40, INDIGO),
  clearLogo('other/fluid-mark-white.png', draw('mark'), 40, WHITE),
)
for (const g of ['indigo', 'white'] as GroundName[]) shots.push(bookface('lockup', 8, g), bookface('mark', 18, g))

// ---------------------------------------------------------------- render

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } :
    existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
for (const s of shots) {
  if (only && !s.file.includes(only)) continue
  const f = join(KIT, s.file)
  mkdirSync(dirname(f), { recursive: true })
  const p = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1 })
  await p.setContent(s.html)
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(() => (window as unknown as { fit?: () => void }).fit?.())
  await p.screenshot({ path: f, omitBackground: !!s.clear })
  await p.close()
  console.log(`${s.w}x${s.h} ${s.file}`)
}

// the vector logos come as they are from the brand kit's own files
if (!only) {
  const VECTORS: [string, string][] = [
    ['fluid-lockup.svg', 'fluid-lockup-indigo.svg'],
    ['fluid-lockup-white.svg', 'fluid-lockup-white.svg'],
    ['fluid-mark.svg', 'fluid-mark-indigo.svg'],
    ['fluid-mark-white.svg', 'fluid-mark-white.svg'],
  ]
  for (const [from, to] of VECTORS) copyFileSync(join(ROOT, 'assets/Logos', from), join(KIT, 'other', to))
}

// ---------------------------------------------------------------- overview

if (!only) {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (name.endsWith('.png') && name !== 'overview.png') files.push(p)
    }
  }
  for (const folder of ['linkedin', 'x', 'other']) walk(join(KIT, folder))
  const tile = (p: string) => {
    const wide = !/(logo|picture|mark)/.test(p)
    return `<figure class="${wide ? 'wide' : 'sq'}"><div class="img"><img src="file://${p}"></div><figcaption>${relative(KIT, p)}</figcaption></figure>`
  }
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; padding: 48px; width: 2304px; background: #f2f2f4; font: 500 18px/1.3 ui-monospace, Menlo, monospace; color: #333; }
  h2 { font: 600 26px/1 -apple-system, sans-serif; margin: 40px 0 18px; color: #111; }
  .grid { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
  figure { margin: 0; }
  .wide { width: 1128px; } .sq { width: 264px; }
  .img { background: repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 24px 24px; line-height: 0; box-shadow: 0 0 0 1px #d4d4d8; }
  img { width: 100%; height: auto; display: block; }
  figcaption { margin-top: 8px; }
  </style></head><body>${['linkedin', 'x', 'other']
    .map((f) => `<h2>${f}/</h2><div class="grid">${files.filter((p) => relative(KIT, p).startsWith(f + '/')).map(tile).join('')}</div>`)
    .join('')}</body></html>`
  const tmp = join(KIT, '.overview.html')
  writeFileSync(tmp, html)
  const p = await browser.newPage({ viewport: { width: 2400, height: 800 }, deviceScaleFactor: 1 })
  await p.goto(`file://${tmp}`)
  await p.waitForLoadState('load')
  await p.screenshot({ path: join(KIT, 'overview.png'), fullPage: true })
  await p.close()
  rmSync(tmp)
}
await browser.close()
