// Renders edit/overlay/index.html to one transparent PNG per video frame, at twice the video's
// resolution (3840x2160); the final encode scales that down, which is what keeps edges and slow
// movement clean. The overlay page is a pure function of time (window.renderAt(seconds)), so frames
// can be rendered in any order, in parallel. 3D uses WebGL in Chromium.
//
//   node render_overlay.mjs            all frames, double size -> out/overlay_front/   (SCALE=1 for video size: faster)
//   node render_overlay.mjs draft      all frames, half size (fast) -> out/draft_front/
//   node render_overlay.mjs clip 25.2 40.7 out/clip_frames [fig-uptime:uptimeTimer]
//                                      one stretch at video size, optionally with one scene's figure swapped
//   node render_overlay.mjs still 31.2 44    one image per time, over that frame of the cut -> out/stills/
//   node render_overlay.mjs serve      serve the live preview at the printed address

import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, normalize, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'out');
const WORKERS = Math.max(1, Math.min(12, parseInt(process.env.WORKERS, 10) || Math.min(4, availableParallelism())));
const DRAFT = process.argv[2] === 'draft';
const CLIP = process.argv[2] === 'clip' ? { from: Number(process.argv[3]), to: Number(process.argv[4]), dir: process.argv[5], swap: process.argv[6] || '' } : null;
const SCALE = DRAFT ? 0.5 : CLIP ? 1 : Number(process.env.SCALE || 2);
// One transparent layer: title blocks, name, 3D figures, end card, subtitles.
const FRONT = join(OUT, DRAFT ? 'draft_front' : 'overlay_front');

// The page uses ES modules, which a browser will not load from file://, so serve the folder locally.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') { res.writeHead(302, { location: '/overlay/index.html' }); res.end(); return; }
  let path;
  try { path = normalize(join(HERE, decodeURIComponent(url.pathname))); }
  catch { res.writeHead(400); res.end(); return; }
  if (!path.startsWith(HERE + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
  const size = statSync(path).size, range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  const head = { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
  if (range) { // video seeking in the preview
    const a = Number(range[1]), b = range[2] ? Number(range[2]) : size - 1;
    res.writeHead(206, { ...head, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    res.end(readFileSync(path).subarray(a, b + 1));
  } else { res.writeHead(200, { ...head, 'content-length': size }); res.end(readFileSync(path)); }
});
const args = process.argv.slice(2);
// 'serve' uses a fixed port (4173, or the one given) so the address stays the same between runs
await new Promise((r) => server.listen(args[0] === 'serve' ? Number(args[1] || 4173) : 0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const PAGE = `${BASE}/overlay/index.html`;

if (args[0] === 'serve') {
  console.log(`preview: ${PAGE}   (Ctrl-C to stop)`);
  await new Promise(() => {});
}

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH }
    : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), '--force-color-profile=srgb', '--font-render-hinting=none']
});
let failed = false;

async function openPage(mode) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: SCALE });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  const swap = CLIP ? CLIP.swap : process.env.SWAP || '';   // SWAP=fig-uptime:uptimeTimer node render_overlay.mjs still ...
  await page.goto(`${PAGE}?mode=${mode}` + (swap ? `&swap=${encodeURIComponent(swap)}` : ''));
  await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 20000 }).catch(() => { failed = true; });
  if (failed) { await browser.close(); server.close(); process.exit(1); }
  if (process.env.NO_CAPTIONS === '1') await page.addStyleTag({ content: '#captions { display: none !important }' });
  if (process.env.LOGO_ONLY === '1') await page.addStyleTag({ content: '.end .title, .end .url { display: none !important }' });
  await page.evaluate(async () => {
    await Promise.all(['620 80px Geist', '500 44px "Geist Mono"'].map(f => document.fonts.load(f)));
  });
  return page;
}

if (args[0] === 'still') {
  // Quick look: the overlay at the given times, laid over the matching frame of the clean cut.
  const dir = join(OUT, 'stills');
  mkdirSync(dir, { recursive: true });
  const page = await openPage('still');
  const cut = existsSync(join(OUT, 'fluid-sandbox_cut.mov')) ? join(OUT, 'fluid-sandbox_cut.mov') : join(OUT, 'preview.mp4');
  for (const a of args.slice(1)) {
    const t = Number(a);
    let url = '';
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', cut, '-frames:v', '1', '-q:v', '2', join(dir, '_bg.jpg')], { stdio: 'ignore' });
      url = `${BASE}/out/stills/_bg.jpg?${t}`;
    } catch { /* past the end of the cut */ }
    await page.evaluate(async ([x, u]) => {
      const st = document.getElementById('stage');
      st.style.background = u ? `url("${u}") center / cover` : '#301c8c';
      if (u) await new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = u; });
      window.renderAt(x);
    }, [t, url]);
    const file = join(dir, `still_${t.toFixed(2).padStart(6, '0')}.png`);
    await page.screenshot({ path: file, type: 'png', scale: 'css' });
    console.log(file);
  }
  await browser.close(); server.close();
  process.exit(failed ? 1 : 0);
}

const probe = await openPage('render');
const { fps, duration } = await probe.evaluate(() => window.TIMELINE);
const total = Math.round(duration * fps);
await probe.close();

if (CLIP) {
  // one stretch of the timeline, everything in a single layer, frames numbered from 0
  const a = Math.ceil(CLIP.from * fps - 1e-6), b = Math.ceil(CLIP.to * fps - 1e-6);
  if (!CLIP.dir || !resolve(CLIP.dir).startsWith(OUT + sep) || !(CLIP.from >= 0 && CLIP.to > CLIP.from && CLIP.to <= duration + 1 / fps)) {
    throw new Error('Choose a valid time span and a new destination inside edit/out/.');
  }
  if (existsSync(CLIP.dir) && readdirSync(CLIP.dir).length) throw new Error('Choose an empty clip folder.');
  mkdirSync(CLIP.dir, { recursive: true });
  await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
    const page = await openPage('render');
    for (let i = a + k; i < b; i += WORKERS) {
      await page.evaluate((t) => window.renderAt(t), i / fps);
      await page.screenshot({ path: join(CLIP.dir, `f_${String(i - a).padStart(5, '0')}.png`), type: 'png', omitBackground: true });
    }
    await page.close();
  }));
  await browser.close(); server.close();
  console.log(`clip: frames ${a}..${b - 1} -> ${CLIP.dir}`);
  process.exit(failed ? 1 : 0);
}

rmSync(FRONT, { recursive: true, force: true }); mkdirSync(FRONT, { recursive: true });
const name = (dir, i) => join(dir, `f_${String(i).padStart(5, '0')}.png`);

let done = 0;
const started = Date.now();
async function worker(k) {
  const page = await openPage('render');
  for (let i = k; i < total; i += WORKERS) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    await page.screenshot({ path: name(FRONT, i), type: 'png', omitBackground: true });
    if (++done % 480 === 0) console.log(`overlay ${done}/${total} frames  ${(done / ((Date.now() - started) / 1000)).toFixed(1)} fps`);
  }
  await page.close();
}
await Promise.all(Array.from({ length: WORKERS }, (_, k) => worker(k)));
await browser.close(); server.close();
if (failed) process.exit(1);
console.log(`overlay: ${total} frames -> ${FRONT}`);
