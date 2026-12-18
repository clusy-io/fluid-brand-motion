// What build.ts and social-kit.ts share: the colours, the logo drawings, the cell field, SVG output and the PNG renderer.
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { CW, CH, DX, DY, MARK_W, MARK_H, WORD_W, WORD_H, GAP, markCells, wordCells, type Cell } from './brand-cells.ts'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---------------------------------------------------------------- colour

export const INDIGO = '#301c8c' // the brand colour
export const LILAC = '#9d9cf1' // the brand colour's ink on dark grounds
export const PAPER = '#ffffff'
export const NIGHT = '#0b0c0e'
export const BLACK = '#000000'
export const WHITE = '#ffffff'

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
/** `fg` at opacity `o` over `bg`, as one opaque colour. */
export const mix = (fg: string, bg: string, o: number) => {
  const a = rgb(fg)
  const b = rgb(bg)
  return hex(a.map((v, i) => v * o + b[i] * (1 - o)))
}
/** The four steps, with the drop (32%) folded into the first (30%) so a print needs four inks. */
export const step = (o: number) => (o >= 1 ? 1 : o >= 0.7 ? 0.76 : o >= 0.45 ? 0.52 : 0.3)
export const inksOn = (ink: string, ground: string) => (o: number) => (step(o) === 1 ? ink : mix(ink, ground, step(o)))

// ---------------------------------------------------------------- drawings

export type Drawing = { w: number; h: number; cells: Cell[] }
export type Kind = 'mark' | 'flat' | 'word' | 'lockup' | 'stacked'

const scaled = (cells: Cell[], k: number, dx = 0, dy = 0): Cell[] =>
  cells.map((c) => ({ x: c.x * k + dx, y: c.y * k + dy, w: c.w * k, h: c.h * k, o: c.o }))

export function draw(kind: Kind): Drawing {
  if (kind === 'mark') return { w: MARK_W + DX, h: MARK_H + DY, cells: markCells() }
  if (kind === 'flat') return { w: MARK_W, h: MARK_H, cells: markCells(0, 0, false) }
  if (kind === 'word') return { w: WORD_W + DX, h: WORD_H + DY, cells: wordCells() }
  if (kind === 'lockup') {
    const wx = MARK_W + GAP
    return { w: wx + WORD_W + DX, h: WORD_H + DY, cells: [...markCells(0, (WORD_H - MARK_H) / 2), ...wordCells(wx, 0)] }
  }
  // stacked: the mark at twice the grid, centred over the word, two word rows between them
  const mx = (WORD_W - 2 * MARK_W) / 2
  const wy = 2 * MARK_H + 2 * CH
  return { w: WORD_W + DX, h: wy + WORD_H + DY, cells: [...scaled(markCells(), 2, mx, 0), ...wordCells(0, wy)] }
}

/** Whether pixel (i, j) is inked in the dot pattern of step 1 (░ 25%), 2 (▒ 50%) or 3 (▓ 75%). */
export const dot = (lvl: number, i: number, j: number) =>
  lvl === 1 ? i % 2 === 0 && j % 2 === 0 : lvl === 2 ? (i + j) % 2 === 0 : !(i % 2 === 1 && j % 2 === 1)

/** One ink: the see-through steps become dot patterns (░ 25%, ▒ 50%, ▓ 75%) on a 1.5-unit pixel grid. */
export function dither(d: Drawing, p = 1.5): Drawing {
  const cells: Cell[] = []
  for (const c of d.cells) {
    const i0 = Math.round(c.x / p)
    const i1 = Math.round((c.x + c.w) / p)
    const j0 = Math.round(c.y / p)
    const j1 = Math.round((c.y + c.h) / p)
    if (c.o >= 1) {
      cells.push({ x: i0 * p, y: j0 * p, w: (i1 - i0) * p, h: (j1 - j0) * p, o: 1 })
      continue
    }
    const lvl = step(c.o) === 0.3 ? 1 : step(c.o) === 0.52 ? 2 : 3
    for (let j = j0; j < j1; j++) {
      let i = i0
      while (i < i1) {
        if (!dot(lvl, i, j)) {
          i++
          continue
        }
        const s = i
        while (i < i1 && dot(lvl, i, j)) i++
        cells.push({ x: s * p, y: j * p, w: (i - s) * p, h: p, o: 1 })
      }
    }
  }
  return { ...d, cells }
}

