// The architect's model, upright. The same scenes at the same seconds as ../model-render/film/film.js, laid out for
// 1080 x 1920: the desktop whole across the width; then the middle of Blender's window, large; the 22 views three wide;
// four of the finished pictures over the whole frame, each an upright part of its own 3840 x 2160 file; the two bars
// tall, the figure over the short one; the close in the middle band. The first picture has the hook whole.

const A = '/vertical/out/assets/model';
const HERO = K.hero;
const heroUrl = (sec) => `${A}/hero/${pad4(Math.max(1, Math.min(HERO.pictures, Math.round(sec * HERO.fps) + 1)))}.jpg`;

// ---- 1. the title; 3a. the ask; 3b. what for ------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const HOOKPIC = Q.get('hook') === 'picture';                     // one of the finished views under the title, or the plain sheet (as the wide film)
const hook = HOOKPIC ? hole(s1, '', 1080, 1920) : null;
if (hook) { hook.at([0, 0, W, H]); el(s1, 'veil').style.background = 'rgba(48, 28, 140, 0.8)'; }
nameOne(s1, TOP);
poster(s1, [...broken(STORY.line2, 'Fastest', 'GPU VMs'), ...broken(STORY.line3, 'for 3D', 'rendering.')].map((x) => [x]), { top: [446, BOT], cap: 190, lead: 1.06 });
const s3 = el(world, 'scene s3');
const t3 = poster(s3, [STORY.give[0], STORY.give[1], ...broken(STORY.give[2], 'GPU', 'sandboxes')].map((x) => [x]), { cap: 200 });
const s4 = el(world, 'scene s4');
const t4 = poster(s4, [...broken(STORY.fast1, 'to render', `${K.tiles.length} views`).map((x) => [x]), [STORY.fast2, 'box']], { cap: 232, lead: 1.18 });

// ---- 2, 5: the source desktop, one view rendered on it, and the wall it becomes ----------------------------------------
const s2 = el(world, 'scene s2');
const wallBox = el(s2, 'wallbox');
const CELL = { w: 346, h: 166, gap: 10, y0: 478 };
const ROWS = [2, 3, 3, 3, 3, 3, 3, 2];
const POS = ROWS.flatMap((n, r) => Array.from({ length: n }, (_, c) => [(W - (n * CELL.w + (n - 1) * CELL.gap)) / 2 + c * (CELL.w + CELL.gap), CELL.y0 + r * (CELL.h + CELL.gap)]));
const SRC_CELL = 9;                                       // the source keeps a cell in the middle; the copies fill the rest in order
const ORDER = POS.map((_, i) => i).filter((i) => i !== SRC_CELL);
const BAND = [0, (1080 - 1920 * CELL.h / CELL.w) / 2, 1920, 1920 * CELL.h / CELL.w];      // a tile's part of a 1920 x 1080 screen: its whole width
const tiles = K.tiles.map((k, i) => {
  const node = el(wallBox, 'tile');
  const scr = hole(node, '', 960, 540), pic = hole(node, '', 692, 332);
  scr.at([0, 0, CELL.w, CELL.h], BAND.map((v) => v / 2)); pic.at([0, 0, CELL.w, CELL.h]);
  const head = el(node, 'thead', `<b>${k.name}</b><i></i>`);
  const bar = el(node, 'tbar', '<u></u>');
  return { k, node, scr, pic, cell: k.source ? SRC_CELL : ORDER[i - 1], src: k.source, stat: head.querySelector('i'), fill: bar.querySelector('u') };
});
const main = hole(s2, 'line3', 1920, 1080);
const millions = (n) => `${(n / 1e6).toFixed(1)} million`;
const deskTags = tags(s2, TOP, ['An architect’s model in Blender', `${millions(K.triangles)} triangles`, 'One NVIDIA T4'], 'pile');
const deskLabel = el(s2, 'note', 'desktop · 1920 × 1080'); deskLabel.style.top = '606px';
const jobTags = tags(s2, TOP, [`${STORY.sandboxes} views to render · ${K.size[0]} × ${K.size[1]}`]);
const jobCap = poster(s2, broken('One GPU renders one view at a time', 'One GPU renders', 'one view at a time').map((x) => [x]), { top: [365, 612], cap: 108 });
const forkWord = el(s2, 'pline mono', '<span>fork()</span>'); forkWord.style.cssText = `top:${TOP - 8}px;font-size:112px`;
const forkTags = tags(s2, 394, ['POST /v1/sandboxes/{id}/fork', `${STORY.sandboxes - 1} copies`], 'code');
const wallHead = poster(s2, [[`${STORY.sandboxes} sandboxes, one view each`]], { top: TOP - 4, cap: 79 })[0];
const meter = el(s2, 'meter', `<div class="mt" data-k="clock"></div><div class="mbar"><u></u></div><div class="mf"><span data-k="n"></span> / ${STORY.sandboxes} views</div>`);
meter.style.top = '376px'; meter.style.gridTemplateColumns = '160px 1fr 302px';

