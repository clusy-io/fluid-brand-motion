// Terminal characters drawn as logo cells, and the GPUs the social kit draws with them.
//
// A character is one logo cell (6 by 10.5 units, 4 by 7 pixels of 1.5). Shades and box lines are drawn as shapes, the
// way a terminal draws them, so lines join across cells and every edge lands on the pixel grid at any n of kit.atN.
import { CW, CH, type Cell } from './brand-cells.ts'
import { dot, type Drawing } from './kit.ts'

const P = 1.5 // one pixel of the cell's 4 by 7
const SHADE: Record<string, number> = { '░': 1, '▒': 2, '▓': 3 }
const TINT = [0, 0.3, 0.52, 0.76]

// Box lines: which arms leave the cell's middle (up, right, down, left).
const ARMS: Record<string, string> = {
  '─': 'rl', '│': 'ud', '┌': 'rd', '┐': 'dl', '└': 'ur', '┘': 'ul',
  '├': 'urd', '┤': 'udl', '┬': 'rdl', '┴': 'url', '┼': 'urdl', '╴': 'l', '╶': 'r', '╵': 'u', '╷': 'd',
}
// Line pixel: column 2 of the 4 (x 3 to 4.5), row 3 of the 7 (y 4.5 to 6). A middle column does not exist in an even
// width, and a line between two would fall off the pixel grid at odd n.
const LX0 = 3
const LY0 = 4.5

export type Mode = 'tint' | 'dots'

/** A drawing in characters: `rows` over an optional background of shades, `under` (a terminal cell's background). */
export type Art = { rows: string[]; under?: string[] }
export type AsciiOptions = { mode?: Mode; ink?: (i: number, j: number) => number }

/**
 * The art as cells, its background first. `ink(i, j)` scales a character's opacity (1 by default), for drawings whose
 * parts step in. Shades are tints of the ink in 'tint' mode, the terminal's dot patterns in 'dots' mode.
 */
export function ascii(art: Art, { mode = 'tint', ink = () => 1 }: AsciiOptions = {}): Drawing {
  const cols = Math.max(...art.rows.map((r) => [...r].length))
  const cells: Cell[] = []
  const add = (x: number, y: number, w: number, h: number, o: number) => {
    if (w > 0 && h > 0 && o > 0) cells.push({ x, y, w, h, o })
  }
  const layers = art.under ? [art.under, art.rows] : [art.rows]
  for (const rows of layers) rows.forEach((row, j) => {
    ;[...row].forEach((ch, i) => {
      const x = i * CW
      const y = j * CH
      const k = ink(i, j)
      if (k <= 0 || ch === ' ') return
      if (ch === '█') return add(x, y, CW, CH, k)
      if (ch === '▀') return add(x, y, CW, CH / 2, k)
      if (ch === '▄') return add(x, y + CH / 2, CW, CH / 2, k)
      if (ch === '▌') return add(x, y, CW / 2, CH, k)
      if (ch === '▐') return add(x + CW / 2, y, CW / 2, CH, k)
      if (ch === '▔') return add(x, y, CW, P, k)
      if (ch === '▁') return add(x, y + CH - P, CW, P, k)
      if (ch === '·') return add(x + LX0, y + LY0, P, P, k)
      if (ch === '▪') return add(x + P, y + 3 * P, 2 * P, 2 * P, k)
      const lvl = SHADE[ch]
      if (lvl) {
        if (mode === 'tint') return add(x, y, CW, CH, TINT[lvl] * k)
        // dots: the shade's pattern on the drawing-wide pixel grid, so neighbouring cells continue it
        for (let pj = 0; pj < 7; pj++) {
          let pi = 0
          while (pi < 4) {
            if (!dot(lvl, i * 4 + pi, j * 7 + pj)) {
              pi++
              continue
            }
            const s = pi
            while (pi < 4 && dot(lvl, i * 4 + pi, j * 7 + pj)) pi++
            add(x + s * P, y + pj * P, (pi - s) * P, P, k)
          }
        }
        return
      }
      const arms = ARMS[ch]
      if (!arms) throw new Error(`ascii: no drawing for ${JSON.stringify(ch)} at ${i},${j}`)
      // the middle pixel, then each arm out to the cell's edge
      add(x + LX0, y + LY0, P, P, k)
      if (arms.includes('u')) add(x + LX0, y, P, LY0, k)
      if (arms.includes('d')) add(x + LX0, y + LY0 + P, P, CH - LY0 - P, k)
      if (arms.includes('l')) add(x, y + LY0, LX0, P, k)
      if (arms.includes('r')) add(x + LX0 + P, y + LY0, CW - LX0 - P, P, k)
    })
  })
  return { w: cols * CW, h: art.rows.length * CH, cells }
}

