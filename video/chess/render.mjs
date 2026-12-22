// Renders film/index.html, a pure function of time (window.renderAt(seconds)).
//   node render.mjs frames [SCALE]    every frame -> out/frames/ (SCALE 1 = 1920x1080)
//   node render.mjs serve [PORT]      the live preview
// SHAPE=tall draws the tall film, 1080x1920, into the same folder.
// Needs node_modules (three, playwright-core) beside the video folder or above it, a browser with WebGL on a GPU
// (CHROME_PATH), and its flags (CHROME_ARGS).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync, statSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = dirname(HERE), OUT = join(HERE, 'out');
const { chromium } = createRequire(join(ROOT, 'node_modules/x.js'))('playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer((req, res) => {
  const path = normalize(join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(ROOT + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(path).pipe(res);
});
const args = process.argv.slice(2);
await new Promise((r) => server.listen(args[0] === 'serve' ? Number(args[1] || 4180) : 0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${server.address().port}/chess/film/index.html`;
if (args[0] === 'serve') { console.log(`preview: ${PAGE}`); await new Promise(() => {}); }
const SCALE = Number(args[1] || 1), WORKERS = Number(process.env.WORKERS || 3), DIR = join(OUT, 'frames'), TALL = process.env.SHAPE === 'tall';
rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
let bad = false, done = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: [...(process.env.CHROME_ARGS || '').split(' ').filter(Boolean), '--force-color-profile=srgb', '--font-render-hinting=none'] });
  const page = await (await browser.newContext({ viewport: TALL ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: SCALE })).newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); bad = true; });
  await page.goto(`${PAGE}?mode=render${TALL ? '&shape=tall' : ''}`); await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 90000 });
  const { fps, duration } = await page.evaluate(() => window.TIMELINE), total = Math.round(duration * fps), a = process.env.FROM ? Math.round(process.env.FROM * fps) : 0, b = process.env.TO ? Math.round(process.env.TO * fps) : total;
  for (let i = a + k; i < b; i += WORKERS) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    await page.screenshot({ path: join(DIR, `f_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 96 });
    if (++done % 300 === 0) console.log(`${done}/${b - a} frames, ${(done / ((Date.now() - t0) / 1000)).toFixed(1)} a second`);
  }
  await browser.close();
}));
server.close(); console.log(`${done} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
