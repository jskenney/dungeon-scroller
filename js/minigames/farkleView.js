// The dice table: plays Farkle against an opponent run by the game, with dice
// drawn from the dice atlas (bone for the player, slate for the opponent).

import { h } from '../ui/dom.js';
import { Farkle, scoreSet, bestOf } from './farkle.js';

const faces = new Map();           // atlas id -> { bone: [url × 6], slate: [url × 6] }

/** The six faces of a D6 in each material, pips stamped where the atlas JSON says. */
function facesFor(atlas) {
  if (faces.has(atlas.id)) return faces.get(atlas.id);
  const { w, h: ch } = atlas.cell, layout = atlas.layouts.d6, made = {};
  for (const material of ['bone', 'slate']) {
    const die = atlas.sprites[`${material}_d6`], pip = atlas.sprites[`${material}_pip_${layout.pip}`], c = pip.crop;
    made[material] = [1, 2, 3, 4, 5, 6].map(n => {
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: ch }), ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(atlas.source.resource, (die.col - 1) * w, (die.row - 1) * ch, w, ch, 0, 0, w, ch);
      for (const [x, y] of layout.results[n]) {
        ctx.drawImage(atlas.source.resource, (pip.col - 1) * w + c.x, (pip.row - 1) * ch + c.y, c.w, c.h, Math.round(x - c.w / 2), Math.round(y - c.h / 2), c.w, c.h);
      }
      return canvas.toDataURL();
    });
  }
  faces.set(atlas.id, made);
  return made;
}

/**
 * @param {object} ctx  see minigames/index.js
 * @returns {{element: HTMLElement, key: (code: string) => boolean}}
 */
