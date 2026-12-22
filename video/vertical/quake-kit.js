// What the upright Quake films share: the two players' screens one over the other, a highlight, the bracket as a tree.
// Same words, scores and lines as the wide films (take.js); the player's screen fills the frame (a full-height part of its
// 1920 x 1080 recording, about the crosshair), the other player's stands small under it, whole.

const M = K.models, name = (k) => M[k].name;
const A = '/vertical/out/assets/quake';
const frame = (dir, n, of) => `${A}/${dir}/${pad4(Math.max(1, Math.min(of, n)))}.jpg`;
const frameAt = (t, t0) => 1 + Math.floor((t - t0) * FPS + 1e-6);

/** The title's ground: the first highlight over the whole frame, under a veil of the sheet's indigo. */
function hookScene(parent) {
  const h = hole(parent, 'hook', 1080, 1920); h.at([0, 0, W, H]);
  el(parent, 'veil');
  return h;
}

/** How it is played: a tag, one line at a time (broken in two), the two screens whole, one over the other. */
function howScene(parent, intro, lines) {
  const top = tags(parent, TOP, [K.words.game]);
  Object.assign(top.firstChild.style, { fontSize: '40px', padding: '0 24px', height: '74px' });
  const caps = lines.map((x) => poster(parent, x.map((y) => [y]), { top: [352, 544], cap: 77, lead: 1.14, group: 'how' }));
  const duo = ['a', 'b'].map((side, i) => {
    const sc = hole(parent, 'line3', 1080, 608);
    el(sc.node, 'name', name(intro[side])).style.left = `${L}px`;
    sc.at([0, i === 0 ? 560 : 1184, 1080, 607.5]);
    return sc;
  });
  return (t, t0, starts, jobs) => {
    const n = frameAt(t, t0);
    ['a', 'b'].forEach((side, i) => jobs.push(duo[i].draw(frame(`${intro.dir}/${side}`, n, intro.frames))));
    fade(top, t, t0 + 0.15);
    caps.forEach((ls, i) => {
      const on = t >= starts[i] && (i === caps.length - 1 || t < starts[i + 1]);
      ls.forEach((ln) => { ln.style.display = on ? '' : 'none'; if (on) rise(ln, t, starts[i] + (i === 0 ? 0.2 : 0), 0.3); });
    });
  };
}

/** A highlight. Where the wide film's words stood along the bottom, they stand under the score: what the model wrote it saw,
 *  then, at the kill, the game's own line. */
function clipScene(parent) {
  const box = el(parent, 'scene clip');
  const full = hole(box, '', 1080, 1920); full.at([0, 0, W, H]);
  el(box, 'shade');
  const who = tags(box, TOP, ['', ''], 'who'); who.firstChild.classList.add('dark');
  const score = el(box, 'score', '<span class="n" data-k="na"></span><span class="p" data-k="pa"></span><span class="p" data-k="pb"></span><span class="n" data-k="nb"></span>'); score.style.top = '355px';
  const kill = tags(box, 473, [''], 'kill');
  const said = el(box, 'said'); said.style.top = '473px';
  const true_ = el(box, 'true', K.words.true); true_.style.top = '1106px';
  const pip = hole(box, 'pip', 640, 360); pip.at([65, 1194, 540, 303.75]);
  const pipWho = el(pip.node, 'name');
  return {
    box,
    draw(m, cl, n, t, t0, jobs) {
      jobs.push(full.draw(frame(`${cl.dir}/main`, n, cl.frames)), pip.draw(frame(`${cl.dir}/pip`, n, cl.frames)));
      const after = n >= cl.kill_frame, sc = after ? cl.after : cl.before;
      [['a', m.a, m.b], ['b', m.b, m.a]].forEach(([side, me, other]) => {
        find(score, `n${side}`).textContent = M[me].short; find(score, `p${side}`).textContent = sc[me];
        find(score, `n${side}`).className = `n${sc[me] > sc[other] ? ' lead' : ''}`;
      });
      who.firstChild.textContent = m.title; who.lastChild.textContent = `${name(cl.pov)}: its screen`;
      pipWho.textContent = `${M[cl.other].short}: its screen`;
      kill.firstChild.textContent = cl.line;
      kill.style.opacity = after ? clamp01((n - cl.kill_frame) / (FPS / 8)).toFixed(4) : '0';
      said.innerHTML = cl.said ? `<b>${M[cl.pov].short}</b> &rsaquo; ${cl.said}` : '';
      said.style.opacity = after ? '0' : clamp01((t - t0 - 0.15) / 0.25).toFixed(4);
    },
  };
}