/** A field of logo cells, `cols` by `rows`, each cell's step 0 (empty) to 4 (solid) from `level`. */
export function field(cols: number, rows: number, level: (i: number, j: number) => number): Drawing {
  const o = [0, 0.3, 0.52, 0.76, 1]
  const cells: Cell[] = []
  for (let j = 0; j < rows; j++) {
    let i = 0
    while (i < cols) {
      const l = level(i, j)
      if (l <= 0) {
        i++
        continue
      }
      const s = i
      while (i < cols && level(i, j) === l) i++
      cells.push({ x: s * CW, y: j * CH, w: (i - s) * CW, h: CH, o: o[Math.min(4, l)] })
    }
  }
  return { w: cols * CW, h: rows * CH, cells }
}

/** The field the banners use: solid at the `from` edge's bottom corner, stepping down to nothing by `reach`. */
export function rise(cols: number, rows: number, from: 'left' | 'right', reach = 0.5, slope = 0.4) {
  return field(cols, rows, (i, j) => {
    const a = (from === 'right' ? cols - 1 - i : i) / Math.max(1, cols - 1) // 0 at the edge
    const b = 1 - j / Math.max(1, rows - 1) // 0 at the bottom
    const t = a / reach + b * slope
    return t >= 1 ? 0 : 4 - Math.floor(t * 4)
  })
}

/** A small repeatable random source, so a drawing with scattered cells comes out the same on every run. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

/**
 * The website's waterfall, held still (the landing's CellFall): solid in the bottom right corner and stepping down to
 * nothing toward the left, the steps' edges rippled as water over a weir, with a few single cells one step deeper
 * running down the bands. `reach` is how far it comes from the right edge at the bottom (a share of the width),
 * `slope` how much less it reaches at the top, `t` the moment of the ripple, `drops` how many deeper cells.
 */
export function fall(cols: number, rows: number, reach = 0.86, slope = 0.46, t = 2.2, drops = 3): Drawing {
  const grid: number[][] = []
  for (let j = 0; j < rows; j++) {
    grid[j] = []
    for (let i = 0; i < cols; i++) {
      const a = (cols - 1 - i) / Math.max(1, cols - 1) // 0 at the right edge
      const b = (rows - 1 - j) / Math.max(1, rows - 1) // 0 at the bottom
      const wave = 0.055 * Math.sin(2 * Math.PI * (b * 1.7 + t * 0.16) + (cols - 1 - i) * 0.85) + 0.025 * Math.sin(2 * Math.PI * (b * 3.1 + t * 0.29) - (cols - 1 - i) * 0.4)
      const x = a / reach + b * slope + wave
      grid[j][i] = x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4)
    }
  }
  const rnd = seeded(cols * 131 + rows * 17)
  for (let k = 0, tries = 0; k < drops && tries < 400; tries++) {
    const i = Math.floor(rnd() * cols)
    const j = 1 + Math.floor(rnd() * (rows - 2))
    const l = grid[j][i]
    // a drop sits inside a band, not on its edge, and never beside another
    if (l < 1 || l > 3 || grid[j][i - 1] !== l || grid[j][i + 1] !== l || grid[j - 1][i] !== l) continue
    grid[j][i] = l + 1
    k++
  }
  return field(cols, rows, (i, j) => grid[j][i])
}

/**
 * The pool at the foot of the website (the landing's CellBand), held still: empty at the top and solid at the bottom
 * in the four steps, its edges rippled, with single cells falling into it from above.
 */
