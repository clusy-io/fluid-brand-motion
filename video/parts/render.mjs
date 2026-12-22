// Renders film/index.html, which is a pure function of time (window.renderAt(seconds)).
//   node render.mjs still 1.2 6.5 11 ...   one PNG per time -> out/stills/
//   node render.mjs frames [SCALE [FROM TO]]   every frame, or those from second FROM up to second TO -> out/frames/ (SCALE 1 = 1920x1080)
//   node render.mjs serve [PORT]          the live preview
// Uses the Sandbox film's packages (three, playwright-core): run `npm ci` in ../fluid-sandbox/edit first.
// CHROME_PATH names a browser to use; CHROME_ARGS adds flags (in a container: --no-sandbox).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// SHAPE=tall draws the upright film, 1080x1920, into out/frames-tall and out/stills-tall.
const TALL = process.env.SHAPE === 'tall', END = TALL ? '-tall' : '';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = dirname(HERE), OUT = join(HERE, 'out');
const require = createRequire(join(ROOT, 'fluid-sandbox/edit/package.json'));
const { chromium } = require('playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.json': 'application/json' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path;
  try { path = normalize(join(ROOT, decodeURIComponent(url.pathname))); } catch { res.writeHead(400); res.end(); return; }
  if (process.env.NEAR && !existsSync(path) && /\d{5}\.jpg$/.test(path) && existsSync(dirname(path))) {     // for a look before all pictures are drawn: the nearest one there is
    const want = Number(path.slice(-9, -4)), all = readdirSync(dirname(path)).filter((f) => f.endsWith('.jpg'));
    if (all.length) path = join(dirname(path), all.sort((a, b) => Math.abs(Number(a.slice(0, 5)) - want) - Math.abs(Number(b.slice(0, 5)) - want))[0]);
  }
  if (!path.startsWith(ROOT + sep) || !existsSync(path) || !statSync(path).isFile()) { console.error('not there:', url.pathname); res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(path));
});
const args = process.argv.slice(2);
await new Promise((r) => server.listen(args[0] === 'serve' ? Number(args[1] || 4180) : 0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${server.address().port}/parts/film/index.html`;
if (args[0] === 'serve') { console.log(`preview: ${PAGE}   (Ctrl-C to stop)`); await new Promise(() => {}); }

const SCALE = args[0] === 'frames' ? Number(args[1] || 1) : 1;
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : []), '--force-color-profile=srgb', '--font-render-hinting=none'],
});
let failed = false;
async function openPage() {
  const ctx = await browser.newContext({ viewport: TALL ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: SCALE });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`${PAGE}?mode=render${TALL ? '&shape=tall' : ''}`);
  await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 30000 }).catch(() => { failed = true; });
  if (failed) { await browser.close(); server.close(); process.exit(1); }
  return page;
}
if (args[0] === 'still') {
  const dir = join(OUT, `stills${END}`); mkdirSync(dir, { recursive: true });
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
const total = Math.round(duration * fps), DIR = join(OUT, `frames${END}`), WORKERS = Math.max(1, Math.min(6, parseInt(process.env.WORKERS, 10) || Math.min(4, availableParallelism())));
const FROM = args[2] ? Math.round(Number(args[2]) * fps) : 0, TO = args[3] ? Math.min(total, Math.round(Number(args[3]) * fps)) : total;
if (!args[2]) rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
let done = 0; const started = Date.now();
await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
  const page = await openPage();
  for (let i = FROM + k; i < TO; i += WORKERS) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    await page.screenshot({ path: join(DIR, `f_${String(i).padStart(5, '0')}.png`), type: 'png' });
    if (++done % 120 === 0) console.log(`${done}/${TO - FROM} frames  ${(done / ((Date.now() - started) / 1000)).toFixed(1)} fps`);
  }
  await page.close();
}));
await browser.close(); server.close();
console.log(`${total} frames -> ${DIR}`);
process.exit(failed ? 1 : 0);
