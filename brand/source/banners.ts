// The banner looks build.ts renders into assets/Social (the social kit has its own layout, in social-kit.ts).
import { INDIGO, LILAC, PAPER, NIGHT, WHITE, draw, rise, fall, pool, weir, pixels, exact, onCanvas, svg, page, atN, placed, type Kind, type Drawing, type Shot } from './kit.ts'
import { ascii, gpuCard, gpuChip, gpuFleet } from './ascii.ts'

/**
 * A banner size. `text` is the side the logo and line go on, `n` the logo's grid step, `tag` and `cmd` the line's and
 * the terminal command's px. `art` is the GPU drawings' grid step (defaults to n). `line` is the words under the logo
 * (defaults to TAGLINE).
 */
export type Format = { id: string; w: number; h: number; text: 'left' | 'right'; n: number; tag: number; cmd: number; art?: number; line?: string }
export type Look = (f: Format) => { ground: string; body: string }

/** The line under the logo: the default first, then the two alternatives, by the suffix their files carry. */
export const TAGLINES = {
  platform: 'The AI Workload Platform',
  runtime: 'The Runtime for AI Workloads',
  layer: 'The AI Compute Layer',
} as const
export type Tagline = keyof typeof TAGLINES
export const TAGLINE = TAGLINES.platform

/** The logo and the line under it, as one block held to the text side (or the middle), centred down the banner. */
export function textBlock(f: Format, kind: Kind, ink: string, lineInk: string, centre = false) {
  const d = draw(kind)
  const { w, h } = atN(d, f.n)
  const gap = 2 * 7 * f.n
  const blockH = h + gap + f.tag
  const top = Math.round((f.h - blockH) / 2)
  const margin = Math.round(f.text === 'right' ? f.w * 0.07 : Math.max(f.h * 0.12, 7 * f.n * 2))
  const x = centre ? Math.round((f.w - w) / 2) : f.text === 'right' ? f.w - margin - w : margin
  const align = centre ? 'left:0;right:0;text-align:center' : f.text === 'right' ? `right:${margin}px;text-align:right` : `left:${margin}px`
  return (
    placed(d, f.n, x, top, { fill: ink }) +
    `<p class="abs" style="${align};top:${top + h + gap}px;margin:0;font-size:${f.tag}px;line-height:1;font-weight:360;letter-spacing:-0.03em;color:${lineInk};white-space:nowrap">${f.line ?? TAGLINE}</p>`
  )
}

/** The field across the whole banner, about ten cells tall, solid at the art side's bottom corner. */
export function fieldLayer(f: Format, ink: string, reach: number, slope: number, n = Math.max(2, Math.round(f.h / 70))) {
  const cw = 4 * n
  const ch = 7 * n
  const cols = Math.ceil(f.w / cw)
  const rows = Math.ceil(f.h / ch)
  const d = rise(cols, rows, f.text === 'right' ? 'left' : 'right', reach, slope)
  const top = f.h - rows * ch
  return placed(d, n, 0, top, { fill: ink, title: '' })
}

/** The first four looks: the logo centred on indigo, on the field on paper and on night, and a terminal command. */
export const LOOKS: Record<string, Look> = {
  indigo: (f) => ({ ground: INDIGO, body: textBlock(f, 'lockup', WHITE, 'rgba(255,255,255,0.72)', true) }),
  paper: (f) => ({ ground: PAPER, body: fieldLayer(f, INDIGO, 0.5, 0.45) + textBlock(f, 'lockup', INDIGO, '#5c5c5c') }),
  night: (f) => ({ ground: NIGHT, body: fieldLayer(f, LILAC, 0.5, 0.45) + textBlock(f, 'lockup', LILAC, '#a3a3a3') }),
  terminal: (f) => {
    const n = Math.max(1, f.n - 1)
    const d = draw('lockup')
    const m = Math.round(Math.max(f.h * 0.14, 28))
    const cursor = `<span style="display:inline-block;width:0.6em;height:1.05em;margin-left:0.12em;vertical-align:-0.18em;background:${LILAC}"></span>`
    const command =
      `<p class="abs" style="left:${m}px;top:${Math.round(f.h * 0.5 - f.cmd * 0.55)}px;margin:0;font-family:'Geist Mono',monospace;font-size:${f.cmd}px;line-height:1.1;letter-spacing:-0.02em;color:#ededed;white-space:nowrap">` +
      `<span style="color:#6e6e6e">$ </span><span style="color:${LILAC}">fluid</span> run train.py --chip A100${cursor}</p>`
    const url = `<p class="abs" style="right:${m}px;bottom:${Math.round(m * 0.8)}px;margin:0;font-family:'Geist Mono',monospace;font-size:${Math.round(f.cmd * 0.42)}px;line-height:1;color:#8c8c8c">fluid.sh</p>`
    return { ground: NIGHT, body: placed(d, n, m, Math.round(m * 0.8), { fill: LILAC }) + command + url }
  },
}