// ---------------------------------------------------------------- a canvas to draw grids on

export class Grid {
  cols: number
  height: number
  rows: string[][]
  bg: string[][]
  constructor(cols: number, height: number) {
    this.cols = cols
    this.height = height
    this.rows = Array.from({ length: height }, () => Array(cols).fill(' '))
    this.bg = Array.from({ length: height }, () => Array(cols).fill(' '))
  }
  /** A shade behind the character at (i, j), as a terminal cell's background colour. */
  under(i0: number, j0: number, i1: number, j1: number, ch: string) {
    for (let j = Math.max(0, j0); j <= Math.min(this.height - 1, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(this.cols - 1, i1); i++) this.bg[j][i] = ch
  }
  set(i: number, j: number, ch: string) {
    if (i >= 0 && j >= 0 && i < this.cols && j < this.height) this.rows[j][i] = ch
  }
  get(i: number, j: number) {
    return this.rows[j]?.[i] ?? ' '
  }
  fill(i0: number, j0: number, i1: number, j1: number, ch: string) {
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.set(i, j, ch)
  }
  /** A box-line rectangle from (i0, j0) to (i1, j1), corners included. */
  box(i0: number, j0: number, i1: number, j1: number) {
    for (let i = i0 + 1; i < i1; i++) {
      this.set(i, j0, '─')
      this.set(i, j1, '─')
    }
    for (let j = j0 + 1; j < j1; j++) {
      this.set(i0, j, '│')
      this.set(i1, j, '│')
    }
    this.set(i0, j0, '┌')
    this.set(i1, j0, '┐')
    this.set(i0, j1, '└')
    this.set(i1, j1, '┘')
  }
  text() {
    return this.rows.map((r) => r.join(''))
  }
  art(): Art {
    const under = this.bg.map((r) => r.join(''))
    return under.some((r) => r.trim()) ? { rows: this.text(), under } : { rows: this.text() }
  }
}

// ---------------------------------------------------------------- the GPUs

const SHADES = ['░', '▒', '▓', '█']

/**
 * Shades a round thing into the grid: `v(dx, dy)` is its ink, 0 to 1, at a point (units from the centre, cell
 * (ci, cj)); each cell takes the mean over its 4 by 7 pixels, rounded to a step. Cells it leaves empty keep what was
 * there.
 */
function shade(g: Grid, ci: number, cj: number, reach: number, v: (dx: number, dy: number) => number) {
  const ri = Math.ceil(reach / CW) + 1
  const rj = Math.ceil(reach / CH) + 1
  for (let j = Math.floor(cj - rj); j <= Math.ceil(cj + rj); j++) {
    for (let i = Math.floor(ci - ri); i <= Math.ceil(ci + ri); i++) {
      let sum = 0
      for (let pj = 0; pj < 7; pj++)
        for (let pi = 0; pi < 4; pi++) sum += v((i - ci) * CW + (pi + 0.5) * P - CW / 2, (j - cj) * CH + (pj + 0.5) * P - CH / 2)
      const lvl = Math.round((sum / 28) * 4)
      if (lvl > 0) g.set(i, j, SHADES[lvl - 1])
    }
  }
}

export type FanStyle = 'blur' | 'solid'

/**
 * A fan seen face on, centred on cell (ci, cj) with radius `rad` in units: a solid hub and `blades` swept blades,
 * inside a thin rim. 'blur' blades fade from the leading edge back, the mark's four steps as the blur of a spinning
 * blade; 'solid' blades are flat. `disc` shades the circle the blades sweep, so a small fan still reads as round.
 */
function fan(g: Grid, ci: number, cj: number, rad: number, style: FanStyle, rim: boolean, disc: boolean, blades = 5, sweep = 1.9) {
  const hub = rad * 0.26
  const tip = rad - CW * 1.1
  const width = style === 'blur' ? 0.78 : 0.46
  shade(g, ci, cj, rad + CW, (dx, dy) => {
    const d = Math.hypot(dx, dy)
    if (d <= hub) return 1
    if (rim && d >= rad - P && d <= rad + P) return 1 // the rim
    if (d > tip) return 0
    const a = Math.atan2(dy, dx) + (d / rad) * sweep
    const t = (((a * blades) / (2 * Math.PI)) % 1 + 1) % 1 // 0 at a blade's leading edge
    const blade = t >= width ? 0 : style === 'blur' ? 1 - t / width : 1
    return disc ? Math.max(blade, 0.3) : blade // the disc: the blades' sweep as a ░ behind them
  })
}

/**
 * A graphics card face on, `rows` tall: two fans, a window onto the heatsink's fins, the bracket at the left, the slot
 * fingers under it and the power plug on top. The width follows from the height.
 */
export function gpuCard(rows = 20, style: FanStyle = 'solid', disc = true, rim = false): Art {
  const top = 1
  const bottom = rows - 3
  const left = 4
  const rad = ((bottom - top) / 2 - 0.9) * CH
  const r = Math.ceil(rad / CW)
  const f1 = left + 2 + r
  const f2 = f1 + 2 * r + 3
  const w0 = f2 + r + 4
  const fins = 7
  const right = w0 + 2 * (fins - 1) + 3
  const g = new Grid(right + 2, rows)
  // bracket: a plate standing past the card's top and bottom, its tab folded over at the top
  g.fill(1, 0, 1, rows - 1, '█')
  g.fill(1, 0, 3, 0, '▀')
  g.box(left, top, right, bottom)
  const cj = (top + bottom) / 2
  fan(g, f1, cj, rad, style, rim, disc)
  fan(g, f2, cj, rad, style, rim, disc)
  // the heatsink's fins through the shroud
  for (let k = 0; k < fins; k++) g.fill(w0 + 2 * k, top + 2, w0 + 2 * k, bottom - 2, '│')
  // slot fingers under the card, with the key notch; the power plug on top
  const span = right - left
  const f0 = left + Math.round(span * 0.09)
  const fEnd = left + Math.round(span * 0.55)
  const key = f0 + Math.round((fEnd - f0) * 0.2)
  for (let i = f0; i <= fEnd; i++) if (i !== key) g.set(i, bottom + 1, '▀')
  const plug = Math.max(4, Math.round(span * 0.11))
  g.fill(right - 4 - plug, 0, right - 4, 0, '▄')
  return g.art()
}

/**
 * A GPU package from above, `rows` tall and as wide (in units): the die's grid of cores in the middle, three memory
 * stacks either side of it on the interposer, capacitors in rows along the substrate's edge.
 */
export function gpuChip(rows = 26): Art {
  const W = Math.round((rows * CH) / CW)
  const H = rows
  const g = new Grid(W, H)
  g.box(0, 0, W - 1, H - 1)
  const j0 = Math.round(H * 0.2)
  const j1 = H - 1 - j0
  const i0 = Math.round(W * 0.09)
  const i1 = W - 1 - i0
  // capacitor rows between the edge and the interposer
  const cj = Math.round(j0 / 2)
  if (j0 >= 4) for (let i = i0; i <= i1; i += 2) {
    g.set(i, cj, '▪')
    g.set(i, H - 1 - cj, '▪')
  }
  g.fill(i0, j0, i1, j1, '░')
  // die: a grid of cores, each a half-height block, two of every three columns
  const d0 = Math.round(W * 0.33)
  const d1 = W - 1 - d0
  g.fill(d0, j0 + 1, d1, j1 - 1, '▒')
  // the cores: columns of two cells and a gap, centred so the grid starts and ends on a core; under them the die's ▒
  // is the cell's background, so a core's lower half and a gap show the die and never draw its tint twice
  const span = d1 - d0 - 1
  const cores = Math.floor((span + 1) / 3)
  const used = 3 * cores - 1
  const c0 = d0 + 1 + Math.floor((span - used) / 2)
  g.under(c0, j0 + 2, c0 + used - 1, j1 - 2, '▒')
  for (let j = j0 + 2; j <= j1 - 2; j++) for (let c = 0; c < used; c++) g.set(c0 + c, j, c % 3 === 2 ? ' ' : '▀')
  // memory stacks: three a side, one clear row between
  const inner = j1 - j0 - 1
  const stackH = Math.max(1, Math.floor((inner - 2) / 3))
  const pad = Math.floor((inner - 3 * stackH - 2) / 2)
  const gap = Math.max(1, Math.round((d0 - i0) * 0.18))
  for (let k = 0; k < 3; k++) {
    const sj = j0 + 1 + pad + k * (stackH + 1)
    g.fill(i0 + gap, sj, d0 - gap - 1, sj + stackH - 1, '▓')
    g.fill(d1 + gap + 1, sj, i1 - gap, sj + stackH - 1, '▓')
  }
  return g.art()
}

/** The mark's four steps as four GPU packages, 30, 52, 76 and 100% from the left: one workload growing across GPUs. */
export const FLEET_STEPS = [0.3, 0.52, 0.76, 1]
export function gpuFleet(rows = 14, gapCols = 4): { art: Art; ink: (i: number, j: number) => number } {
  const one = gpuChip(rows)
  const w = [...one.rows[0]].length
  const row = (lines: string[]) => lines.map((r) => FLEET_STEPS.map(() => r).join(' '.repeat(gapCols)))
  return {
    art: { rows: row(one.rows), under: one.under && row(one.under) },
    ink: (i) => FLEET_STEPS[Math.min(3, Math.floor(i / (w + gapCols)))],
  }
}