/** Two names and what stands between them, a tag over them and tags under them. */
function pairScene(parent, title, lines, low, lead = 1.1) {
  const box = el(parent, 'scene');
  const top = tags(box, 300, [title]);
  const ls = poster(box, lines, { top: [390, 900], cap: 150, lead });
  const under = tags(box, 930, low);
  return { box, top, lines: ls, under };
}

// ---- the bracket --------------------------------------------------------------------------------------------------------
const FIN = K.matches.find((m) => m.id === 'final');
function tree(parent) {
  const bk = el(parent, 'bk');
  const SW = 465, SH = 84, GAP = 8, FW = 600, FX = (W - FW) / 2;
  const at = { sf1: [L, 530, SW], sf2: [L + WD - SW, 530, SW], final: [FX, 812, FW] };
  const slot = ([x, y, w], i) => { const n = el(bk, 'slot', '<span></span><b></b>'); Object.assign(n.style, { left: `${x}px`, top: `${y + i * (SH + GAP)}px`, width: `${w}px`, height: `${SH}px` }); return n; };
  const line = (x, y, w, h) => { const n = el(bk, 'ln'); Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); return n; };
  const slots = {};
  for (const m of K.matches) {
    const head = el(bk, 'head', m.title); head.style.left = `${at[m.id][0]}px`; head.style.top = `${at[m.id][1] - 46}px`;
    slots[m.id] = { head, a: slot(at[m.id], 0), b: slot(at[m.id], 1) };
  }
  // down from each semi-final, together to the middle, down to the final; and from the final to its winner
  const foot = 530 + 2 * SH + GAP, y1 = 750, c1 = L + SW / 2, c2 = W - c1, fin = 812 + 2 * SH + GAP;
  const lines = [line(c1 - 1.5, foot, 3, y1 - foot), line(c2 - 1.5, foot, 3, y1 - foot), line(c1 - 1.5, y1, W / 2 - c1 + 1.5, 3), line(W / 2, y1, c2 - W / 2 + 1.5, 3), line(W / 2 - 1.5, y1, 3, 812 - y1), line(W / 2 - 1.5, fin, 3, 30)];
  lines[3].style.transformOrigin = '100% 0';
  const champ = el(bk, 'champ', `<small>${K.words.champion}</small><div>${name(FIN.winner)}</div>`); champ.style.top = `${fin + 36}px`;
  const grow = (i, p) => { lines[i].style.transform = i === 2 || i === 3 ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`; };
  return { slots, champ, links: (p) => { [0, 1].forEach((i) => grow(i, p(0))); [2, 3].forEach((i) => grow(i, p(1))); grow(4, p(2)); }, win: (p) => grow(5, p) };
}
/** A slot: who, the score once it is known, and how it stands. */
function setSlot(n, m, who, known, shown) {
  n.firstChild.textContent = known ? name(who) : '';
  n.lastChild.textContent = shown ? String(m.score[who]) : '';
  n.className = `slot${shown ? (m.winner === who ? ' won' : ' lost') : ''}`;
}
/** A bracket's title, in two lines or one, in the same place. */
const bracketHead = (parent, parts) => poster(parent, parts.map((x) => [x]), { top: [TOP, 470], cap: parts.length === 1 ? 150 : 92 });