// ---------------------------------------------------------------- the GPU looks

/** Each ground's ink for the drawing and logo, and its quiet ink for the address. */
export const GROUNDS = {
  night: { ground: NIGHT, ink: LILAC, quiet: '#8c8c8c' },
  paper: { ground: PAPER, ink: INDIGO, quiet: '#6b6b6b' },
  indigo: { ground: INDIGO, ink: WHITE, quiet: 'rgba(255,255,255,0.62)' },
} as const
export type Ground = keyof typeof GROUNDS

export const GPUS = {
  card: (rows: number) => ascii(gpuCard(rows)),
  chip: (rows: number) => ascii(gpuChip(rows)),
  fleet: (rows: number) => {
    const g = gpuFleet(rows)
    return ascii(g.art, { ink: g.ink })
  },
} as const
export type Gpu = keyof typeof GPUS

/** The fewest rows each drawing keeps its details in: round fans, the die's cores, a package each in the row. */
const MIN_ROWS: Record<Gpu, number> = { card: 17, chip: 14, fleet: 13 }

/**
 * The tallest drawing of `gpu` at grid step n that fits in maxW by maxH px, at a finer step where none of at least
 * MIN_ROWS does at n.
 */
function fit(gpu: Gpu, n: number, maxW: number, maxH: number): { d: Drawing; n: number; w: number; h: number } {
  for (let rows = Math.floor(maxH / (7 * n)); rows >= (n > 1 ? MIN_ROWS[gpu] : 8); rows--) {
    const d = GPUS[gpu](rows)
    const s = atN(d, n)
    if (s.w <= maxW && s.h <= maxH) return { d, n, w: s.w, h: s.h }
  }
  if (n > 1) return fit(gpu, n - 1, maxW, maxH)
  throw new Error(`no ${gpu} drawing fits ${maxW}x${maxH}`)
}

/** How much of the banner's width each drawing may take: the four packages are a long row. */
const WIDTH: Record<Gpu, number> = { card: 0.62, chip: 0.62, fleet: 0.8 }

/**
 * One GPU drawn in terminal cells, about 60% of the banner's height (72% of a header's); the logo small at the top
 * left like a terminal window's title, the address at the bottom right. A post's drawing is centred; a header's keeps
 * out of its first quarter, where LinkedIn and X lay the profile photo over the bottom left.
 */
