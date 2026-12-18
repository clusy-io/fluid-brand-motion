// Shared helpers, loaded before scenes.js.

const T = window.TIMELINE;

// The line typed out when he says "copy the command": the exact line fluid.sh gives to copy
// (landing source, shared/content.ts `line`, "Paste into Claude Code, Codex or Cursor to set up Fluid").
const COMMAND = 'set up https://fluid.sh/SKILL.md';

const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9$']+/g, ' ').trim().split(/\s+/).filter(Boolean);
const WORDS = T.words.flatMap((w) => tokens(w.w).map((tok) => ({ tok, s: w.s })));

/** Time (seconds on the edit timeline) at which `phrase` is spoken, plus `offset`.
 *  `after` limits the search to words at or after that time. Throws if the phrase is not in the edit.
 *  Phrases are matched against what the transcriber heard: "mid-run" was heard as "may run",
 *  "Git" as "kids". */
function at(phrase, offset = 0, after = -1) {
  const want = tokens(phrase);
  for (let i = 0; i + want.length <= WORDS.length; i++) {
    if (WORDS[i].s < after) continue;
    if (want.every((tok, j) => WORDS[i + j].tok === tok)) return Math.max(0, WORDS[i].s + offset);
  }
  throw new Error(`at("${phrase}"): phrase is not spoken in the edit` + (after > 0 ? ` after ${after.toFixed(1)}s` : ''));
}

// The cut is a list of pieces in timeline order. An edl segment is one piece, or several when pauses
// inside it were shortened; pieces of one segment share its id.
const pieces = (id) => {
  const list = T.segments.filter((x) => x.id === id);
  if (!list.length) throw new Error(`"${id}": no such segment in the edit`);
  return list;
};
/** Where a segment of the cut (an id from edl.json) starts on the timeline: the moment of a splice. */
const splice = (id) => pieces(id)[0].start;
/** Timeline time of a moment given as seconds inside a take: tk('price', 122.0). A moment that fell in
 *  a shortened pause maps to where the picture resumes. */
function tk(id, takeSec) {
  const list = pieces(id);
  for (const s of list) {
    if (takeSec < s.in) return s.start;
    if (s.out === undefined || takeSec <= s.out) return s.start + (takeSec - s.in);
  }
  const last = list[list.length - 1];
  return last.start + (takeSec - last.in);
}
/** A cut between him and an animation. [lo, hi] is the window, in seconds inside the take, where the
 *  cut is safe: after he has finished the line (or raised his eyes) and before his eyes drop (or he
 *  starts speaking). Inside it the cut goes on the music's nearest beat or half-beat; with no beat in
 *  the window (or no music) it goes at `want`. */
function cut(id, lo, want, hi) {
  const a = tk(id, lo), t = tk(id, want), b = tk(id, hi), m = T.music;
  if (!m) return t;
  const step = m.beat / 2, k = Math.round((t - m.beat0) / step);
  let best = t, far = Infinity;
  for (const j of [k - 2, k - 1, k, k + 1, k + 2]) {
    const beat = m.beat0 + j * step;
    if (beat >= a && beat <= b && Math.abs(beat - t) < far) { far = Math.abs(beat - t); best = beat; }
  }
  return best;
}

// ---- easing --------------------------------------------------------------------------------
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, p) => a + (b - a) * p;
const EASE = {
  lin: (p) => p,
  out: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),            // expo out, the site's reveal curve
  smooth: (p) => p * p * (3 - 2 * p),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
  in: (p) => p * p * p,
  io: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2), // quint in-out: slow, fast, slow
  back: (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2),  // settles with a small overshoot
};
/** Eased progress 0..1 of something that starts at `a` and takes `d` seconds, at time `t`. */
const prog = (t, a, d = 0.6, ease = 'out') => EASE[ease](clamp01((t - a) / d));

// ---- captions ------------------------------------------------------------------------------
// Built from the transcript words. FIXES corrects what the transcriber misheard and two verb
// agreements; everything else is what he says. Each fix replaces a run of words with another run.
const FIXES = [
  ['may run', 'mid-run'],
  ['kids,', 'Git,'],
  ['fluid .sh.', 'fluid.sh.'],
  ['hit Resume,', 'hit resume,'],
  ['pick up', 'picks up'],
  ['start from', 'starts from'],
  ['for simulation,', 'for simulations,'],
  ['24 hour caps.', '24-hour caps.'],
  ['T4 sandbox', 'T4 sandboxes.'],
];
const CAPTION_MAX_CHARS = 34;

const CAPTIONS = (() => {
  let ws = T.words.map((w) => ({ w: w.w, s: w.s, e: w.e }));
  for (const [from, to] of FIXES) {
    const a = from.split(' '), b = to.split(' ');
    for (let i = 0; i + a.length <= ws.length; i++) {
      if (!a.every((x, j) => ws[i + j].w === x)) continue;
      const s = ws[i].s, e = ws[i + a.length - 1].e;
      ws.splice(i, a.length, ...b.map((w, j) => ({ w, s: s + ((e - s) * j) / b.length, e: s + ((e - s) * (j + 1)) / b.length })));
    }
  }
  // Break into short single lines: at sentence ends, at commas once a line has some length,
  // at pauses, and before a line would run long.
  const chunks = [];
  let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  ws.forEach((w, i) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length && (len + w.w.length > CAPTION_MAX_CHARS || w.s - cur[cur.length - 1].e > 0.45)) flush();
    cur.push(w);
    const next = ws[i + 1];
    if (/[.?!]$/.test(w.w) || (/,$/.test(w.w) && len + w.w.length > 16) || !next) flush();
  });
  return chunks.map((words, i) => ({
    words,
    from: words[0].s - 0.08,
    to: Math.min(words[words.length - 1].e + 0.3, chunks[i + 1] ? chunks[i + 1][0].s - 0.08 : Infinity),
  }));
})();

// The logo is always one of the brand kit's own files (copied to overlay/brand/), never redrawn.
const LOGO = { lockupWhite: 'brand/fluid-lockup-white.svg' };
