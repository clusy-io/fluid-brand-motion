// The render swarm, upright. The same scenes at the same seconds as ../render-swarm/film/film.js, laid out for 1080 x 1920:
// the desktop whole across the width with its words above it; then the middle of Blender's window, large; the nine as
// three by three, each the middle of its own desktop; the joined video over the whole frame; the two bars tall, the figure
// over the short one; the close in the middle band. The first picture has the hook whole.

const url = (pic) => `${A}/${pic}`;

// ---- 1. the title; 3a. the ask; 3b. what for ------------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const HOOKPIC = Q.get('hook') === 'picture';                     // the valley under the title, or the plain sheet (as the wide film)
const hook = HOOKPIC ? hole(s1, '', 1080, 1920) : null;
if (hook) { hook.at([0, 0, W, H]); el(s1, 'veil').style.background = 'rgba(48, 28, 140, 0.82)'; }
nameTwo(s1, TOP);
poster(s1, [...broken(STORY.line2, 'are now'), ...broken(STORY.line3, 'full GPU', 'desktops.')].map((x) => [x]), { top: [556, BOT], cap: 220, lead: 1.06 });
const s3 = el(world, 'scene s3');
const t3 = poster(s3, [STORY.give[0], STORY.give[1], ...broken(STORY.give[2], 'GPU', 'sandboxes')].map((x) => [x]));
const s4 = el(world, 'scene s4');
const t4 = poster(s4, [...broken(STORY.fast1, 'to render', 'videos').map((x) => [x]), [STORY.fast2, 'box']], { cap: 232, lead: 1.18 });

// ---- 2, 5: the source desktop, the render on it, and the wall it becomes ---------------------------------------------
const s2 = el(world, 'scene s2');
const wallBox = el(s2, 'wallbox');
const CELL = { w: 336, h: 418, gap: 12, x0: 24, y0: 612, head: 72 };
const cellXY = (c) => [CELL.x0 + (c % 3) * (CELL.w + CELL.gap), CELL.y0 + Math.floor(c / 3) * (CELL.h + CELL.gap)];
const ORDER = [0, 1, 2, 3, 5, 6, 7, 8];                   // the eight copies around the middle cell; the source keeps it
// what a tile shows of its 1920 x 1080 desktop: from the title bar to the status line, the valley in the middle
const PIC = { w: CELL.w, h: CELL.h - CELL.head }, PART = [300, 0, 1034 * PIC.w / PIC.h, 1034];
const tiles = K.tiles.map((k, i) => {
  const node = el(wallBox, 'tile');
  const sc = k.source ? hole(node, '', 1920, 1080) : hole(node, '', 960, 540);
  sc.at([0, CELL.head, PIC.w, PIC.h], k.source ? PART : PART.map((v) => v / 2));
  const head = el(node, 'thead', `<b>${k.source ? 'source' : `copy ${i + 1}`}</b><i></i><span>frames ${k.range[0]}–${k.range[1]}</span>`);
  const bar = el(node, 'tbar', '<u></u>');
  return { k, node, sc, cell: k.source ? 4 : ORDER[i], src: k.source, stat: head.querySelector('i'), fill: bar.querySelector('u') };
});
const main = hole(s2, 'line3', 1920, 1080);
const deskTags = tags(s2, TOP, ['A real Linux desktop', 'One NVIDIA T4', `Running in ${K.source_start_s.toFixed(1)} s`], 'pile');
const deskLabel = el(s2, 'note', 'desktop · 1920 × 1080'); deskLabel.style.top = '606px';
const jobTags = tags(s2, TOP, [`One video · ${STORY.frames} frames · 1080p`]);
const jobCap = poster(s2, broken('One desktop renders one frame at a time', 'One desktop renders', 'one frame at a time').map((x) => [x]), { top: [365, 612], cap: 108 });
const forkWord = el(s2, 'pline mono', '<span>fork()</span>'); forkWord.style.cssText = `top:${TOP}px;font-size:170px`;
const forkTags = tags(s2, 490, [`POST /v1/sandboxes/{id}/fork &nbsp;{ "count": ${STORY.sandboxes - 1} }`], 'code');
const wallHead = poster(s2, broken(`${STORY.sandboxes} sandboxes render it in parallel`, `${STORY.sandboxes} sandboxes render it`, 'in parallel').map((x) => [x]), { top: TOP - 6, cap: 105 });
const meter = el(s2, 'meter', `<div class="mt" data-k="clock"></div><div class="mbar"><u></u></div><div class="mf"><span data-k="n"></span> / ${STORY.frames} frames</div>`);
meter.style.top = '508px'; meter.style.gridTemplateColumns = '160px 1fr 370px';

