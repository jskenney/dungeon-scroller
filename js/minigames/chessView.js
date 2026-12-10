// The chess board: play White against an opponent run by the game.
//
// The pieces are drawn with the chess symbols every font has, as a stand-in
// until piece art is supplied. Everything that draws a piece goes through
// pieceFace(), so art can replace the symbols in one place.

import { h } from '../ui/dom.js';
import { Chess, chooseMove, isWhite, squareName } from './chess.js';

const SYMBOL = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' };
const NAME = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };
const LEVELS = [[1, 'Easy'], [2, 'Medium'], [3, 'Hard']];
const RESULT = { stalemate: 'Stalemate: no move is possible, and the king is not in check. A draw.', fifty: 'A draw: fifty moves without a capture or a pawn move.',
  repetition: 'A draw: the same position has come up three times.', material: 'A draw: neither side has enough left to give mate.' };

/** What stands for a piece on screen. (The trailing mark asks for the plain symbol, not a coloured emoji.) */
function pieceFace(piece) {
  return h('span', { class: `ch-piece ${isWhite(piece) ? 'white' : 'black'}`, 'aria-hidden': 'true' }, `${SYMBOL[piece.toUpperCase()]}︎`);
}
const describe = piece => `${isWhite(piece) ? 'white' : 'black'} ${NAME[piece.toUpperCase()]}`;