export function gpuLook(gpu: Gpu, ground: Ground): Look {
  const { ground: bg, ink, quiet } = GROUNDS[ground]
  return (f) => {
    const n = f.art ?? f.n
    const m = Math.round(Math.min(Math.max(f.h * 0.11, 22), 64))
    const lock = draw('lockup')
    const logo = atN(lock, 1)
    const header = f.h / f.w < 0.4
    let art
    let x
    if (header) {
      // a header's strip is short, so its drawing takes more of the height to keep enough rows for round fans; the
      // first quarter is wider than the logo and its margins in every header size, so the logo stays clear too
      const from = Math.round(f.w * 0.25)
      const to = f.w - 2 * m // and two margins at the right, which leaves the address room
      art = fit(gpu, n, Math.min(f.w * WIDTH[gpu], to - from), f.h * 0.72)
      x = Math.min(Math.max(Math.round((f.w - art.w) / 2), from), to - art.w)
    } else {
      const maxH = f.h * 0.6
      art = fit(gpu, n, f.w * WIDTH[gpu], maxH)
      // a drawing that would reach the logo either narrows to clear its width on both sides or shortens to pass
      // under it, whichever leaves it bigger
      const clearX = m + logo.w + m
      const clearY = m + logo.h + m / 2
      if ((f.w - art.w) / 2 < clearX && (f.h - art.h) / 2 < clearY) {
        const narrow = fit(gpu, n, Math.min(f.w * WIDTH[gpu], f.w - 2 * clearX), maxH)
        const short = fit(gpu, n, f.w * WIDTH[gpu], f.h - 2 * clearY)
        art = narrow.w * narrow.h >= short.w * short.h ? narrow : short
      }
      x = Math.round((f.w - art.w) / 2)
    }
    const y = Math.round((f.h - art.h) / 2)
    const size = Math.round(Math.min(Math.max(f.h * 0.04, 12), 22))
    const url = `<p class="abs" style="right:${m}px;bottom:${m}px;margin:0;font-family:'Geist Mono',monospace;font-size:${size}px;line-height:1;color:${quiet}">fluid.sh</p>`
    return { ground: bg, body: placed(art.d, art.n, x, y, { fill: ink, title: '' }) + placed(lock, 1, m, m, { fill: ink }) + url }
  }
}

// ---------------------------------------------------------------- the website's looks

/**
 * The looks of the website (fluid.sh, December 2026): a white ground, the waterfall of cells pouring down the right
 * side or the pool at the foot of the page, and the lockup. No words, no address: the logo and the water are the
 * whole piece. The "-text" pieces add one small line, the website's headline, and nothing else. `n` is the lockup's largest grid step at this size; a look steps it down where it would not fit.
 */
export type SiteFormat = { id: string; folder: string; label: string; w: number; h: number; n: number }
export const SITE_FORMATS: SiteFormat[] = [
  { id: 'linkedin-banner', folder: 'linkedin-profile-banner-1584x396', label: 'LinkedIn profile banner', w: 1584, h: 396, n: 3 },
  // LinkedIn's company page cover, at the size the owner gave on 5 December 2026 (the kit's older looks are 1128 by 191)
  { id: 'linkedin-cover', folder: 'linkedin-page-cover-1512x256', label: 'LinkedIn page cover', w: 1512, h: 256, n: 3 },
  { id: 'x-header', folder: 'x-header-1500x500', label: 'X header', w: 1500, h: 500, n: 3 },
  { id: 'link-card', folder: 'link-card-1200x630', label: 'Link card', w: 1200, h: 630, n: 4 },
  { id: 'linkedin-post', folder: 'linkedin-post-1200x627', label: 'LinkedIn post', w: 1200, h: 627, n: 4 },
  { id: 'x-post', folder: 'x-post-1600x900', label: 'X post', w: 1600, h: 900, n: 5 },
  { id: 'screen', folder: 'screen-1920x1080', label: 'Slide or title card', w: 1920, h: 1080, n: 6 },
]
export const SITE_LOOKS = ['waterfall', 'waterfall-text', 'waterfall-only', 'pool', 'pool-text', 'pool-only'] as const
export type SiteLook = (typeof SITE_LOOKS)[number]
/** The looks a size comes in: LinkedIn's two banners carry their words in their own layout (LINKEDIN, below). */
export const siteLooksFor = (f: SiteFormat): SiteLook[] => SITE_LOOKS.filter((l) => !(l.endsWith('-text') && f.id.startsWith('linkedin-') && isHeader(f)))
/** What a look carries besides the water: nothing, the lockup, or the lockup with the website's headline, small. */
type Carries = 'nothing' | 'logo' | 'text'

/** A header is a short strip (LinkedIn's and X's), whose lower left the profile picture covers. */
const isHeader = (f: { w: number; h: number }) => f.h / f.w < 0.4

/**
 * The website's headline as the one small line a "-text" piece carries: four tenths of the logo's letter height (a
 * letter is five cells, 35n px), light, in the site's grey, as the headline sits under the logo on fluid.sh.
 */
