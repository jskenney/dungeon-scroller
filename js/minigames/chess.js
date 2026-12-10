// Chess: the full rules, and an opponent to play against. No drawing.
//
// Squares are numbered 0 to 63 from a8 (0) along each rank to h1 (63), so a
// square's file is `sq & 7` and its rank from the top is `sq >> 3`. Pieces are
// letters as in chess notation: upper case for White, lower case for Black
// (P N B R Q K), and null for an empty square.
// A move is { from, to, piece, captured?, promotion?, castle?: 'K' | 'Q', enPassant?: true }.

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export const isWhite = piece => piece !== null && piece === piece.toUpperCase();
export const squareName = sq => 'abcdefgh'[sq & 7] + (8 - (sq >> 3));
const colourOf = piece => (isWhite(piece) ? 'w' : 'b');

export class Chess {
  /** @param {string} [fen]  a position in Forsyth–Edwards notation; the starting position if left out */
  constructor(fen = START) { this.load(fen); }

  load(fen) {
    const [placement, turn = 'w', castling = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
    this.board = new Array(64).fill(null);
    let sq = 0;
    for (const ch of placement) {
      if (ch === '/') continue;
      if (/\d/.test(ch)) sq += Number(ch); else this.board[sq++] = ch;
    }
    this.turn = turn;                               // 'w' or 'b': whose move it is
    this.castling = castling === '-' ? '' : castling;   // which of K Q k q are still possible
    this.ep = ep === '-' ? -1 : 'abcdefgh'.indexOf(ep[0]) + (8 - Number(ep[1])) * 8;   // square a pawn may be taken on in passing
    this.halfmoves = Number(half);                  // moves since a capture or pawn move, for the fifty-move rule
    this.fullmoves = Number(full);
    this.undoStack = [];
    this.seen = [this.key()];                       // positions reached, for the repetition rule
    return this;
  }

  fen() {
    let out = '';
    for (let rank = 0; rank < 8; rank++) {
      let empty = 0;
      for (let file = 0; file < 8; file++) {
        const piece = this.board[rank * 8 + file];
        if (!piece) { empty++; continue; }
        if (empty) { out += empty; empty = 0; }
        out += piece;
      }
      if (empty) out += empty;
      if (rank < 7) out += '/';
    }
    return `${out} ${this.turn} ${this.castling || '-'} ${this.ep < 0 ? '-' : squareName(this.ep)} ${this.halfmoves} ${this.fullmoves}`;
  }

  /** What makes two positions the same for the repetition rule: the pieces, whose move, castling and en passant. */
  key() { return this.fen().split(' ').slice(0, 4).join(' '); }

  kingSquare(colour) { return this.board.indexOf(colour === 'w' ? 'K' : 'k'); }

  /** Is this square attacked by any piece of the given colour? */
  attacked(sq, by) {
    const b = this.board, file = sq & 7, rank = sq >> 3, white = by === 'w';
    const at = (f, r) => (f < 0 || f > 7 || r < 0 || r > 7 ? undefined : b[r * 8 + f]);
    // Pawns attack diagonally forward, so look one rank back toward the attacker.
    const pawnRank = rank + (white ? 1 : -1), pawn = white ? 'P' : 'p';
    if (at(file - 1, pawnRank) === pawn || at(file + 1, pawnRank) === pawn) return true;
    const knight = white ? 'N' : 'n', king = white ? 'K' : 'k';
    for (const [df, dr] of KNIGHT) if (at(file + df, rank + dr) === knight) return true;
    for (const [df, dr] of KING) if (at(file + df, rank + dr) === king) return true;
    const slides = (dirs, a, c) => {
      for (const [df, dr] of dirs) {
        let f = file + df, r = rank + dr;
        while (f >= 0 && f < 8 && r >= 0 && r < 8) {
          const piece = b[r * 8 + f];
          if (piece) { if (piece === a || piece === c) return true; break; }
          f += df; r += dr;
        }
      }
      return false;
    };
    return slides(ROOK, white ? 'R' : 'r', white ? 'Q' : 'q') || slides(BISHOP, white ? 'B' : 'b', white ? 'Q' : 'q');
  }

  inCheck(colour = this.turn) { return this.attacked(this.kingSquare(colour), colour === 'w' ? 'b' : 'w'); }

  /** Every move the pieces can make, without yet asking whether it leaves the mover's own king in check. */
  pseudoMoves(capturesOnly = false) {
    const b = this.board, white = this.turn === 'w', moves = [];
    const mine = piece => piece !== null && isWhite(piece) === white;
    const add = (from, to, extra) => {
      const captured = b[to];
      if (capturesOnly && !captured && !extra?.enPassant && !extra?.promotion) return;
      moves.push({ from, to, piece: b[from], ...(captured && { captured }), ...extra });
    };
    for (let from = 0; from < 64; from++) {
      const piece = b[from];
      if (!mine(piece)) continue;
      const file = from & 7, rank = from >> 3, kind = piece.toUpperCase();
      if (kind === 'P') {
        const dir = white ? -1 : 1, startRank = white ? 6 : 1, lastRank = white ? 0 : 7, r1 = rank + dir;
        const push = (to, extra) => {
          if ((to >> 3) === lastRank) for (const p of ['Q', 'R', 'B', 'N']) add(from, to, { ...extra, promotion: white ? p : p.toLowerCase() });
          else add(from, to, extra);
        };
        if (r1 >= 0 && r1 < 8) {
          if (!b[r1 * 8 + file]) {
            push(r1 * 8 + file);
            const r2 = rank + 2 * dir;
            if (rank === startRank && !b[r2 * 8 + file] && !capturesOnly) add(from, r2 * 8 + file, { double: true });
          }
          for (const df of [-1, 1]) {
            const f = file + df;
            if (f < 0 || f > 7) continue;
            const to = r1 * 8 + f;
            if (b[to] && !mine(b[to])) push(to);
            else if (to === this.ep) add(from, to, { enPassant: true, captured: white ? 'p' : 'P' });
          }
        }
      } else if (kind === 'N' || kind === 'K') {
        for (const [df, dr] of kind === 'N' ? KNIGHT : KING) {
          const f = file + df, r = rank + dr;
          if (f < 0 || f > 7 || r < 0 || r > 7) continue;
          if (!mine(b[r * 8 + f])) add(from, r * 8 + f);
        }
        if (kind === 'K' && !capturesOnly) {
          // Castling: king and rook unmoved, nothing between them, and the king not in, through or into check.
          const home = white ? 60 : 4, them = white ? 'b' : 'w';
          if (from === home && !this.attacked(home, them)) {
            if (this.castling.includes(white ? 'K' : 'k') && !b[home + 1] && !b[home + 2] && b[home + 3] === (white ? 'R' : 'r')
              && !this.attacked(home + 1, them) && !this.attacked(home + 2, them)) add(from, home + 2, { castle: 'K' });
            if (this.castling.includes(white ? 'Q' : 'q') && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (white ? 'R' : 'r')
              && !this.attacked(home - 1, them) && !this.attacked(home - 2, them)) add(from, home - 2, { castle: 'Q' });
          }
        }
      } else {
        const dirs = kind === 'R' ? ROOK : kind === 'B' ? BISHOP : [...ROOK, ...BISHOP];
        for (const [df, dr] of dirs) {
          let f = file + df, r = rank + dr;
          while (f >= 0 && f < 8 && r >= 0 && r < 8) {
            const to = r * 8 + f;
            if (b[to]) { if (!mine(b[to])) add(from, to); break; }
            add(from, to);
            f += df; r += dr;
          }
        }
      }
    }
    return moves;
  }

  /** The moves that are allowed in this position. */
  moves(capturesOnly = false) {
    const mover = this.turn, legal = [];
    for (const move of this.pseudoMoves(capturesOnly)) {
      this.apply(move);
      if (!this.inCheck(mover)) legal.push(move);
      this.retract();
    }
    return legal;
  }

  /** Make a move without checking it is legal, remembering how to take it back. */
  apply(move) {
    const b = this.board, white = this.turn === 'w';
    this.undoStack.push({ move, castling: this.castling, ep: this.ep, halfmoves: this.halfmoves });
    b[move.to] = move.promotion ?? move.piece;
    b[move.from] = null;
    if (move.enPassant) b[move.to + (white ? 8 : -8)] = null;
    if (move.castle === 'K') { b[move.to - 1] = b[move.to + 1]; b[move.to + 1] = null; }
    if (move.castle === 'Q') { b[move.to + 1] = b[move.to - 2]; b[move.to - 2] = null; }
    // Castling is lost when the king moves, or a rook moves from or is taken on its corner.
    let rights = this.castling;
    if (rights) {
      if (move.piece === 'K') rights = rights.replace(/[KQ]/g, '');
      if (move.piece === 'k') rights = rights.replace(/[kq]/g, '');
      for (const sq of [move.from, move.to]) {
        if (sq === 63) rights = rights.replace('K', '');
        if (sq === 56) rights = rights.replace('Q', '');
        if (sq === 7) rights = rights.replace('k', '');
        if (sq === 0) rights = rights.replace('q', '');
      }
      this.castling = rights;
    }
    this.ep = move.double ? (move.from + move.to) / 2 : -1;
    this.halfmoves = move.captured || move.piece.toUpperCase() === 'P' ? 0 : this.halfmoves + 1;
    if (!white) this.fullmoves++;
    this.turn = white ? 'b' : 'w';
  }

  /** Take back the last move made with apply(). */
  retract() {
    const { move, castling, ep, halfmoves } = this.undoStack.pop(), b = this.board;
    this.turn = this.turn === 'w' ? 'b' : 'w';
    const white = this.turn === 'w';
    if (!white) this.fullmoves--;
    b[move.from] = move.piece;
    b[move.to] = move.enPassant ? null : (move.captured ?? null);
    if (move.enPassant) b[move.to + (white ? 8 : -8)] = move.captured;
    if (move.castle === 'K') { b[move.to + 1] = b[move.to - 1]; b[move.to - 1] = null; }
    if (move.castle === 'Q') { b[move.to - 2] = b[move.to + 1]; b[move.to + 1] = null; }
    this.castling = castling; this.ep = ep; this.halfmoves = halfmoves;
  }

  /**
   * Play a move in the game, if it is allowed.
   * @param {{from: number, to: number, promotion?: string}} wanted  promotion is a piece letter in either case; a queen if left out
   * @returns {object | null} the move as played, or null
   */
  play(wanted) {
    const promote = wanted.promotion?.toUpperCase() ?? 'Q';
    const move = this.moves().find(m => m.from === wanted.from && m.to === wanted.to && (!m.promotion || m.promotion.toUpperCase() === promote));
    if (!move) return null;
    this.apply(move);
    this.seen.push(this.key());
    return move;
  }

  /** Take back the last move played with play(). */
  takeBack() {
    if (!this.undoStack.length) return false;
    this.retract();
    this.seen.pop();
    return true;
  }

  /** Neither side has enough left to give mate: bare kings, or a king with one bishop or one knight. */
  insufficient() {
    const others = this.board.filter(p => p && p.toUpperCase() !== 'K');
    if (!others.length) return true;
    if (others.length === 1) return 'BN'.includes(others[0].toUpperCase());
    // Bishops only, all on squares of one colour.
    if (others.every(p => p.toUpperCase() === 'B')) {
      const shades = new Set();
      this.board.forEach((p, sq) => { if (p && p.toUpperCase() === 'B') shades.add(((sq & 7) + (sq >> 3)) % 2); });
      return shades.size === 1;
    }
    return false;
  }

  /**
   * How the game stands.
   * @returns {{over: boolean, result: 'checkmate' | 'stalemate' | 'fifty' | 'repetition' | 'material' | null, winner: 'w' | 'b' | null, check: boolean}}
   */
  status() {
    const check = this.inCheck(), none = this.moves().length === 0;
    if (none) return { over: true, result: check ? 'checkmate' : 'stalemate', winner: check ? (this.turn === 'w' ? 'b' : 'w') : null, check };
    const key = this.key(), times = this.seen.filter(k => k === key).length;
    const result = this.halfmoves >= 100 ? 'fifty' : times >= 3 ? 'repetition' : this.insufficient() ? 'material' : null;
    return { over: Boolean(result), result, winner: null, check };
  }

  /** How many ways the game can go in exactly `depth` moves. Used to test the rules against known counts. */
  perft(depth) {
    if (depth === 0) return 1;
    const moves = this.moves();
    if (depth === 1) return moves.length;
    let count = 0;
    for (const move of moves) { this.apply(move); count += this.perft(depth - 1); this.retract(); }
    return count;
  }
}

// ------------------------------------------------------------------ the opponent

const VALUE = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
// Where each piece likes to stand, from White's side (a8 first). Black reads them upside down.
const PLACE = {
  P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};
const MATE = 100000;

/** How good the position is for the side to move, in hundredths of a pawn. */
function evaluate(game) {
  let score = 0;
  for (let sq = 0; sq < 64; sq++) {
    const piece = game.board[sq];
    if (!piece) continue;
    const kind = piece.toUpperCase();
    if (isWhite(piece)) score += VALUE[kind] + PLACE[kind][sq];
    else score -= VALUE[kind] + PLACE[kind][63 - sq];
  }
  return game.turn === 'w' ? score : -score;
}

/** Captures of valuable pieces by cheap ones first: the sooner a good move is tried, the more can be skipped. */
function ordered(moves) {
  const worth = m => (m.captured ? 10 * VALUE[m.captured.toUpperCase()] - VALUE[m.piece.toUpperCase()] : 0) + (m.promotion ? 800 : 0);
  return moves.sort((a, b) => worth(b) - worth(a));
}

/**
 * Choose a move for the side to play.
 * @param {Chess} game
 * @param {object} [o]
 * @param {number} [o.level]   1 (plays quickly, misses things) to 3 (looks further ahead)
 * @param {number} [o.budget]  the most time to think, in milliseconds
 * @param {() => number} [o.random]
 * @returns {object | null} a move, or null if there is none
 */
export function chooseMove(game, { level = 2, budget = 600, random = Math.random, now = () => Date.now() } = {}) {
  const deadline = now() + budget, maxDepth = [0, 1, 3, 4][Math.max(1, Math.min(3, level))];
  let nodes = 0, out = false;
  const stop = () => { if ((++nodes & 1023) === 0 && now() > deadline) out = true; return out; };

  // Keep looking while there are captures to make, so a piece is not counted as won in the middle of an exchange.
  function quiet(alpha, beta, depth) {
    const stand = evaluate(game);
    if (stand >= beta || depth === 0) return stand;
    if (stand > alpha) alpha = stand;
    for (const move of ordered(game.moves(true))) {
      if (stop()) break;
      game.apply(move);
      const score = -quiet(-beta, -alpha, depth - 1);
      game.retract();
      if (score >= beta) return score;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  function search(depth, alpha, beta, ply) {
    if (depth === 0) return quiet(alpha, beta, 4);
    const moves = game.moves();
    if (!moves.length) return game.inCheck() ? -MATE + ply : 0;       // mated sooner is worse; stalemate is level
    if (game.halfmoves >= 100) return 0;
    for (const move of ordered(moves)) {
      if (stop()) break;
      game.apply(move);
      const score = -search(depth - 1, -beta, -alpha, ply + 1);
      game.retract();
      if (score >= beta) return score;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  const root = ordered(game.moves());
  if (!root.length) return null;
  let best = root[0];
  // Look one move deeper each time round, keeping the answer from the last depth that was finished.
  for (let depth = 1; depth <= maxDepth && !out; depth++) {
    let top = -Infinity, pick = null;
    for (const move of root) {
      game.apply(move);
      // At the lowest level a little chance is added, so the same game is not played every time.
      const noise = level <= 1 ? (random() - 0.5) * 120 : (random() - 0.5) * 8;
      const score = -search(depth - 1, -Infinity, Infinity, 1) + noise;
      game.retract();
      if (out) break;
      if (score > top) { top = score; pick = move; }
    }
    if (!out && pick) { best = pick; root.sort((a, b) => (a === pick ? -1 : b === pick ? 1 : 0)); }
  }
  return best;
}
