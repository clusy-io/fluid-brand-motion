// Fluid's logo as cells (the owner's pick, 3 Dec 2026): the Gradient mark, ░▒▓█ across one tile of terminal cells,
// before the Shadow wordmark. Plain TypeScript with no JSX, so brand.tsx draws it on the page and
// scripts/brand-assets.ts draws the favicon's PNGs and the social card from the same cells.
//
// The grid is the wordmark's own: a cell 6 by 10.5, the drop half a cell right and a third of a cell down at 32%.

export const CW = 6
export const CH = 10.5
export const DX = CW * 0.5
export const DY = CH * 0.32
export const DROP = 0.32

/** The mark: 6 cells by 4, light at the top left to solid at the bottom right; '1' '2' '3' '#' are 30, 52, 76, 100%. */
export const GRADIENT = ['112233', '122333', '22333#', '2333##']
const INK: Record<string, number> = { '1': 0.3, '2': 0.52, '3': 0.76, '#': 1 }

/** The Shadow wordmark's letters, as src/shared/logo.tsx draws them: 35 cells by 5. */
export const WORD = [
  '███████ ██      ██    ██ ██ ██████ ',
  '██      ██      ██    ██ ██ ██   ██',
  '█████   ██      ██    ██ ██ ██   ██',
  '██      ██      ██    ██ ██ ██   ██',
  '██      ███████  ██████  ██ ██████ ',
]

export const MARK_W = 6 * CW
export const MARK_H = 4 * CH
export const WORD_W = 35 * CW
export const WORD_H = 5 * CH
export const GAP = 3 * CW

export type Cell = { x: number; y: number; w: number; h: number; o: number }

const markInk = (c: string): number | null => INK[c] ?? null
const solid = (c: string): number | null => (c === '.' || c === ' ' ? null : 1)

/** One rect a run of same-ink cells in a row, so neighbours never show a seam. */
function runs(map: string[], ox: number, oy: number, ink: (c: string) => number | null, o = 1): Cell[] {
  const out: Cell[] = []
  map.forEach((row, y) => {
    const cs = [...row]
    let x = 0
    while (x < cs.length) {
      const v = ink(cs[x])
      if (v === null) {
        x++
        continue
      }
      const start = x
      while (x < cs.length && ink(cs[x]) === v) x++
      out.push({ x: ox + start * CW, y: oy + y * CH, w: (x - start) * CW, h: CH, o: v * o })
    }
  })
  return out
}

/** The mark's cells at (ox, oy), its drop first where `drop`. The mark's light cells are see-through, so the drop is
    only the part the tile does not cover: a strip at its right and one under it. */
export function markCells(ox = 0, oy = 0, drop = true): Cell[] {
  const shade: Cell[] = drop
    ? [
        { x: ox + MARK_W, y: oy + DY, w: DX, h: MARK_H, o: DROP },
        { x: ox + DX, y: oy + MARK_H, w: MARK_W - DX, h: DY, o: DROP },
      ]
    : []
  return [...shade, ...runs(GRADIENT, ox, oy, markInk)]
}

/** The word's cells at (ox, oy), its drop first. */
export function wordCells(ox = 0, oy = 0): Cell[] {
  return [...runs(WORD, ox + DX, oy + DY, solid, DROP), ...runs(WORD, ox, oy, solid)]
}

/** Each drawing's cells and box: the mark (with or without its drop), the word, and the two together. */
export function drawing(what: 'mark' | 'flat' | 'word' | 'lockup'): { w: number; h: number; cells: Cell[] } {
  if (what === 'mark') return { w: MARK_W + DX, h: MARK_H + DY, cells: markCells() }
  if (what === 'flat') return { w: MARK_W, h: MARK_H, cells: markCells(0, 0, false) }
  if (what === 'word') return { w: WORD_W + DX, h: WORD_H + DY, cells: wordCells() }
  const wx = MARK_W + GAP
  return { w: wx + WORD_W + DX, h: WORD_H + DY, cells: [...markCells(0, (WORD_H - MARK_H) / 2), ...wordCells(wx, 0)] }
}

/** A drawing as an SVG string in `fill`, for the scripts that render PNGs. */
export function svgString(what: 'mark' | 'flat' | 'word' | 'lockup', fill: string): string {
  const d = drawing(what)
  const r = (n: number) => Math.round(n * 100) / 100
  const rects = d.cells
    .map((c) => `<rect x="${r(c.x)}" y="${r(c.y)}" width="${r(c.w)}" height="${r(c.h)}"${c.o === 1 ? '' : ` opacity="${r(c.o)}"`}/>`)
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(d.w)} ${r(d.h)}" shape-rendering="crispEdges" fill="${fill}">${rects}</svg>`
}