const SITE_LINE = TAGLINES.runtime
const lineSize = (n: number) => 14 * n
/** The line's width, near enough to lay it out: Geist at weight 360 and -0.03em sets these words 12.8 sizes wide. */
const lineWidth = (n: number) => Math.ceil(lineSize(n) * 12.8)
const lineAt = (n: number, style: string) =>
  `<p class="abs" style="${style};margin:0;font-size:${lineSize(n)}px;line-height:1;font-weight:360;letter-spacing:-0.03em;color:#5c5c5c;white-space:nowrap">${SITE_LINE}</p>`

/**
 * The waterfall down the right side, about nine cells tall, and the lockup. On a header the lockup sits between the
 * left third (the profile picture's side) and the water; elsewhere at the left margin, as on the website. The line,
 * where carried, sits under the lockup, from its left edge.
 */
function waterfall(f: SiteFormat, carries: Carries) {
  const header = isHeader(f)
  const fn = Math.max(2, Math.round(f.h / 63))
  const cw = 4 * fn
  const ch = 7 * fn
  const cols = Math.ceil((f.w * (header ? 0.34 : 0.42)) / cw)
  const rows = Math.ceil(f.h / ch)
  const d = fall(cols, rows)
  const left = f.w - cols * cw
  const top = f.h - rows * ch
  let body = placed(d, fn, left, top, { fill: INDIGO, title: '' })
  if (carries === 'nothing') return body
  const s = (2 * fn) / 3
  const lock = draw('lockup')
  const from = header ? Math.round(f.w * 0.33) : Math.round(Math.max(f.w * 0.06, 48))
  for (let n = f.n; n >= 1; n--) {
    const { w, h } = atN(lock, n)
    const gap = 7 * n
    const blockH = carries === 'text' ? h + gap + lineSize(n) : h
    const blockW = carries === 'text' ? Math.max(w, lineWidth(n)) : w
    const y = Math.round((f.h - blockH) / 2)
    // the water's left edge beside the block, a cell's height above and below it included
    let edge = f.w
    for (const c of d.cells) {
      const cy = top + c.y * s
      if (cy + c.h * s > y - ch && cy < y + blockH + ch) edge = Math.min(edge, left + c.x * s)
    }
    const room = edge - cw - from
    if (blockW > room && n > 1) continue
    const x = header ? from + Math.max(0, Math.round((room - blockW) / 2)) : from
    body += placed(lock, n, x, y, { fill: INDIGO })
    if (carries === 'text') body += lineAt(n, `left:${x}px;top:${y + h + gap}px`)
    break
  }
  return body
}

/**
 * The pool across the foot of the piece, and the lockup centred in the white above it. The line, where carried, sits
 * under the lockup; on a strip too short for that at a fair size, beside it, the two centred as one row.
 */
function poolLook(f: SiteFormat, carries: Carries) {
  // cells about a 64th of the width, finer on a short strip so the pool still has four rows for its ripples
  const pn = Math.max(2, Math.min(Math.round(f.w / 256), Math.floor((f.h * 0.44) / 28)))
  const cw = 4 * pn
  const ch = 7 * pn
  const rows = Math.max(3, Math.floor((f.h * (isHeader(f) ? 0.44 : 0.4)) / ch))
  const cols = Math.ceil(f.w / cw)
  const top = f.h - rows * ch
  let body = placed(pool(cols, rows), pn, 0, top, { fill: INDIGO, title: '' })
  if (carries === 'nothing') return body
  const lock = draw('lockup')
  const fits = top * 0.72
  for (let n = f.n; n >= 1; n--) {
    const { w, h } = atN(lock, n)
    if (carries === 'logo') {
      if (h > fits && n > 1) continue
      body += placed(lock, n, Math.round((f.w - w) / 2), Math.round((top - h) / 2), { fill: INDIGO })
      break
    }
    const size = lineSize(n)
    const gap = 7 * n
    if (h + gap + size <= fits || (n === 1 && !isHeader(f))) {
      const y = Math.round((top - (h + gap + size)) / 2)
      body += placed(lock, n, Math.round((f.w - w) / 2), y, { fill: INDIGO }) + lineAt(n, `left:0;right:0;text-align:center;top:${y + h + gap}px`)
      break
    }
    // beside the lockup: three cells of space, the line's middle on the letters' middle
    const between = 3 * 4 * n * 1.5
    const rowW = w + between + lineWidth(n)
    if ((h <= fits && rowW <= f.w * 0.62) || n === 1) {
      const x = Math.round((f.w - rowW) / 2)
      const y = Math.round((top - h) / 2)
      body += placed(lock, n, x, y, { fill: INDIGO }) + lineAt(n, `left:${Math.round(x + w + between)}px;top:${Math.round(y + (35 * n - size) / 2)}px`)
      break
    }
  }
  return body
}

