// A saved game played back: the board after each move, from the moves alone. It knows how pieces are moved from a square
// to a square (castling, en passant, promotion), not the rules: the games were played and checked elsewhere.
const FILES = 'abcdefgh';
export const sq = (n) => FILES.indexOf(n[0]) + 8 * (Number(n[1]) - 1);          // a1 = 0, h8 = 63
export const xz = (i) => [i % 8 - 3.5, 3.5 - (i >> 3)];                          // White stands at +z
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function fromFen(fen) {
  const men = [], rows = fen.split(' ')[0].split('/');
  rows.forEach((r, k) => { let f = 0; for (const c of r) { if (/\d/.test(c)) f += Number(c); else { const up = c.toUpperCase(); men.push({ type: up, white: c === up, at: f + 8 * (7 - k) }); f++; } } });
  return men;
}
/** Every step of a game: {men before it, who moves, from, to, taken, and the men after it}. Men keep their number all game. */
export class Game {
  constructor(rec) {
    this.rec = rec;
    this.start = fromFen(rec.fen || START);
    this.men = this.start.map((m) => ({ ...m }));
    this.n = this.men.length;
    this.steps = [];
    let at = this.men.map((m) => m.at), type = this.men.map((m) => m.type);
    for (const u of rec.moves) {
      const a = sq(u), b = sq(u.slice(2)), who = at.indexOf(a), was = { at: at.slice(), type: type.slice() };
      const s = { uci: u, who, from: a, to: b, taken: at.indexOf(b), was, also: null };
      at = at.slice(); type = type.slice();
      if (type[who] === 'P' && a % 8 !== b % 8 && s.taken < 0) s.taken = at.indexOf(b + (this.men[who].white ? -8 : 8));   // en passant
      if (s.taken >= 0) at[s.taken] = -1;
      at[who] = b;
      if (type[who] === 'K' && Math.abs(a % 8 - b % 8) === 2) {                    // castling: the rook too
        const right = b > a, ra = right ? a + 3 : a - 4, rb = right ? a + 1 : a - 1, r = at.indexOf(ra);
        at[r] = rb; s.also = { who: r, from: ra, to: rb };
      }
      if (u.length > 4) type[who] = u[4].toUpperCase();
      s.now = { at, type };
      this.steps.push(s);
    }
    const last = this.steps.length ? this.steps[this.steps.length - 1].now : { at, type };
    this.last = last;
    this.loser = rec.why === 'mate' ? (rec.result === '1-0' ? false : true) : null;                                       // colour of the mated king
    this.king = this.loser === null ? -1 : this.men.findIndex((m, i) => m.type === 'K' && m.white === this.loser);
  }
  before(i) { return i <= 0 ? { at: this.men.map((m) => m.at), type: this.men.map((m) => m.type) } : i > this.steps.length ? this.last : this.steps[i - 1].now; }
}
/** The board as the model reads it: 64 words, from the far left corner, its own pieces in capitals at the bottom. */
export function asText(state, men, white) {
  const g = Array(64).fill('.');
  state.at.forEach((a, i) => { if (a >= 0) { const own = men[i].white === white, r = a >> 3, f = a % 8; g[(white ? 7 - r : r) * 8 + f] = own ? state.type[i] : state.type[i].toLowerCase(); } });
  return Array.from({ length: 8 }, (_, r) => g.slice(r * 8, r * 8 + 8).join(' '));
}