/** @param {object} ctx  see minigames/index.js */
export function chessScreen({ options = {}, prefs, onWin, onLeave, sound = () => {} }) {
  const game = new Chess();
  let level = Number(prefs?.get('chess.level')) || options.level || 2;
  let selected = -1, targets = [], last = null, thinking = false, promoting = null, timer = null, rewarded = false, reward = '';
  const taken = { w: [], b: [] };              // pieces each side has captured

  const board = h('div', { class: 'ch-board', role: 'grid', 'aria-label': 'Chess board' });
  const status = h('p', { class: 'mg-status', role: 'status' });
  const trays = { b: h('div', { class: 'ch-taken', 'aria-label': 'Pieces Black has taken' }), w: h('div', { class: 'ch-taken', 'aria-label': 'Pieces you have taken' }) };
  const chooser = h('div', { class: 'ch-promote', hidden: true });
  const undoButton = h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); undo(); } }, 'Undo');
  const fresh = () => { clearTimeout(timer); game.load(undefined); selected = -1; targets = []; last = null; thinking = false; promoting = null; rewarded = false; reward = ''; taken.w = []; taken.b = []; render(); };
  const element = h('div', { class: 'screen minigame chess' },
    h('header', { class: 'mg-bar' }, h('h1', {}, 'Chess'),
      h('label', { class: 'muted ch-level' }, 'Opponent ',
        h('select', { onchange: e => { level = Number(e.target.value); prefs?.set('chess.level', level); e.target.blur(); } },
          LEVELS.map(([value, label]) => h('option', { value, selected: value === level }, label)))),
      h('span', { class: 'mg-buttons' }, undoButton,
        h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); fresh(); } }, 'New game'),
        onLeave ? h('button', { type: 'button', onclick: () => { clearTimeout(timer); onLeave(); } }, 'Back to the game') : null)),
    trays.b, board, trays.w, chooser, status,
    h('p', { class: 'muted small mg-help' }, 'You play White. Click a piece, then the square to move it to. '
      + `Keys: arrow keys move between squares, Enter chooses, U takes a move back, N starts again${onLeave ? ', Esc leaves' : ''}.`));

  const over = () => game.status().over;
  const record = move => { if (move.captured) taken[isWhite(move.piece) ? 'w' : 'b'].push(move.captured); };

  function finish(move) {
    record(move);
    last = move; selected = -1; targets = []; promoting = null;
    sound(move.captured ? 'hit' : 'ui');
    const state = game.status();
    if (state.result === 'checkmate' && state.winner === 'w' && !rewarded) { rewarded = true; reward = onWin?.() ?? ''; sound('complete'); }
    else if (state.result === 'checkmate') sound('gameover');
    render();
    if (!state.over && game.turn === 'b') reply();
  }

  /** The opponent's move, after a moment so the board is seen first. */
  function reply() {
    thinking = true;
    render();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!element.isConnected) return;
      const move = chooseMove(game, { level, budget: 500 });
      thinking = false;
      if (move) finish(game.play(move));
      else render();
    }, 250);
  }

  function choose(sq) {
    if (thinking || promoting || game.turn !== 'w' || over()) return;
    const piece = game.board[sq];
    if (selected >= 0 && targets.includes(sq)) {
      const mover = game.board[selected];
      if (mover === 'P' && sq < 8) { promoting = { from: selected, to: sq }; render(); return; }
      const move = game.play({ from: selected, to: sq });
      if (move) finish(move);
      return;
    }
    if (piece && isWhite(piece)) {
      selected = sq === selected ? -1 : sq;
      targets = selected < 0 ? [] : game.moves().filter(m => m.from === sq).map(m => m.to);
      if (selected >= 0 && !targets.length) sound('locked');
    } else { selected = -1; targets = []; }
    render();
  }

  function promote(letter) {
    if (!promoting) return;
    const move = game.play({ ...promoting, promotion: letter });
    if (move) finish(move);
  }

  /** Take back your last move, and the opponent's reply to it. */
  function undo() {
    if (thinking || promoting) return;
    let back = 0;
    while (game.undoStack.length && back < 2) {
      const { move } = game.undoStack[game.undoStack.length - 1];
      if (move.captured) taken[isWhite(move.piece) ? 'w' : 'b'].pop();
      game.takeBack(); back++;
      if (game.turn === 'w') break;
    }
    if (!back) return;
    const previous = game.undoStack[game.undoStack.length - 1];
    last = previous ? previous.move : null;
    selected = -1; targets = [];
    sound('ui');
    render();
  }

  function render() {
    const state = game.status(), kingInCheck = state.check ? game.kingSquare(game.turn) : -1;
    const focused = [...board.children].indexOf(document.activeElement);
    board.replaceChildren(...game.board.map((piece, sq) => {
      const dark = ((sq & 7) + (sq >> 3)) % 2 === 1, target = targets.includes(sq);
      const classes = ['ch-square', dark ? 'dark' : 'light', sq === selected && 'selected', target && 'target', target && piece && 'capture',
        last && (sq === last.from || sq === last.to) && 'last', sq === kingInCheck && 'check'].filter(Boolean).join(' ');
      return h('button', { type: 'button', class: classes, role: 'gridcell', 'data-square': sq,
        'aria-label': `${squareName(sq)}${piece ? ', ' + describe(piece) : ''}${target ? ', can move here' : ''}`,
        onclick: () => choose(sq) }, piece ? pieceFace(piece) : null,
        (sq & 7) === 0 ? h('span', { class: 'ch-rank', 'aria-hidden': 'true' }, 8 - (sq >> 3)) : null,
        sq >= 56 ? h('span', { class: 'ch-file', 'aria-hidden': 'true' }, 'abcdefgh'[sq & 7]) : null);
    }));
    if (focused >= 0) board.children[focused].focus();
    for (const side of ['w', 'b']) trays[side].replaceChildren(...taken[side].map(pieceFace));
    chooser.hidden = !promoting;
    chooser.replaceChildren('Promote to ', ...['Q', 'R', 'B', 'N'].map(letter =>
      h('button', { type: 'button', 'aria-label': NAME[letter], onclick: () => promote(letter) }, pieceFace(letter))));
    undoButton.disabled = thinking || !game.undoStack.length;
    status.textContent = state.result === 'checkmate' ? (state.winner === 'w' ? `Checkmate. You win. ${reward}`.trim() : 'Checkmate. Your opponent wins.')
      : state.over ? RESULT[state.result]
      : thinking ? 'Your opponent is thinking…'
      : promoting ? 'Choose what the pawn becomes.'
      : state.check ? 'You are in check.' : 'Your move.';
  }

  function key(code, held = false) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[code];
    if (step) {
      // Move the keyboard's place around the board, stopping at its edges.
      const at = [...board.children].indexOf(document.activeElement), from = at < 0 ? 52 : at;
      const to = from + step, sameRow = Math.abs(step) === 8 || (to >> 3) === (from >> 3);
      if (at < 0) board.children[52].focus(); else if (to >= 0 && to < 64 && sameRow) board.children[to].focus();
      return true;
    }
    if (held) return code === 'KeyU' || code === 'KeyN';
    if (code === 'KeyU') { undo(); return true; }
    if (code === 'KeyN') { fresh(); return true; }
    return false;
  }

  render();
  return { element, key };
}
