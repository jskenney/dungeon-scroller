// The mahjong table: the turtle of tiles, cleared pair by pair.
//
// The tile faces are drawn in code as a stand-in until tile art is supplied:
// a number or letter with the suit named beneath. Everything that draws a face
// goes through tileFace(), so art can replace it in one place.

import { h } from '../ui/dom.js';
import { Mahjong } from './mahjong.js';

const COLS = 15, ROWS = 8, LIFT = 0.13;          // the layout's extent in tiles; how far each layer is shifted, in tile widths
const TILE_RATIO = 4 / 3;                        // a tile is this much taller than it is wide
const SUIT_NAME = { dot: 'dots', bam: 'bamboo', chr: 'char.' };
const WIND = { east: 'E', south: 'S', west: 'W', north: 'N' };
const DRAGON = { red: 'R', green: 'G', white: 'W' };

/** What is drawn on a tile, and how it is read out. */
function tileFace(face) {
  const [kind, value] = face.split('_');
  if (SUIT_NAME[kind]) return { main: value, sub: SUIT_NAME[kind], tone: kind, label: `${value} of ${{ dot: 'dots', bam: 'bamboo', chr: 'characters' }[kind]}` };
  if (kind === 'wind') return { main: WIND[value], sub: 'wind', tone: 'wind', label: `${value} wind` };
  if (kind === 'dragon') return { main: DRAGON[value], sub: 'dragon', tone: `dragon-${value}`, label: `${value} dragon` };
  if (kind === 'flower') return { main: `✿`, sub: `flower ${value}`, tone: 'flower', label: `flower ${value}` };
  return { main: '☀', sub: `season ${value}`, tone: 'season', label: `season ${value}` };
}

/** @param {object} ctx  see minigames/index.js */
export function mahjongScreen({ onWin, onLeave, sound = () => {} }) {
  const game = new Mahjong();
  let picked = null, hinted = [], hintTimer = null, rewarded = false, reward = '', dead = false;

  const table = h('div', { class: 'mj-table' });
  const counts = h('span', { class: 'muted' });
  const status = h('p', { class: 'mg-status', role: 'status' });
  const press = fn => e => { e.currentTarget.blur(); fn(); };
  const undoButton = h('button', { type: 'button', onclick: press(() => { if (game.undo()) { picked = null; dead = false; sound('ui'); render(); } }) }, 'Undo');
  const hintButton = h('button', { type: 'button', onclick: press(hint) }, 'Hint');
  const shuffleButton = h('button', { type: 'button', onclick: press(shuffle) }, 'Shuffle');
  const fresh = () => { clearTimeout(hintTimer); game.deal(); picked = null; hinted = []; rewarded = false; reward = ''; dead = false; render(); };
  const element = h('div', { class: 'screen minigame mahjong' },
    h('header', { class: 'mg-bar' }, h('h1', {}, 'Mahjongg'), counts,
      h('span', { class: 'mg-buttons' }, hintButton, undoButton, shuffleButton,
        h('button', { type: 'button', onclick: press(fresh) }, 'New game'),
        onLeave ? h('button', { type: 'button', onclick: () => { clearTimeout(hintTimer); onLeave(); } }, 'Back to the game') : null)),
    table, status,
    h('p', { class: 'muted small mg-help' }, 'Take matching pairs of free tiles until none are left. A tile is free when nothing lies on it and its left or right side is open. '
      + `Any flower matches any flower, and any season any season. Keys: H hint, U undo, S shuffle, N new game${onLeave ? ', Esc leaves' : ''}.`));

  function hint() {
    const moves = game.moves();
    if (!moves.length) return;
    hinted = moves[0].map(t => t.id); picked = null;
    render();
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { hinted = []; if (element.isConnected) render(); }, 1600);
  }

  function shuffle() {
    if (game.won) return;
    picked = null; hinted = [];
    if (game.reshuffle()) sound('ui'); else { dead = true; sound('locked'); }
    render();
  }

  function choose(tile) {
    if (tile.gone) return;
    if (!game.isFree(tile)) { sound('locked'); return; }
    hinted = [];
    if (picked && picked !== tile && game.take(picked, tile)) {
      picked = null;
      sound('coin');
      if (game.won && !rewarded) { rewarded = true; reward = onWin?.() ?? ''; sound('complete'); }
    } else {
      picked = picked === tile ? null : tile;
      sound('ui');
    }
    render();
  }

  function render() {
    // Place each tile by percentages of the table, so the whole layout scales with it. Higher layers sit up and to the left.
    const width = COLS + 4 * LIFT + 0.2, height = ROWS * TILE_RATIO + 4 * LIFT + 0.2;
    const focusedId = document.activeElement?.dataset?.tile;
    const left = game.remaining, free = new Set(left.filter(t => game.isFree(t)));
    table.replaceChildren(...left.slice().sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x).map(tile => {
      const face = tileFace(tile.face), open = free.has(tile);
      const x = tile.x / 2 + (4 - tile.z) * LIFT, y = (tile.y / 2) * TILE_RATIO + (4 - tile.z) * LIFT;
      return h('button', { type: 'button', 'data-tile': tile.id,
        class: `mj-tile ${face.tone}${open ? ' free' : ''}${picked === tile ? ' picked' : ''}${hinted.includes(tile.id) ? ' hinted' : ''}`,
        'aria-label': `${face.label}${open ? '' : ', blocked'}${picked === tile ? ', chosen' : ''}`, tabindex: open ? 0 : -1,
        style: { left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%`, width: `${(1 / width) * 100}%`, height: `${(TILE_RATIO / height) * 100}%`, zIndex: tile.z * 1000 + tile.y * 31 + tile.x },
        onclick: () => choose(tile) },
        h('span', { class: 'mj-main', 'aria-hidden': 'true' }, face.main), h('span', { class: 'mj-sub', 'aria-hidden': 'true' }, face.sub));
    }));
    if (focusedId != null) table.querySelector(`[data-tile="${focusedId}"]`)?.focus();
    const pairs = game.moves().length;
    counts.textContent = `${left.length} tiles left · ${pairs} pair${pairs === 1 ? '' : 's'} free`;
    undoButton.disabled = !game.history.length || game.won;
    hintButton.disabled = !pairs;
    shuffleButton.disabled = game.won || dead || left.length < 2;
    status.textContent = game.won ? `You cleared the table. ${reward}`.trim()
      : dead ? 'The tiles that are left cannot be cleared however they are shuffled. Take a move back, or start a new game.'
      : !pairs ? 'No pair can be taken. Shuffle the tiles that are left, take a move back, or start a new game.' : '';
  }

  function key(code, held = false) {
    if (held) return ['KeyH', 'KeyU', 'KeyS', 'KeyN'].includes(code);
    if (code === 'KeyH') { hint(); return true; }
    if (code === 'KeyU') { undoButton.click(); return true; }
    if (code === 'KeyS') { if (!shuffleButton.disabled) shuffle(); return true; }
    if (code === 'KeyN') { fresh(); return true; }
    return false;
  }

  render();
  return { element, key };
}