export const siteShot = (file: string, f: SiteFormat, look: SiteLook): Shot => {
  const carries: Carries = look.endsWith('-only') ? 'nothing' : look.endsWith('-text') ? 'text' : 'logo'
  const body = look.startsWith('waterfall') ? waterfall(f, carries) : poolLook(f, carries)
  return { file, w: f.w, h: f.h, html: page(f.w, f.h, PAPER, body) }
}

// ---------------------------------------------------------------- LinkedIn (5 December 2026)

/**
 * LinkedIn's two banners, in the layout the owner asked for: the waterfall falls on the left (the profile picture or
 * the page's logo sits over its solid corner), the FLUID wordmark alone on the right, and under it the website's
 * headline in black, set to the letters' width. Nothing else. `n` is the wordmark's grid step and `fn` the water's,
 * both at 1x; each is rendered at 1x, 2x and 4x, every edge on a whole pixel at every scale.
 */
export type LinkedInFormat = { id: string; label: string; w: number; h: number; n: number; fn: number }
export const LINKEDIN: LinkedInFormat[] = [
  { id: 'linkedin-cover', label: 'LinkedIn page cover', w: 1512, h: 256, n: 3, fn: 3 },
  { id: 'linkedin-banner', label: 'LinkedIn profile banner', w: 1584, h: 396, n: 4, fn: 5 },
]
export const LINKEDIN_SCALES = [1, 2, 4] as const
export const linkedInFile = (f: LinkedInFormat, k: number) => `${f.id}-${f.w * k}x${f.h * k}.png`

export function linkedInShot(file: string, f: LinkedInFormat, k: number): Shot {
  const W = f.w * k
  const H = f.h * k
  // the water: the left half and a little more, twelve rows or so, solid in the bottom left corner
  const fs = (2 * f.fn * k) / 3
  const cw = 4 * f.fn * k
  const ch = 7 * f.fn * k
  const cols = Math.ceil((W * 0.54) / cw)
  const rows = Math.ceil(H / ch)
  // the strip's height is not a whole number of rows: the cut falls on the top row
  const cut = rows * ch - H
  const water = pixels(weir(cols, rows, 'left', 0.9, 0.5, 2.2, 1, cut > ch / 2), fs, 0, -cut, INDIGO, PAPER)
  // the word: its letters (35 cells by 5) end a fourteenth of the width in from the right; the drop falls outside
  const s = (2 * f.n * k) / 3
  const lettersW = 140 * f.n * k
  const lettersH = 35 * f.n * k
  const drop = Math.round(3.36 * s)
  const size = lettersW / 12.9 // the line's size: these words set this wide run the letters' width
  const cap = Math.round(size * 0.71)
  const gap = Math.round(lettersH * 0.17)
  const x = W - Math.round(W * 0.07) - lettersW
  const y = Math.round((H - (lettersH + drop + gap + cap)) / 2)
  const word = pixels(draw('word'), s, x, y, INDIGO, PAPER)
  const base = y + lettersH + drop + gap + cap
  // spacing alone stretches the line to the letters' exact width; its shapes are left as the font draws them
  const line = `<text x="${x}" y="${base}" textLength="${lettersW}" lengthAdjust="spacing" shape-rendering="auto" text-rendering="geometricPrecision" font-family="Geist, sans-serif" font-size="${size.toFixed(3)}" font-weight="420" letter-spacing="-0.01em" fill="#000000">${SITE_LINE}</text>`
  return { file, w: W, h: H, html: exact(W, H, PAPER, water + word + line) }
}

