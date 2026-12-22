// Renders one upright film, which is a pure function of time (window.renderAt(seconds)).
//   FILM=swarm|model|quake|episode [EP=sf1|sf2|final] node render.mjs still 1.2 6.5 ...   one PNG per time -> out/NAME/stills/
//   FILM=... node render.mjs frames       every frame, 1080 x 1920 -> out/NAME/frames/
//   FILM=... node render.mjs frames A B   only the frames from second A to second B, over those that are there
//   FILM=... node render.mjs serve [PORT] the live preview
// (as ../quake-tournament/render.mjs). Uses the Sandbox film's playwright-core: `npm ci` in ../fluid-sandbox/edit first.
// CHROME_PATH names a browser to use; CHROME_ARGS adds flags (in a container: --no-sandbox); QUERY adds to the address.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const { FILM, EP = '', QUERY = '' } = process.env;
if (!FILM) { console.error('FILM is not set: swarm, model, quake or episode (with EP)'); process.exit(2); }
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = dirname(HERE), OUT = join(HERE, 'out', EP ? `${FILM}-${EP}` : FILM);
const require = createRequire(join(ROOT, 'fluid-sandbox/edit/package.json'));
const { chromium } = require('playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  let path;
  try { path = normalize(join(ROOT, decodeURIComponent(url.pathname))); } catch { res.writeHead(400); res.end(); return; }
  if (!path.startsWith(ROOT + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(path));
});
const args = process.argv.slice(2);
await new Promise((r) => server.listen(args[0] === 'serve' ? Number(args[1] || 4180) : 0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${server.address().port}/vertical/${FILM}.html?${EP ? `ep=${EP}&` : ''}${QUERY ? `${QUERY}&` : ''}`;
if (args[0] === 'serve') { console.log(`preview: ${PAGE}   (Ctrl-C to stop)`); await new Promise(() => {}); }

// (each worker has a browser of its own: one browser takes every screenshot on one thread)
const launch = () => chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : []), '--force-color-profile=srgb', '--font-render-hinting=none'],
});
let failed = false;
const browsers = [], closeAll = async () => { await Promise.all(browsers.map((b) => b.close())); server.close(); };
async function openPage() {
  const browser = await launch(); browsers.push(browser);
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') { console.error('console:', m.text()); failed = true; } });
  await page.goto(`${PAGE}mode=render`);
  await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 30000 }).catch(() => { failed = true; });
  if (failed) { await closeAll(); process.exit(1); }
  return page;
}
if (args[0] === 'still') {
  const dir = join(OUT, 'stills'); mkdirSync(dir, { recursive: true });
  const page = await openPage();
  for (const a of args.slice(1)) {
    await page.evaluate((t) => window.renderAt(t), Number(a));
    const file = join(dir, `still_${Number(a).toFixed(2).padStart(6, '0')}.png`);
    await page.screenshot({ path: file, type: 'png' }); console.log(file);
  }
  await closeAll(); process.exit(failed ? 1 : 0);
}
const probe = await openPage();
const { fps, duration } = await probe.evaluate(() => window.TIMELINE);
await browsers.pop().close();
const total = Math.round(duration * fps), DIR = join(OUT, 'frames'), WORKERS = Math.max(1, Math.min(8, parseInt(process.env.WORKERS, 10) || Math.min(4, availableParallelism())));
const first = args[1] ? Math.floor(Number(args[1]) * fps) : 0, last = args[2] ? Math.min(total, Math.ceil(Number(args[2]) * fps)) : total;
if (!args[1]) rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
let done = 0; const started = Date.now();
await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
  const page = await openPage();
  for (let i = first + k; i < last; i += WORKERS) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    await page.screenshot({ path: join(DIR, `f_${String(i).padStart(5, '0')}.png`), type: 'png' });
    if (++done % 120 === 0) console.log(`${done}/${last - first} frames  ${(done / ((Date.now() - started) / 1000)).toFixed(1)} fps`);
  }
}));
await closeAll();
console.log(`${last - first} frames -> ${DIR}`);
process.exit(failed ? 1 : 0);