// ---- 6. four of the finished pictures, over the whole frame ------------------------------------------------------------
const s6 = el(world, 'scene s6');
const player = hole(s6, '', 1080, 1920); player.at([0, 0, W, H]);
const playTags = tags(s6, TOP, [`${K.size[0]} × ${K.size[1]} · ${K.samples} samples`, `All ${STORY.sandboxes} done in ${span(STORY.swarmS)}`, ''], 'pile', 'ink');

// ---- 7. the race ---------------------------------------------------------------------------------------------------------
const s7 = el(world, 'scene s7');
const race = graph(s7, { floor: 1130, tall: 750, who: ['Your computer', 'Fluid Sandboxes'], small: ['one T4', `${STORY.sandboxes} T4s`],
  cap: `${STORY.sandboxes} views · ${K.size[0]} × ${K.size[1]}`, figure: [`${STORY.speedup}×`, 'faster'], long: STORY.oneGpuS, short: STORY.swarmS });

// ---- 8. what else they are for, and the price -------------------------------------------------------------------------
const s8 = el(world, 'scene s8');
const name8 = nameTwo(s8, TOP);
const o2 = el(s8, 'pline forword', '<span>for</span>'); o2.style.top = '600px';
const term = el(s8, 'pline term box', '<span></span>'); term.style.top = '772px';
const price = el(s8, 'price', `<b>${STORY.price}</b>${broken(STORY.priceOf, '/ GPU hour', 'for NVIDIA T4').map((x) => `<span>${x}</span>`).join('')}`); price.style.top = '572px';

/** Film time -> seconds since the 22 were started (K.lapse: film seconds after T.wall against run seconds). */
function runAt(t) {
  const x = t - T.wall, S = K.lapse;
  if (x <= 0) return 0;
  for (let i = 0; i < S.length - 1; i++) if (x < S[i + 1][0]) return lerp(S[i][1], S[i + 1][1], (x - S[i][0]) / (S[i + 1][0] - S[i][0]));
  return STORY.swarmS;
}