export function pool(cols: number, rows: number, t = 1.3, drops = Math.round(cols / 9)): Drawing {
  const grid: number[][] = []
  for (let j = 0; j < rows; j++) {
    grid[j] = []
    for (let i = 0; i < cols; i++) {
      const b = (j + 1) / rows // 1 at the bottom row
      const wave = 0.07 * Math.sin(2 * Math.PI * (b * 1.4 - t * 0.2) + i * 0.55) + 0.035 * Math.sin(2 * Math.PI * (b * 2.6 - t * 0.33) - i * 0.31)
      const x = (1 - b) * 1.15 + wave
      grid[j][i] = x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4)
    }
  }
  const rnd = seeded(cols * 53 + rows * 7)
  for (let k = 0; k < drops; k++) {
    const i = Math.floor(rnd() * cols)
    const j = Math.floor(rnd() * Math.max(1, rows - 2))
    grid[j][i] = Math.min(4, grid[j][i] + 1)
  }
  return field(cols, rows, (i, j) => grid[j][i])
}

/**
 * The waterfall for a wide strip (LinkedIn's banners): the same water as `fall`, from either side, in finer cells,
 * with a clean stepped edge. `side` is the edge it is solid at; `ripple` scales the wave (1 is the website's). The
 * wave's run across the strip is counted as on the website's fourteen columns, so finer cells do not turn it to noise,
 * and no cell stands alone: a single cell between two others takes its neighbour's step. `flushTop` is for a strip
 * whose height cuts the top row short.
 */
export function weir(cols: number, rows: number, side: 'left' | 'right', reach = 0.9, slope = 0.5, t = 2.2, ripple = 1, flushTop = false): Drawing {
  const grid: number[][] = []
  for (let j = 0; j < rows; j++) {
    grid[j] = []
    for (let i = 0; i < cols; i++) {
      const fromEdge = side === 'left' ? i : cols - 1 - i
      const a = fromEdge / Math.max(1, cols - 1)
      const b = (rows - 1 - j) / Math.max(1, rows - 1) // 0 at the bottom
      const u = a * 14
      const wave = ripple * (0.055 * Math.sin(2 * Math.PI * (b * 1.7 + t * 0.16) + u * 0.85) + 0.025 * Math.sin(2 * Math.PI * (b * 3.1 + t * 0.29) - u * 0.4))
      const x = a / reach + b * slope + wave
      grid[j][i] = x >= 1 ? 0 : 4 - Math.floor(Math.max(0, x) * 4)
    }
  }
  // no lone cells: a run one cell long joins the run on its solid side, and a cell with nothing under it joins below
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < rows; j++) {
      for (let i = 1; i < cols - 1; i++) {
        if (grid[j][i] !== grid[j][i - 1] && grid[j][i] !== grid[j][i + 1]) grid[j][i] = side === 'left' ? grid[j][i - 1] : grid[j][i + 1]
      }
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) if (grid[j][i] > grid[j + 1][i]) grid[j][i] = grid[j + 1][i]
  }
  // where the strip cuts the top row to a sliver, that row repeats the one under it, so no thin lip shows at the top
  if (flushTop && rows > 1) grid[0] = grid[1].slice()
  return field(cols, rows, (i, j) => grid[j][i])
}

/**
 * A drawing as SVG rects on whole pixels, for a render that must be exact: `s` is px per logo unit, (x, y) its top
 * left corner in px, and each cell's edges are rounded once, here, so no browser rounding or blending is left to
 * chance. A see-through step is written as the one opaque colour it makes on `ground`.
 */
export function pixels(d: Drawing, s: number, x: number, y: number, ink: string, ground: string): string {
  return d.cells
    .map((c) => {
      const x0 = Math.round(x + c.x * s)
      const y0 = Math.round(y + c.y * s)
      const x1 = Math.round(x + (c.x + c.w) * s)
      const y1 = Math.round(y + (c.y + c.h) * s)
      return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c.o >= 1 ? ink : mix(ink, ground, c.o)}"/>`
    })
    .join('')
}

/** A page that is one SVG of whole-pixel shapes, w by h px, on `ground`. */
export const exact = (w: number, h: number, ground: string, shapes: string) =>
  page(w, h, ground, `<svg class="abs" style="left:0;top:0" xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${shapes}</svg>`)

