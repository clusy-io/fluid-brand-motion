// The one-minute Quake film, upright: the same scenes, words and seconds as ../quake-tournament/film/film.js.

// ---- 1. the title, whole from the first picture, over the final's first highlight -------------------------------------
const s1 = el(world, 'scene s1');
const HOOK = K.matches[K.matches.length - 1].clips[0];
const hook = hookScene(s1);
nameOne(s1, TOP);
poster(s1, [...broken(K.words.title1, 'Four AI', 'models.'), ...broken(K.words.title2, 'One Quake II', 'tournament.')].map((x) => [x]), { top: [450, BOT], cap: 182, lead: 1.06 });

// ---- 2. how it is played ---------------------------------------------------------------------------------------------
const s2 = el(world, 'scene s2');
const how = howScene(s2, K.intro, [broken(K.words.how[0], 'Every player', 'is an AI model'), broken(K.words.how[1], 'It sees its screen and answers', 'with mouse and keys'), broken(K.words.how[2], 'Real matches, played in', 'Fluid GPU sandboxes')]);

// ---- 3, 6, 8. the bracket at its three states -------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const heads = [broken(K.words.bracket[0], 'Four models,', 'three matches'), [K.words.bracket[1]], broken(K.words.bracket[2], name(FIN.winner), 'wins')].map((x) => bracketHead(s3, x));
const bk = tree(s3);
/** 0 the draw, 1 the semi-finals played, 2 all played; `t0` is when it came. */
function bracket(t, t0, state) {
  heads.forEach((ls, i) => ls.forEach((ln) => { ln.style.display = i === state ? '' : 'none'; if (i === state) rise(ln, t, t0 + 0.05, 0.45); }));
  for (const m of K.matches) {
    const s = bk.slots[m.id], fin = m.id === 'final';
    const played = fin ? state >= 2 : state >= 1, known = fin ? state >= 1 : true;
    // what was on the sheet before stays put: only what is new at this state comes in
    const showAt = state === 0 ? (fin ? t0 + 0.75 : t0 + 0.2 + (m.id === 'sf2' ? 0.2 : 0)) : t0 - 1;
    const scoreAt = state === 0 ? Infinity : (fin ? (state === 2 ? t0 + 0.45 : Infinity) : (state === 1 ? t0 + 0.4 : t0 - 1));
    for (const side of ['a', 'b']) {
      const n = s[side];
      setSlot(n, m, m[side], known, played && t >= scoreAt);
      // a finalist's name comes a moment after its semi-final's score
      n.firstChild.style.opacity = fin && state === 1 ? clamp01((t - (t0 + 0.9 + (side === 'b' ? 0.25 : 0))) / 0.3).toFixed(4) : '1';
      fade(n, t, showAt, { dur: 0.3 });
    }
    fade(s.head, t, showAt, { dur: 0.3 });
  }
  bk.links((i) => (state === 0 ? prog(t, t0 + 0.55 + i * 0.12, 0.3, 'outCubic') : 1));
  bk.win(state < 2 ? 0 : prog(t, t0 + 0.8, 0.3, 'outCubic'));
  fade(bk.champ, t, t0 + 1.1, { dur: 0.4 });
  if (state < 2) bk.champ.style.opacity = '0';
}

// ---- 4, 5, 7. a match: its card, its highlights, its result ------------------------------------------------------------
const s4 = el(world, 'scene s4');
const cards = K.matches.map((m) => pairScene(s4, m.title, [[name(m.a)], ['against'], [name(m.b)]], K.words.card(m)));
const clip = clipScene(s4);
const results = K.matches.map((m) => { const w = m.winner, l = w === m.a ? m.b : m.a; return pairScene(s4, m.title, [[name(w)], [`${m.score[w]} : ${m.score[l]}`, 'box'], [name(l)]], K.words.result(m), 1.16); });

// ---- 9. the end --------------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = nameOne(s9, TOP);
const end1 = poster(s9, broken(K.words.end1, 'GPU sandboxes', 'for agents').map((x) => [x]), { top: 462, cap: 142 });
const end2 = poster(s9, [[K.words.end2, 'box']], { top: 806, cap: 172 })[0];
const facts = tags(s9, 1052, K.words.facts, 'facts');

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  s1.style.display = t < T.how ? '' : 'none';
  if (t < T.how) jobs.push(hook.draw(frame(`${HOOK.dir}/main`, frameAt(t, 0), HOOK.frames)));

  const in2 = between(t, T.how, T.bracket); s2.style.display = in2 ? '' : 'none';
  if (in2) how(t, T.how, [T.how, T.how2, T.how3], jobs);

  const b0 = between(t, T.bracket, T.m[0].card), b1 = between(t, T.adv, T.m[2].card), b2 = between(t, T.champ, T.lockup);
  s3.style.display = b0 || b1 || b2 ? '' : 'none';
  if (b0) bracket(t, T.bracket, 0); else if (b1) bracket(t, T.adv, 1); else if (b2) bracket(t, T.champ, 2);

  let inMatch = false, inClip = false;
  K.matches.forEach((m, i) => {
    const tm = T.m[i], c = cards[i], r = results[i];
    const onCard = between(t, tm.card, tm.clips), onClips = between(t, tm.clips, tm.result), onResult = between(t, tm.result, tm.end);
    c.box.style.display = onCard ? '' : 'none'; r.box.style.display = onResult ? '' : 'none';
    if (onCard) { inMatch = true; fade(c.top, t, tm.card + 0.1); c.lines.forEach((ln, j) => rise(ln, t, tm.card + 0.12 + j * 0.12, 0.4)); fade(c.under, t, tm.card + 0.5); }
    if (onResult) { inMatch = true; fade(r.top, t, tm.result + 0.1); r.lines.forEach((ln, j) => rise(ln, t, tm.result + 0.12 + j * 0.14, 0.4)); fade(r.under, t, tm.result + 0.6); }
    if (onClips) {
      inMatch = inClip = true;
      const k = Math.min(m.clips.length - 1, Math.floor((t - tm.clips) / CLIP + 1e-6)), t0 = tm.clips + k * CLIP;
      clip.draw(m, m.clips[k], frameAt(t, t0), t, t0, jobs);
    }
  });
  clip.box.style.display = inClip ? '' : 'none';
  s4.style.display = inMatch ? '' : 'none';

  const in9 = t >= T.lockup; s9.style.display = in9 ? '' : 'none';
  if (in9) { rise(name9, t, T.lockup + 0.1); end1.forEach((n) => rise(n, t, T.lockup + 0.3, 0.4)); rise(end2, t, T.lockup + 0.5, 0.4); fade(facts, t, T.lockup + 0.9); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
start();