// ---- 6. the frames joined: the finished video, over the whole frame ---------------------------------------------------
const s6 = el(world, 'scene s6');
const player = hole(s6, '', 1080, 1920); player.at([0, 0, W, H]);
tags(s6, TOP, [`Joined · ${STORY.frames} frames from ${STORY.sandboxes} sandboxes`], '', 'ink');
const playTag = s6.lastChild;
const strip = el(s6, 'strip');
const segs = K.tiles.slice().sort((a, b) => a.range[0] - b.range[0]).map((k) => {
  const n = el(strip, 'seg', `<u></u><span>${k.source ? 'source' : `copy ${K.tiles.indexOf(k) + 1}`}</span>`);
  n.style.flex = `${k.range[1] - k.range[0] + 1} 1 0`;
  return { k, n, fill: n.querySelector('u') };
});

// ---- 7. the race ---------------------------------------------------------------------------------------------------------
const s7 = el(world, 'scene s7');
const race = graph(s7, { floor: 1180, tall: 800, who: ['Your laptop', 'Fluid Sandboxes'], figure: [`${STORY.speedup}×`, 'faster'], long: STORY.laptopS, short: STORY.swarmS });

// ---- 8. what else they are for, and the price -------------------------------------------------------------------------
const s8 = el(world, 'scene s8');
const name8 = nameTwo(s8, TOP);
const o2 = el(s8, 'pline forword', '<span>for</span>'); o2.style.top = '600px';
const term = el(s8, 'pline term box', '<span></span>'); term.style.top = '772px';
const price = el(s8, 'price', `<b>${STORY.price}</b>${broken(STORY.priceOf, '/ GPU hour', 'for NVIDIA T4').map((x) => `<span>${x}</span>`).join('')}`); price.style.top = '572px';