/**
 * A drawing centred on a square canvas `side` px across, at n grid steps (a cell 4n by 7n px), as one drawing in the
 * logo's own units: the SVG and the PNG made from it are the same picture. For profile pictures.
 */
export function onCanvas(d: Drawing, n: number, side: number): Drawing {
  const s = (2 * n) / 3
  const w = Math.ceil(d.w * s)
  const h = Math.ceil(d.h * s)
  const dx = Math.round((side - w) / 2) / s
  const dy = Math.round((side - h) / 2) / s
  return { w: side / s, h: side / s, cells: d.cells.map((c) => ({ ...c, x: c.x + dx, y: c.y + dy })) }
}

/** A seamless tile of diagonal steps: 16 cells by 8, each row two cells along. */
export const pattern = () => {
  const seq = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 3, 3, 2, 2, 1, 1]
  return field(16, 8, (i, j) => seq[(i + 2 * j) % 16])
}

// ---------------------------------------------------------------- SVG

const r = (n: number) => Math.round(n * 1000) / 1000

export type Paint = { fill?: string; inks?: (o: number) => string; ground?: string; title?: string; px?: [number, number] }

export function svg(d: Drawing, p: Paint): string {
  const size = p.px ? ` width="${p.px[0]}" height="${p.px[1]}"` : ''
  const rects = d.cells
    .map((c) => {
      const paint = p.inks ? ` fill="${p.inks(c.o)}"` : c.o === 1 ? '' : ` opacity="${r(c.o)}"`
      return `<rect x="${r(c.x)}" y="${r(c.y)}" width="${r(c.w)}" height="${r(c.h)}"${paint}/>`
    })
    .join('')
  const ground = p.ground ? `<rect width="100%" height="100%" fill="${p.ground}"/>` : ''
  const title = p.title === '' ? '' : `<title>${p.title ?? 'Fluid'}</title>`
  const role = p.title === '' ? ' aria-hidden="true"' : ' role="img"'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(d.w)} ${r(d.h)}"${size}${role} shape-rendering="crispEdges"${p.inks ? '' : ` fill="${p.fill ?? INDIGO}"`}>${title}${ground}${rects}</svg>`
}

// ---------------------------------------------------------------- pages and renders

const FONTS = join(ROOT, 'fonts')
const geist = readFileSync(join(FONTS, 'Geist-Variable.woff2')).toString('base64')
const geistMono = readFileSync(join(FONTS, 'GeistMono-Variable.woff2')).toString('base64')

export const page = (w: number, h: number, ground: string, body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; src: url(data:font/woff2;base64,${geist}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: url(data:font/woff2;base64,${geistMono}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: ${w}px; height: ${h}px; background: ${ground}; overflow: hidden; }
body { position: relative; font-family: Geist, sans-serif; -webkit-font-smoothing: antialiased; }
svg { display: block; }
.abs { position: absolute; }
</style></head><body>${body}</body></html>`

/** The drawing at n grid steps: a cell is 4n by 7n px, so every edge lands on a whole pixel. */
export const atN = (d: Drawing, n: number) => {
  const s = (2 * n) / 3
  return { s, w: Math.ceil(d.w * s), h: Math.ceil(d.h * s) }
}
export const placed = (d: Drawing, n: number, x: number, y: number, p: Paint) => {
  const { w, h } = atN(d, n)
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${svg(d, { ...p, px: [w, h] })}</div>`
}

export type Shot = { file: string; w: number; h: number; html: string; clear?: boolean }

/** Screenshots each shot to `file` (made absolute by `path`), skipping those whose file does not contain `only`. */
export async function render(shots: Shot[], path: (file: string) => string, only?: string) {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } :
    existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  for (const s of shots) {
    if (only && !s.file.includes(only)) continue
    const f = path(s.file)
    mkdirSync(dirname(f), { recursive: true })
    const p = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1 })
    await p.setContent(s.html)
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: f, omitBackground: !!s.clear })
    await p.close()
  }
  await browser.close()
}