// ---- one frame ---------------------------------------------------------------------------------------------------
const R_DESK = [0, 668, 1080, 607.5], WHOLE = [0, 0, 1920, 1080];
const R_JOB = [0, 620, 1080, 1300], P_JOB = [440, 0, 1034 * 1080 / 1300, 1034];

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  // 1. the title: whole from the first picture
  s1.style.display = t < T.desk ? '' : 'none';
  if (t < T.desk && hook) jobs.push(hook.draw(`${A}/tall/${K.show[2]}.jpg`));
  // 3a. the ask, one frame
  const in3 = between(t, T.give, T.fast); s3.style.display = in3 ? '' : 'none';
  if (in3) t3.forEach((n, i) => rise(n, t, T.give + 0.08 + Math.min(i, 2) * BEAT));
  // 3b. what for, a frame of its own, held long enough to read
  const in4 = between(t, T.fast, T.job); s4.style.display = in4 ? '' : 'none';
  if (in4) { rise(t4[0], t, T.fast + 0.08); rise(t4[1], t, T.fast + 0.08); rise(t4[2], t, T.fast + 0.08 + BEAT); }

  // 2, 5: the desktop, the run on one, the fork, the wall
  const in2 = between(t, T.desk, T.give) || between(t, T.job, T.show[0]);
  s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const desk = t < T.give, job = between(t, T.job, T.fork), forked = t >= T.fork;
    const forkPic = heroUrl(HERO.job_at_s + (T.fork - T.job));
    // --- the main screen: the desktop's recording at its own speed; it moves only for its one glide into the wall
    let mo = 1;
    if (desk) { main.at(R_DESK, WHOLE); jobs.push(main.draw(heroUrl(HERO.desk_at_s + (t - T.desk)))); }
    else {
      const [cx, cy] = POS[SRC_CELL], p = forked ? prog(t, T.fork, 1.0, 'io') : 0;
      const r = mix(R_JOB, [cx, cy, CELL.w, CELL.h], p), h = lerp(P_JOB[3], BAND[3], p), w = h * r[2] / r[3];   // (never past the screen's own edge)
      main.at(r, [lerp(P_JOB[0] + P_JOB[2] / 2, 960, p) - w / 2, lerp(0, BAND[1], p), w, h]);
      if (forked) mo = 1 - clamp01((t - T.fork - 0.95) / 0.1);                                 // the middle tile takes over
      jobs.push(main.draw(job ? heroUrl(HERO.job_at_s + (t - T.job)) : forkPic));
    }
    main.node.style.opacity = mo.toFixed(4);
    // --- the desktop's labels: square tags that only fade
    deskLabel.style.opacity = desk ? '1' : '0';
    fade(deskTags, t, T.desk + 0.5, { until: T.give });
    [...deskTags.children].forEach((c, i) => { c.style.opacity = clamp01((t - T.desk - 0.5 - i * 2 * BEAT) / 0.3).toFixed(4); });
    // --- the run on one desktop
    fade(jobTags, t, T.job + 0.3, { until: T.fork + 0.15 });
    jobCap.forEach((n) => { n.style.display = job ? '' : 'none'; if (job) rise(n, t, T.job + 0.5); });
    // --- the fork
    const forking = between(t, T.fork, T.wall + 0.1);
    forkWord.style.display = forking ? '' : 'none';
    if (forking) { rise(forkWord, t, T.fork + 0.1); forkWord.style.opacity = (1 - clamp01((t - T.wall + 0.3) / 0.3)).toFixed(4); }
    fade(forkTags, t, T.fork + 0.4, { until: T.wall, out: 0.3 });
    // --- the wall
    wallBox.style.display = forked ? '' : 'none';
    const walled = t >= T.wall - 0.05;
    wallHead.style.display = walled ? '' : 'none';
    if (walled) rise(wallHead, t, T.wall);
    if (forked) {
      const s = runAt(t);
      let k = 0, n = 0;
      tiles.forEach((tl) => {
        const born = tl.src ? T.fork + 0.95 : T.copies + (k++) * 0.028;
        const [x, y] = POS[tl.cell], [cx, cy] = POS[SRC_CELL], p = tl.src ? 1 : prog(t, born, 0.8);
        tl.node.style.transform = `translate3d(${lerp(cx, x, p).toFixed(3)}px, ${lerp(cy, y, p).toFixed(3)}px, 0)`;
        tl.node.style.opacity = (tl.src ? (t >= born ? 1 : 0) : clamp01((t - born) / 0.25)).toFixed(4);
        const done = t >= T.wall && s >= tl.k.done_s;
        if (done) n++;
        tl.node.dataset.state = t < T.wall ? 'forking' : done ? 'done' : 'rendering';
        tl.stat.textContent = t < T.wall ? '' : done ? clock(tl.k.done_s) : 'rendering';
        tl.fill.style.transform = `scaleX(${(t < T.wall ? 0 : clamp01(s / tl.k.done_s)).toFixed(5)})`;
        // a copy shows what it is a copy of, the source's screen at the fork, until its own picture is written
        tl.pic.node.style.display = done ? '' : 'none';
        if (t >= born) jobs.push(done ? tl.pic.draw(`${A}/tile/${tl.k.view}.jpg`) : tl.scr.draw(forkPic));
      });
      meter.style.opacity = clamp01((t - T.wall) / 0.4).toFixed(4);
      find(meter, 'clock').textContent = clock(Math.min(s, STORY.swarmS)); find(meter, 'n').textContent = String(n);
      meter.querySelector('u').style.transform = `scaleX(${(n / STORY.sandboxes).toFixed(5)})`;
    } else meter.style.opacity = '0';
  }

  // 6. four of the finished pictures: each holds still, the next takes its place on a beat
  const in6 = between(t, T.show[0], T.race); s6.style.display = in6 ? '' : 'none';
  if (in6) {
    let i = 0; T.show.forEach((x, j) => { if (t >= x) i = j; });
    const view = K.show[i], tile = K.tiles.find((x) => x.view === view);
    jobs.push(player.draw(`${A}/tall/${view}.jpg`));
    playTags.lastChild.textContent = `${tile.name} · rendered in ${clock(tile.done_s - tile.start_s)} on one T4`;
    fade(playTags, t, T.show[0] + 0.3);
  }

  // 7. the race
  const in7 = between(t, T.race, T.outro); s7.style.display = in7 ? '' : 'none';
  if (in7) race(t, T.race, T.faster);

  // 8. what else they are for, and the price: the name holds still, what is under it changes
  const in8 = t >= T.outro; s8.style.display = in8 ? '' : 'none';
  if (in8) {
    const gone = t >= T.lockup;
    rise(name8, t, T.outro + 0.1);
    o2.style.display = gone ? 'none' : ''; if (!gone) rise(o2, t, T.terms - 0.3, 0.3);
    const i = Math.min(STORY.terms.length - 1, Math.max(0, Math.floor((t - T.terms) / BEAT)));
    term.firstChild.textContent = STORY.terms[i];
    term.style.display = !gone && t >= T.terms ? '' : 'none';
    if (!gone && t >= T.terms) rise(term, t, T.terms + i * BEAT, 0.2);
    fade(price, t, T.lockup, { dur: 0.35 });
  }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
start(() => fitTerm(term, STORY.terms));
