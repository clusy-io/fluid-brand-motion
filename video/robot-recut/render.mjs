// Renders film/index.html, which is a pure function of time (window.renderAt(seconds)).
//   node render.mjs still 1.2 6.5 11 ...   one PNG per time -> out/stills/
//   node render.mjs frames [SCALE] [A-B ..]  every frame -> out/frames/ (SCALE 1 = 1920x1080, 2 = 3840x2160); with
//                                         ranges in seconds, only those are drawn again and the rest is kept
//   node render.mjs serve [PORT]          the live preview
// Uses the Sandbox film's packages (three, playwright-core): run `npm ci` in ../fluid-sandbox/edit first.
// SHAPE=tall: the 1080x1920 film. CHROME_PATH names a browser to use; CHROME_ARGS adds flags (in a container: --no-sandbox).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = dirname(HERE), OUT = join(HERE, 'out');
const require = createRequire(join(ROOT, 'fluid-sandbox/edit/package.json'));
const { chromium } = require('playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.json': 'application/json' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path;
  try { path = normalize(join(ROOT, decodeURIComponent(url.pathname))); } catch { res.writeHead(400); res.end(); return; }
  if (!path.startsWith(ROOT + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(path));
});
const args = process.argv.slice(2), TALL = process.env.SHAPE === 'tall', VIEW = TALL ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 };
await new Promise((r) => server.listen(args[0] === 'serve' ? Number(args[1] || 4180) : 0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${server.address().port}/robot-recut/film/index.html`;
if (args[0] === 'serve') { console.log(`preview: ${PAGE}   (Ctrl-C to stop)`); await new Promise(() => {}); }

const SCALE = args[0] === 'frames' ? Number(args[1] || 1) : 1;
const launch = () => chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : []), '--force-color-profile=srgb', '--font-render-hinting=none'],
});
let failed = false;
const browser = await launch();
async function openPage(browser_ = browser) {
  const ctx = await browser_.newContext({ viewport: VIEW, deviceScaleFactor: SCALE });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`${PAGE}?mode=render${TALL ? '&shape=tall' : ''}`);
  await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 30000 }).catch(() => { failed = true; });
  if (failed) { await browser.close(); server.close(); process.exit(1); }
  return page;
}
if (args[0] === 'still') {
  const dir = join(OUT, TALL ? 'stills_tall' : 'stills'); mkdirSync(dir, { recursive: true });
  const page = await openPage();
  for (const a of args.slice(1)) {
    await page.evaluate((t) => window.renderAt(t), Number(a));
    const file = join(dir, `still_${Number(a).toFixed(2).padStart(6, '0')}.png`);
    await page.screenshot({ path: file, type: 'png' }); console.log(file);
  }
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
}
const probe = await openPage();
const { fps, duration } = await probe.evaluate(() => window.TIMELINE);
await probe.close();
const total = Math.round(duration * fps), DIR = join(OUT, TALL ? 'frames_tall' : 'frames'), WORKERS = Math.max(1, Math.min(8, parseInt(process.env.WORKERS, 10) || Math.min(4, availableParallelism())));
const only = args.slice(2).map((r) => r.split('-').map((s) => Math.round(Number(s) * fps)));
if (!only.length) rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
const list = Array.from({ length: total }, (_, i) => i).filter((i) => !only.length || only.some(([a, b]) => i >= a && i < b));
let done = 0; const started = Date.now();
await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
  const own = await launch(), page = await openPage(own);          // a browser each: one browser draws on one processor core
  for (let j = k; j < list.length; j += WORKERS) {
    const i = list[j];
    await page.evaluate((t) => window.renderAt(t), i / fps);
    await page.screenshot({ path: join(DIR, `f_${String(i).padStart(5, '0')}.png`), type: 'png' });
    if (++done % 120 === 0) console.log(`${done}/${list.length} frames  ${(done / ((Date.now() - started) / 1000)).toFixed(1)} fps`);
  }
  await own.close();
}));
await browser.close(); server.close();
console.log(`${list.length} frames -> ${DIR}`);
process.exit(failed ? 1 : 0);
