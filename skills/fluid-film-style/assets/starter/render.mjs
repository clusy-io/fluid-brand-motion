// Renders film/index.html, which is a pure function of time (window.renderAt(seconds)).
//   node render.mjs serve [PORT]            the live preview, with Play and a scrubber (add ?shape=tall, ?guides=1)
//   node render.mjs still 0 6.5 21 ...      one PNG a time -> out/stills/<wide|tall>/
//   node render.mjs frames [A-B ...]        every picture -> out/frames/<wide|tall>/; with ranges in seconds, only those again
// SHAPE=tall for 1080x1920. SCALE=2 for twice the size. WORKERS=6 for that many browsers at once.
// CHROME_PATH names a browser, CHROME_ARGS adds flags (in a container: --no-sandbox).
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const HERE = dirname(fileURLToPath(import.meta.url)), SHAPE = process.env.SHAPE === 'tall' ? 'tall' : 'wide', [WIDTH, HEIGHT] = SHAPE === 'tall' ? [1080, 1920] : [1920, 1080];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let path; try { path = normalize(join(HERE, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { res.writeHead(400).end(); return; }
  if (!path.startsWith(HERE + sep) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(readFileSync(path));
});
const [what, ...rest] = process.argv.slice(2);
await new Promise((r) => server.listen(what === 'serve' ? Number(rest[0] || 4180) : 0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${server.address().port}/film/index.html?shape=${SHAPE}`;
if (what === 'serve') { console.log(`preview: ${PAGE}   (Ctrl-C to stop)`); await new Promise(() => {}); }

let failed = false;
const launch = () => chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : []), '--force-color-profile=srgb', '--font-render-hinting=none'],
});
async function open(browser) {
  const page = await (await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: Number(process.env.SCALE || 1) })).newPage();
  page.on('pageerror', (e) => { console.error('page error:', e.message); failed = true; });
  page.on('console', (m) => { if (m.type() === 'error') { console.error('console:', m.text()); failed = true; } });
  await page.goto(`${PAGE}&mode=render`); await page.waitForFunction(() => window.OVERLAY_READY === true, null, { timeout: 30000 }).catch(() => { failed = true; });
  if (failed) { await browser.close(); server.close(); process.exit(1); }
  return page;
}
const first = await launch(), page = await open(first);
if (what === 'still') {
  const dir = join(HERE, 'out/stills', SHAPE); mkdirSync(dir, { recursive: true });
  for (const a of rest) { await page.evaluate((t) => window.renderAt(t), Number(a)); const file = join(dir, `${Number(a).toFixed(2).padStart(5, '0')}.png`); await page.screenshot({ path: file }); console.log(file); }
} else if (what === 'frames') {
  const { fps, duration } = await page.evaluate(() => window.TIMELINE), total = Math.round(duration * fps), dir = join(HERE, 'out/frames', SHAPE);
  const only = rest.map((r) => r.split('-').map((s) => Math.round(Number(s) * fps))); if (!only.length) rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const list = Array.from({ length: total }, (_, i) => i).filter((i) => !only.length || only.some(([a, b]) => i >= a && i < b)), N = Math.max(1, Number(process.env.WORKERS) || Math.min(4, availableParallelism()));
  let done = 0; const began = Date.now();
  await Promise.all(Array.from({ length: N }, async (_, k) => {                 // a browser each: one browser draws on one processor core
    const own = await launch(), p = await open(own);
    for (let j = k; j < list.length; j += N) {
      await p.evaluate((t) => window.renderAt(t), list[j] / fps); await p.screenshot({ path: join(dir, `${String(list[j]).padStart(5, '0')}.png`) });
      if (++done % 120 === 0) console.log(`${done}/${list.length} pictures, ${(done / ((Date.now() - began) / 1000)).toFixed(1)} a second`);
    }
    await own.close();
  }));
  console.log(`${list.length} pictures -> ${dir}`);
} else { console.error('serve, still or frames'); failed = true; }
await first.close(); server.close(); process.exit(failed ? 1 : 0);
