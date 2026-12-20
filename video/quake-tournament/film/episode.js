// One match's own film (?ep=sf1 | sf2 | final): two AI models play Quake II RTX against each other. Its title over
// real footage, how it is played, the match's highlights one after another (the game's own kill lines, the live
// score, the other player's screen in the corner), its result, the bracket as it stands after it, the name.
// Everything stated comes from take.js (the matches' records); kit.js is the machinery shared with the one-minute film.

const m = MATCH, W_ = name(m.winner), L_ = name(m.winner === m.a ? m.b : m.a);

// ---- 1. the title, over the match's first highlight ------------------------------------------------------------------
const s1 = el(world, 'scene s1');
const hook = screen(s1, 'full hook', 1920, 1080);
el(s1, 'veil');
const top1 = tag(s1, 'eptop', [K.words.ep.top(m)]);
const t1 = poster(s1, [[name(m.a)], ['against'], [name(m.b)]], { top: 300, cap: 180, width: 1500 });

// ---- 2. how it is played: the two players' screens -----------------------------------------------------------------------
const s2 = el(world, 'scene s2');
const duo = ['a', 'b'].map((side, i) => {
  const sc = screen(s2, 'duo', 960, 540);
  el(sc.node, 'who', name(m.intro[side]));
  place(sc.node, 40 + i * 940, 200, 900, 900);
  return sc;
});
const howTop = tag(s2, 'top', [K.words.game]);
const howLines = K.words.ep.how.map((x) => el(s2, 'pline cap', `<span>${x}</span>`));

// ---- 3. the highlights -------------------------------------------------------------------------------------------------
const s4 = el(world, 'scene s4');
const clipBox = el(s4, 'scene clip');
const full = screen(clipBox, 'full', 1920, 1080);
el(clipBox, 'shade');
const pip = screen(clipBox, 'pip', 640, 360);
const pipWho = el(pip.node, 'who', '');
place(pip.node, 1314, 690, 560, 560);
const stageTag = el(clipBox, 'row stage-tag', '<span class="tag dark"></span>'); stageTag.style.width = 'auto'; stageTag.style.justifyContent = 'flex-start';
const scoreBar = el(clipBox, 'score', '<span class="n" data-k="na"></span><span class="p" data-k="pa"></span><span class="p" data-k="pb"></span><span class="n" data-k="nb"></span>');
const povTag = el(clipBox, 'row pov', '<span class="tag"></span>'); povTag.style.width = 'auto'; povTag.style.justifyContent = 'flex-start';
const killTag = el(clipBox, 'kill', '<span class="tag"></span>');
const said = el(clipBox, 'said', '');
el(clipBox, 'true', K.words.true);

// ---- 4. the result -----------------------------------------------------------------------------------------------------
const resBox = el(s4, 'scene result');
const resTop = tag(resBox, 'cardtop', [m.title]);
const resLines = poster(resBox, [[W_], [`${m.score[m.winner]} : ${m.score[m.winner === m.a ? m.b : m.a]}`, 'box'], [L_]], { top: 280, cap: 170, width: 1400, lead: 1.14 });
const resLow = tag(resBox, 'cardlow', K.words.result(m));

// ---- 5. the bracket as it stands after this match --------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const bkHead = el(s3, 'pline bkhead', `<span>${K.words.ep.bracket(m, K)}</span>`);
const bk = el(s3, 'bk');
const X1 = 70, X2 = 800, XC = 1500, SW = 600, SH = 108, GAP = 14;
const Y = { sf1: 270, sf2: 690, final: 480 };
function slot(x, y) { const n = el(bk, 'slot', '<span></span><b></b>'); n.style.left = `${x}px`; n.style.top = `${y}px`; return n; }
function head(x, y, text) { const n = el(bk, 'head', text); n.style.left = `${x}px`; n.style.top = `${y - 58}px`; return n; }
function line(x, y, w, h) { const n = el(bk, 'ln'); Object.assign(n.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); return n; }
const ORDER = ['sf1', 'sf2', 'final'];
const PLAYED = ORDER.slice(0, ORDER.indexOf(EP) + 1);          // the matches played by the end of this film
const FIN = K.matches.find((x) => x.id === 'final');
const mid = (id) => Y[id] + SH + GAP / 2;
const bslots = {};
for (const x of K.matches) {
  const px = x.id === 'final' ? X2 : X1, py = Y[x.id];
  bslots[x.id] = { head: head(px, py, x.title), a: slot(px, py), b: slot(px, py + SH + GAP) };
}
[line(X1 + SW, mid('sf1') - 1.5, 65, 3), line(X1 + SW + 65 - 1.5, mid('sf1'), 3, Y.final + SH / 2 - mid('sf1')), line(X1 + SW + 65, Y.final + SH / 2 - 1.5, 65, 3),
 line(X1 + SW, mid('sf2') - 1.5, 65, 3), line(X1 + SW + 65 - 1.5, Y.final + SH + GAP + SH / 2, 3, mid('sf2') - (Y.final + SH + GAP + SH / 2)), line(X1 + SW + 65, Y.final + SH + GAP + SH / 2 - 1.5, 65, 3)];