/**
 * LinkedIn's logo: a square, shown as a square with no way to zoom, so the mark fills it: about three quarters of the
 * width and six sevenths of the height (the Bookface logo's mark is under half its height). The mark as the website
 * and Bookface show it, with its drop. Indigo on white, and white on indigo.
 */
export const LINKEDIN_LOGO: [number, number][] = [[2048, 58], [1024, 29], [400, 11]]
export function linkedInLogos(dir: string): { shots: Shot[]; svgs: [string, string][] } {
  const shots: Shot[] = []
  const svgs: [string, string][] = []
  const d = draw('mark')
  for (const [ground, bg, ink] of PROFILE_GROUNDS) {
    for (const [side, n] of LINKEDIN_LOGO) {
      const s = (2 * n) / 3
      const w = Math.round(d.w * s)
      const h = Math.round(d.h * s)
      const shapes = pixels(d, s, Math.round((side - w) / 2), Math.round((side - h) / 2), ink, bg)
      shots.push({ file: `${dir}/linkedin-logo-${ground}-${side}.png`, w: side, h: side, html: exact(side, side, bg, shapes) })
    }
    const [side, n] = LINKEDIN_LOGO[0]
    svgs.push([`${dir}/linkedin-logo-${ground}.svg`, svg(onCanvas(d, n, side), { fill: ink, ground: bg, title: 'Fluid', px: [side, side] })])
  }
  return { shots, svgs }
}

// ---------------------------------------------------------------- profile pictures

/**
 * Large profile pictures: the logo centred on a 2048 px square, sized to stay whole when a site crops the square to a
 * circle and shows it big or small. The icon is the flat mark (the tile without its drop, as on the other avatars);
 * the lockup comes as one line and stacked, the stacked one reading better at small sizes. Each on white (the
 * website's ground) and on indigo. `fit` is how far the drawing's corner reaches toward the circle's edge.
 */
export const PROFILE_SIDE = 2048
export const PROFILES: { name: string; kind: Kind; n: number }[] = [
  { name: 'icon', kind: 'flat', n: 46 },
  { name: 'lockup', kind: 'lockup', n: 9 },
  { name: 'lockup-stacked', kind: 'stacked', n: 9 },
]
export const PROFILE_GROUNDS: [string, string, string][] = [
  ['white', PAPER, INDIGO],
  ['indigo', INDIGO, WHITE],
]
export function profiles(dir: string): { shots: Shot[]; svgs: [string, string][]; fits: [string, number][] } {
  const shots: Shot[] = []
  const svgs: [string, string][] = []
  const fits: [string, number][] = []
  for (const p of PROFILES) {
    const d = draw(p.kind)
    const { w, h } = atN(d, p.n)
    fits.push([p.name, Math.hypot(w / 2, h / 2) / (PROFILE_SIDE / 2)])
    for (const [ground, bg, ink] of PROFILE_GROUNDS) {
      const file = `${dir}/fluid-${p.name}-${ground}-${PROFILE_SIDE}`
      const x = Math.round((PROFILE_SIDE - w) / 2)
      const y = Math.round((PROFILE_SIDE - h) / 2)
      shots.push({ file: `${file}.png`, w: PROFILE_SIDE, h: PROFILE_SIDE, html: page(PROFILE_SIDE, PROFILE_SIDE, bg, placed(d, p.n, x, y, { fill: ink })) })
      svgs.push([`${file}.svg`, svg(onCanvas(d, p.n, PROFILE_SIDE), { fill: ink, ground: bg, title: 'Fluid', px: [PROFILE_SIDE, PROFILE_SIDE] })])
    }
  }
  return { shots, svgs, fits }
}

export const shot = (file: string, f: Format, look: Look) => {
  const { ground, body } = look(f)
  return { file, w: f.w, h: f.h, html: page(f.w, f.h, ground, body) }
}