export function farkleScreen({ atlases, options = {}, onWin, onLeave, sound = () => {} }) {
  const atlas = atlases.find(a => a.layouts?.d6);
  if (!atlas) throw new Error('the dice art is not loaded');
  const art = facesFor(atlas), shakeMs = atlas.layouts.rollFeedbackMs ?? 480;
  const game = new Farkle({ target: options.target ?? 4000 });
  let chosen = new Set(), rolling = false, note = '', reward = '', rewarded = false, timer = null, theirPicks = new Set();

  const tray = h('div', { class: 'fk-tray' });
  const status = h('p', { class: 'mg-status', role: 'status' });
  const scores = h('div', { class: 'fk-scores' });
  const rollButton = h('button', { type: 'button', class: 'primary', onclick: e => { e.currentTarget.blur(); rollOrKeep(); } });
  const bankButton = h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); keepAndBank(); } });
  const bestButton = h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); chooseBest(); } }, 'Choose best');
  const fresh = () => { clearTimeout(timer); game.reset(); chosen = new Set(); theirPicks = new Set(); rolling = false; note = ''; reward = ''; rewarded = false; render(); };
  const element = h('div', { class: 'screen minigame farkle' },
    h('header', { class: 'mg-bar' }, h('h1', {}, 'Dice'), h('span', { class: 'muted' }, `First to ${game.target} wins`),
      h('span', { class: 'mg-buttons' },
        h('button', { type: 'button', onclick: fresh }, 'New game'),
        onLeave ? h('button', { type: 'button', onclick: () => { clearTimeout(timer); onLeave(); } }, 'Back to the game') : null)),
    scores, tray,
    h('div', { class: 'fk-actions' }, bestButton, rollButton, bankButton),
    status,
    h('p', { class: 'muted small mg-help' }, 'A 1 is 100, a 5 is 50. Three of a kind is 100 × the face (three 1s are 1000); each extra one doubles it. '
      + '1–2–3–4–5–6 or three pairs is 1500. Click the dice to keep, then roll the rest or bank. A roll with nothing to keep loses the turn\'s points. '
      + `Keys: 1–6 pick dice, A best, R roll, B bank${onLeave ? ', Esc leave' : ''}.`));

  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (element.isConnected) fn(); }, ms); };
  const mine = () => game.turn === 0 && game.winner == null;
  const chosenScore = () => scoreSet([...chosen].map(i => game.dice[i]));

  function roll() {
    if (!game.roll()) return;
    chosen = new Set(); theirPicks = new Set(); rolling = true; note = '';
    sound('ui');
    render();
    later(() => {
      rolling = false;
      if (game.farkled) {
        note = `${mine() ? 'You' : 'Your opponent'} rolled nothing that scores${game.points ? ` and lost ${game.points} points` : ''}.`;
        sound('locked');
        render();
        later(() => { game.passAfterFarkle(); note = ''; render(); next(); }, 1500);
      } else {
        render();
        next();
      }
    }, shakeMs);
  }

  /** After anything changes: if it is the opponent's turn, let it make its next move after a pause. */
  function next() {
    if (game.winner != null || game.turn === 0 || rolling) return;
    const advice = game.advise();
    if (advice.act === 'aside') {
      theirPicks = new Set(advice.picks);
      render();
      later(() => { const got = game.setAside(advice.picks); note = `Your opponent keeps ${got}.`; theirPicks = new Set(); render(); next(); }, 1100);
    } else if (advice.act === 'bank') {
      later(() => { const got = game.points; game.bank(); note = `Your opponent banks ${got}.`; finished(); render(); }, 900);
    } else {
      later(roll, 800);
    }
  }

  function finished() {
    if (game.winner === 0 && !rewarded) { rewarded = true; reward = onWin?.() ?? ''; sound('complete'); }
    else if (game.winner === 1) sound('gameover');
  }

  function rollOrKeep() {
    if (!mine() || rolling) return;
    if (!game.rolled) { roll(); return; }
    if (!game.setAside([...chosen])) { sound('locked'); return; }
    roll();
  }
  function keepAndBank() {
    if (!mine() || rolling) return;
    if (game.rolled && !game.setAside([...chosen])) { sound('locked'); return; }
    if (!game.bank()) { sound('locked'); return; }
    chosen = new Set(); note = '';
    sound('coin');
    finished();
    render();
    next();
  }
  function chooseBest() {
    if (!mine() || !game.rolled || rolling || game.farkled) return;
    chosen = new Set(bestOf(game.dice).picks);
    render();
  }
  function toggle(i) {
    if (!mine() || !game.rolled || rolling || game.farkled || i >= game.dice.length) return;
    if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
    render();
  }

  function render() {
    const material = game.turn === 0 ? 'bone' : 'slate';
    scores.replaceChildren(
      h('div', { class: `fk-side${game.turn === 0 && game.winner == null ? ' turn' : ''}` }, h('span', {}, 'You'), h('strong', {}, game.totals[0])),
      h('div', { class: 'fk-pot' }, h('span', {}, 'This turn'), h('strong', {}, game.points + (mine() && game.rolled ? chosenScore() : 0))),
      h('div', { class: `fk-side${game.turn === 1 && game.winner == null ? ' turn' : ''}` }, h('span', {}, 'Opponent'), h('strong', {}, game.totals[1])));
    const dice = game.dice.length ? game.dice : Array.from({ length: game.left }, () => 0);
    const focused = [...tray.children].indexOf(document.activeElement);   // the dice are redrawn: keep the keyboard's place
    tray.replaceChildren(...dice.map((face, i) => {
      const picked = chosen.has(i) || theirPicks.has(i);
      const shown = rolling ? 1 + Math.floor(Math.random() * 6) : face;
      const die = h('button', { type: 'button', class: `fk-die${picked ? ' kept' : ''}${rolling ? ' rolling' : ''}${shown ? '' : ' waiting'}`,
        disabled: !mine() || !game.rolled || rolling || game.farkled, 'aria-pressed': String(picked),
        'aria-label': shown ? `Die showing ${shown}${picked ? ', kept' : ''}` : 'Die not rolled yet',
        style: { backgroundImage: `url(${art[material][(shown || 1) - 1]})` },
        onclick: () => toggle(i) });
      die.style.setProperty('--tilt', `${((i * 37) % 11) - 5}deg`);   // each die sits at its own slight angle
      return die;
    }));
    if (focused >= 0 && tray.children[focused] && !tray.children[focused].disabled) tray.children[focused].focus();
    const value = chosenScore(), valid = chosen.size > 0 && value > 0;
    const canAct = mine() && !rolling && !game.farkled;
    bestButton.hidden = !(canAct && game.rolled);
    rollButton.hidden = bankButton.hidden = game.winner != null || game.turn !== 0;
    rollButton.textContent = !game.rolled ? (game.points ? `Roll ${game.left} dice` : 'Roll') : valid ? `Keep ${value} and roll ${game.dice.length - chosen.size || 6}` : 'Keep and roll';
    rollButton.disabled = !canAct || (game.rolled && !valid);
    bankButton.textContent = game.rolled ? (valid ? `Keep ${value} and bank ${game.points + value}` : 'Keep and bank') : `Bank ${game.points}`;
    bankButton.disabled = !canAct || (game.rolled ? !valid : game.points === 0);
    status.textContent = game.winner === 0 ? `You win, ${game.totals[0]} to ${game.totals[1]}. ${reward}`.trim()
      : game.winner === 1 ? `Your opponent wins, ${game.totals[1]} to ${game.totals[0]}.`
      : note || (game.turn === 1 ? 'Your opponent is playing…'
        : !game.rolled ? (game.points ? 'Roll the rest, or bank what you have.' : 'Your turn. Roll the dice.')
        : chosen.size && !value ? 'Every die you keep has to score.' : 'Choose the dice to keep.');
  }

  function key(code, held = false) {
    if (held) return /^(?:Digit|Numpad)[1-6]$|^Key[RBAN]$/.test(code);
    const digit = /^(?:Digit|Numpad)([1-6])$/.exec(code);
    if (digit) { toggle(Number(digit[1]) - 1); return true; }
    if (code === 'KeyR') { rollOrKeep(); return true; }
    if (code === 'KeyB') { keepAndBank(); return true; }
    if (code === 'KeyA') { chooseBest(); return true; }
    if (code === 'KeyN') { fresh(); return true; }
    return false;
  }

  render();
  return { element, key };
}