const champLine = line(X2 + SW, mid('final') - 1.5, 76, 3);
const champ = el(bk, 'champ', `<small>${K.words.champion}</small><div>${name(FIN.winner).replace(' ', '<br>')}</div>`);
champ.style.left = `${XC}px`; champ.style.top = `${mid('final') - 96}px`;
const nextTag = tag(s3, 'bknext', [K.words.ep.next(m)]);
/** The bracket: what earlier matches settled is there from the start; this match's score and what follows from it come in. */
function bracket(t, t0) {
  rise(bkHead, t, t0 + 0.05, 0.45);
  for (const x of K.matches) {
    const s = bslots[x.id], fin = x.id === 'final', played = PLAYED.includes(x.id), mine = x.id === EP;
    for (const side of ['a', 'b']) {
      const n = s[side], who = x[side];
      // a finalist is known once its semi-final is played (the final's a comes from sf1, its b from sf2)
      const known = fin ? PLAYED.includes(side === 'a' ? 'sf1' : 'sf2') : true;
      const fresh = fin && EP === (side === 'a' ? 'sf1' : 'sf2');           // named by this very match
      n.firstChild.textContent = known ? name(who) : '';
      n.firstChild.style.opacity = fresh ? clamp01((t - (t0 + 1.1)) / 0.3).toFixed(4) : '1';
      const shown = played && (!mine || t >= t0 + 0.5);
      n.lastChild.textContent = shown ? String(x.score[who]) : '';
      n.className = `slot${shown ? (x.winner === who ? ' won' : ' lost') : ''}`;
    }
  }
  const done = EP === 'final';
  champLine.style.transform = `scaleX(${(done ? prog(t, t0 + 0.9, 0.3, 'outCubic') : 0).toFixed(4)})`;
  champ.style.opacity = done ? clamp01((t - (t0 + 1.2)) / 0.4).toFixed(4) : '0';
  fade(nextTag, t, t0 + 1.6);
}

// ---- 6. the end ----------------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = el(s9, 'nameline n8', `<span><img src="${LOCKUP}" alt=""></span>`);
const end1 = el(s9, 'pline forword', `<span>${K.words.end1}</span>`);
const end2 = el(s9, 'pline site box', `<span>${K.words.end2}</span>`);

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  s1.style.display = t < T.how ? '' : 'none';
  if (t < T.how) {
    jobs.push(hook.draw(frame(`${CLIPS[0].dir}/main`, 1 + Math.floor(t * FPS + 1e-6), CLIPS[0].frames)));
    fade(top1, t, T.title + 0.05); rise(t1[0], t, T.title + 0.1); rise(t1[1], t, T.t2); rise(t1[2], t, T.t3);
  }

  const in2 = between(t, T.how, T.clips); s2.style.display = in2 ? '' : 'none';
  if (in2) {
    const n = 1 + Math.floor((t - T.how) * FPS + 1e-6);
    jobs.push(duo[0].draw(frame(`${m.intro.dir}/a`, n, m.intro.frames)), duo[1].draw(frame(`${m.intro.dir}/b`, n, m.intro.frames)));
    fade(howTop, t, T.how + 0.15);
    const starts = [T.how, T.how2];
    howLines.forEach((ln, i) => {
      const on = t >= starts[i] && (i === howLines.length - 1 || t < starts[i + 1]);
      ln.style.display = on ? '' : 'none';
      if (on) rise(ln, t, starts[i] + (i === 0 ? 0.2 : 0), 0.3);
    });
  }

  const onClips = between(t, T.clips, T.result), onResult = between(t, T.result, T.bracket);
  s4.style.display = onClips || onResult ? '' : 'none';
  clipBox.style.display = onClips ? '' : 'none'; resBox.style.display = onResult ? '' : 'none';
  if (onClips) {
    const k = Math.min(CLIPS.length - 1, Math.floor((t - T.clips) / CLIP + 1e-6)), cl = CLIPS[k];
    const t0 = T.clips + k * CLIP, n = 1 + Math.floor((t - t0) * FPS + 1e-6);
    jobs.push(full.draw(frame(`${cl.dir}/main`, n, cl.frames)), pip.draw(frame(`${cl.dir}/pip`, n, cl.frames)));
    const after = n >= cl.kill_frame, sc = after ? cl.after : cl.before;
    find(scoreBar, 'na').textContent = M[m.a].short; find(scoreBar, 'nb').textContent = M[m.b].short;
    find(scoreBar, 'pa').textContent = sc[m.a]; find(scoreBar, 'pb').textContent = sc[m.b];
    find(scoreBar, 'na').className = `n${sc[m.a] > sc[m.b] ? ' lead' : ''}`; find(scoreBar, 'nb').className = `n${sc[m.b] > sc[m.a] ? ' lead' : ''}`;
    stageTag.firstChild.textContent = m.title;
    povTag.firstChild.textContent = `${name(cl.pov)}: its screen`;
    pipWho.textContent = `${M[cl.other].short}: its screen`;
    killTag.firstChild.textContent = cl.line;
    killTag.style.opacity = after ? clamp01((n - cl.kill_frame) / (FPS / 8)).toFixed(4) : '0';
    said.innerHTML = cl.said ? `<b>${M[cl.pov].short}</b> &rsaquo; ${cl.said}` : '';
    said.style.opacity = after ? '0' : clamp01((t - t0 - 0.15) / 0.25).toFixed(4);
  }
  if (onResult) { fade(resTop, t, T.result + 0.1); resLines.forEach((ln, j) => rise(ln, t, T.result + 0.12 + j * 0.14, 0.4)); fade(resLow, t, T.result + 0.6); }

  const in3 = between(t, T.bracket, T.lockup); s3.style.display = in3 ? '' : 'none';
  if (in3) bracket(t, T.bracket);

  const in9 = t >= T.lockup; s9.style.display = in9 ? '' : 'none';
  if (in9) { rise(name9, t, T.lockup + 0.1); rise(end1, t, T.lockup + 0.3, 0.4); rise(end2, t, T.lockup + 0.5, 0.4); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
kitPlayer();
