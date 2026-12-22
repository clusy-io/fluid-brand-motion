// One match's own film (?ep=sf1 | sf2 | final), upright: the same scenes, words and seconds as ../quake-tournament/film/episode.js.

const m = MATCH, loser = m.winner === m.a ? m.b : m.a;

// ---- 1. the title, whole from the first picture, over the match's first highlight ---------------------------------------
const s1 = el(world, 'scene s1');
const hook = hookScene(s1);
tags(s1, TOP + 20, [K.words.ep.top(m)]);
poster(s1, [[name(m.a)], ['against'], [name(m.b)]], { top: [400, BOT - 60], cap: 170, lead: 1.2 });

// ---- 2. how it is played ---------------------------------------------------------------------------------------------
const s2 = el(world, 'scene s2');
const how = howScene(s2, m.intro, [broken(K.words.ep.how[0], 'Each model sees', 'only its screen'), broken(K.words.ep.how[1], 'and plays with mouse and keys,', 'in a Fluid GPU sandbox')]);

// ---- 3. the highlights; 4. the result ----------------------------------------------------------------------------------
const s4 = el(world, 'scene s4');
const clip = clipScene(s4);
const res = pairScene(s4, m.title, [[name(m.winner)], [`${m.score[m.winner]} : ${m.score[loser]}`, 'box'], [name(loser)]], K.words.result(m), 1.16);

// ---- 5. the bracket as it stands after this match --------------------------------------------------------------------------
const s3 = el(world, 'scene s3');
const said3 = K.words.ep.bracket(m, K);
const head3 = bracketHead(s3, EP === 'final' ? broken(said3, name(m.winner), 'wins the tournament') : EP === 'sf1' ? broken(said3, name(m.winner), 'goes to the final') : [said3]);
const bk = tree(s3);
const nextTag = tags(s3, 1164, [K.words.ep.next(m)]);
const PLAYED = ['sf1', 'sf2', 'final'].slice(0, ['sf1', 'sf2', 'final'].indexOf(EP) + 1);          // the matches played by the end of this film
/** What earlier matches settled is there from the start; this match's score and what follows from it come in. */
function bracket(t, t0) {
  head3.forEach((ln) => rise(ln, t, t0 + 0.05, 0.45));
  for (const x of K.matches) {
    const fin = x.id === 'final', played = PLAYED.includes(x.id), mine = x.id === EP;
    for (const side of ['a', 'b']) {
      const from = side === 'a' ? 'sf1' : 'sf2', n = bk.slots[x.id][side];                       // a finalist is known once its semi-final is played
      setSlot(n, x, x[side], fin ? PLAYED.includes(from) : true, played && (!mine || t >= t0 + 0.5));
      n.firstChild.style.opacity = fin && EP === from ? clamp01((t - (t0 + 1.1)) / 0.3).toFixed(4) : '1';
    }
  }
  const done = EP === 'final';
  bk.links(() => 1);
  bk.win(done ? prog(t, t0 + 0.9, 0.3, 'outCubic') : 0);
  bk.champ.style.opacity = done ? clamp01((t - (t0 + 1.2)) / 0.4).toFixed(4) : '0';
  fade(nextTag, t, t0 + 1.6);
}

// ---- 6. the end ----------------------------------------------------------------------------------------------------------
const s9 = el(world, 'scene s9');
const name9 = nameOne(s9, TOP + 60);
const end1 = poster(s9, broken(K.words.end1, 'GPU sandboxes', 'for agents').map((x) => [x]), { top: 540, cap: 142 });
const end2 = poster(s9, [[K.words.end2, 'box']], { top: 910, cap: 190 })[0];

function renderAt(t) {
  const jobs = [];
  wipeAt(t);

  s1.style.display = t < T.how ? '' : 'none';
  if (t < T.how) jobs.push(hook.draw(frame(`${CLIPS[0].dir}/main`, frameAt(t, 0), CLIPS[0].frames)));

  const in2 = between(t, T.how, T.clips); s2.style.display = in2 ? '' : 'none';
  if (in2) how(t, T.how, [T.how, T.how2], jobs);

  const onClips = between(t, T.clips, T.result), onResult = between(t, T.result, T.bracket);
  s4.style.display = onClips || onResult ? '' : 'none';
  clip.box.style.display = onClips ? '' : 'none'; res.box.style.display = onResult ? '' : 'none';
  if (onClips) {
    const k = Math.min(CLIPS.length - 1, Math.floor((t - T.clips) / CLIP + 1e-6)), t0 = T.clips + k * CLIP;
    clip.draw(m, CLIPS[k], frameAt(t, t0), t, t0, jobs);
  }
  if (onResult) { fade(res.top, t, T.result + 0.1); res.lines.forEach((ln, j) => rise(ln, t, T.result + 0.12 + j * 0.14, 0.4)); fade(res.under, t, T.result + 0.6); }

  const in3 = between(t, T.bracket, T.lockup); s3.style.display = in3 ? '' : 'none';
  if (in3) bracket(t, T.bracket);

  const in9 = t >= T.lockup; s9.style.display = in9 ? '' : 'none';
  if (in9) { rise(name9, t, T.lockup + 0.1); end1.forEach((n) => rise(n, t, T.lockup + 0.3, 0.4)); rise(end2, t, T.lockup + 0.5, 0.4); }
  return Promise.all(jobs);
}
window.renderAt = renderAt;
start();