// ---- one frame ---------------------------------------------------------------------------------------------------
const R_DESK = [0, 668, 1080, 607.5], WHOLE = [0, 0, 1920, 1080];
const R_JOB = [0, 620, 1080, 1300], P_JOB = [372, 0, 1034 * 1080 / 1300, 1034];
const ZOOM = 2.9;

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  // 1. the title: whole from the first picture
  s1.style.display = t < T.desk ? '' : 'none';
  if (t < T.desk && hook) jobs.push(hook.draw(url(`final/${pad4(Math.min(STORY.frames, 1 + Math.floor(t * FPS + 1e-6)))}.jpg`)));
  // 3a. the ask, one frame
  const in3 = between(t, T.give, T.fast); s3.style.display = in3 ? '' : 'none';
  if (in3) t3.forEach((n, i) => rise(n, t, T.give + 0.08 + Math.min(i, 2) * BEAT));
  // 3b. what for, a frame of its own, held long enough to read
  const in4 = between(t, T.fast, T.job); s4.style.display = in4 ? '' : 'none';
  if (in4) { rise(t4[0], t, T.fast + 0.08); rise(t4[1], t, T.fast + 0.08); rise(t4[2], t, T.fast + 0.08 + BEAT); }

  // 2, 5: the desktop, the render on one, the fork, the wall
  const in2 = between(t, T.desk, T.give) || between(t, T.job, T.play);
  s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const s = runAt(t), desk = t < T.give, job = between(t, T.job, T.fork), forked = t >= T.fork;
    // --- the main screen: still, but for its one glide into the wall
    let mo = 1;
    if (desk) { main.at(R_DESK, WHOLE); jobs.push(main.draw(url(DESK_PIC))); }
    else {
      const [cx, cy] = cellXY(4), p = forked ? prog(t, T.fork, 1.0, 'io') : 0;
      const r = mix(R_JOB, [cx, cy + CELL.head, PIC.w, PIC.h], p), w = 1034 * r[2] / r[3];     // (always Blender's window to its own foot)
      main.at(r, [lerp(P_JOB[0] + P_JOB[2] / 2, PART[0] + PART[2] / 2, p) - w / 2, 0, w, 1034]);
      if (forked) mo = 1 - clamp01((t - T.fork - 0.95) / 0.1);                                 // the middle tile takes over
      jobs.push(main.draw(url(jobPic(t))));
    }
    main.node.style.opacity = mo.toFixed(4);
    // --- the desktop's labels: square tags that only fade
    deskLabel.style.opacity = desk ? '1' : '0';
    fade(deskTags, t, T.desk + 0.5, { until: T.give });
    [...deskTags.children].forEach((c, i) => { c.style.opacity = clamp01((t - T.desk - 0.5 - i * 2 * BEAT) / 0.3).toFixed(4); });
    // --- the render on one desktop
    fade(jobTags, t, T.job + 0.3, { until: T.fork + 0.15 });
    jobCap.forEach((n) => { n.style.display = job ? '' : 'none'; if (job) rise(n, t, T.job + 0.5); });
    // --- the fork
    const forking = between(t, T.fork, T.wall + 0.1);
    forkWord.style.display = forking ? '' : 'none';
    if (forking) { rise(forkWord, t, T.fork + 0.1); forkWord.style.opacity = (1 - clamp01((t - T.wall + 0.3) / 0.3)).toFixed(4); }
    fade(forkTags, t, T.fork + 0.4, { until: T.wall, out: 0.3 });
    // --- the wall
    wallBox.style.display = forked ? '' : 'none';
    let zoom = '', zp = 0;
    if (forked) {
      // the frame goes into the middle desktop and comes back, once, slowly enough to follow
      if (t >= T.zoom1 && t < T.back1 + 1.0) {
        zp = t < T.back1 ? prog(t, T.zoom1, 1.1, 'io') : 1 - prog(t, T.back1, 1.0, 'io');
        const [x, y] = cellXY(4);
        zoom = `translate3d(${lerp(0, 540 - (x + CELL.w / 2) * ZOOM, zp).toFixed(3)}px, ${lerp(0, 900 - (y + CELL.h / 2) * ZOOM, zp).toFixed(3)}px, 0) scale(${lerp(1, ZOOM, zp).toFixed(5)})`;
      }
      let k = 0, n = 0;
      tiles.forEach((tl) => {
        const at = tileAt(tl.k, s); n += at.done;
        const born = tl.src ? T.fork + 0.95 : T.copies + (k++) * 0.07;
        const [x, y] = cellXY(tl.cell), [cx, cy] = cellXY(4), p = tl.src ? 1 : prog(t, born, 0.8);
        tl.node.style.transform = `translate3d(${lerp(cx, x, p).toFixed(3)}px, ${lerp(cy, y, p).toFixed(3)}px, 0)`;
        tl.node.style.opacity = (tl.src ? (t >= born ? 1 : 0) : clamp01((t - born) / 0.25)).toFixed(4);
        tl.node.dataset.state = at.state;
        tl.stat.textContent = at.state === 'done' ? `done in ${clock(tl.k.done_at_s)}` : at.state === 'rendering' ? `${at.done} / ${at.total}` : at.state;
        tl.fill.style.width = `${(100 * at.done / at.total).toFixed(2)}%`;
        if (t >= born) jobs.push(tl.sc.draw(url(at.pic)));
      });
      const ss = Math.min(STORY.swarmS, Math.max(0, s));
      meter.style.opacity = (clamp01((t - T.wall) / 0.4) * (1 - zp)).toFixed(4);
      find(meter, 'clock').textContent = clock(ss); find(meter, 'n').textContent = String(n);
      meter.querySelector('u').style.transform = `scaleX(${(n / STORY.frames).toFixed(5)})`;
    } else meter.style.opacity = '0';
    const walled = t >= T.wall - 0.05;
    wallHead.forEach((n) => { n.style.display = walled ? '' : 'none'; if (walled) { rise(n, t, T.wall); n.style.opacity = (1 - zp).toFixed(4); } });
    s2.style.transform = zoom;
  }

  // 6. the finished video
  const in6 = between(t, T.play, T.race); s6.style.display = in6 ? '' : 'none';
  if (in6) {
    const f = FINAL(t);
    jobs.push(player.draw(url(`final/${pad4(f)}.jpg`)));
    segs.forEach((sg) => { sg.fill.style.width = `${(100 * clamp01((f - sg.k.range[0] + 1) / (sg.k.range[1] - sg.k.range[0] + 1))).toFixed(2)}%`; sg.n.classList.toggle('on', f >= sg.k.range[0] && f <= sg.k.range[1]); });
    fade(playTag, t, T.play + 0.3);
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
