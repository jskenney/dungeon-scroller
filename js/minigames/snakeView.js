// The computer game: Snake, drawn on a canvas made to look like the old screen.

import { h } from '../ui/dom.js';
import { Snake } from './snake.js';

const CELL = 24;
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };

/** @param {object} ctx  see minigames/index.js */
export function snakeScreen({ options = {}, prefs, onWin, onLeave, sound = () => {} }) {
  const game = new Snake({ cols: options.cols ?? 20, rows: options.rows ?? 14 });
  // (The target can be no more than the apples the board has room for.)
  const target = Math.max(1, Math.min(options.target ?? 15, game.cols * game.rows - 3));
  let running = false, timer = null, rewarded = false, reward = '', best = Number(prefs?.get('snake.best')) || 0;

  const canvas = h('canvas', { class: 'sn-screen', width: game.cols * CELL, height: game.rows * CELL, tabindex: 0,
    'aria-label': 'Snake. Use the arrow keys to steer.' });
  const ctx = canvas.getContext('2d');
  const counts = h('span', { class: 'muted' });
  const status = h('p', { class: 'mg-status', role: 'status' });
  const fresh = () => { stop(); game.reset(); rewarded = false; reward = ''; draw(); say(); canvas.focus(); };
  const element = h('div', { class: 'screen minigame snake' },
    h('header', { class: 'mg-bar' }, h('h1', {}, 'Snake'), counts,
      h('span', { class: 'mg-buttons' },
        h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); fresh(); } }, 'New game'),
        onLeave ? h('button', { type: 'button', onclick: () => { stop(); onLeave(); } }, 'Back to the game') : null)),
    h('div', { class: 'sn-case' }, canvas),
    status,
    h('p', { class: 'muted small mg-help' }, `Eat ${target} apples to win. Arrow keys or W A S D steer; on a touch screen, swipe. `
      + `Do not run into the walls or yourself. Keys: Enter starts again${onLeave ? ', Esc leaves' : ''}.`));

  function stop() { clearTimeout(timer); timer = null; running = false; }
  const delay = () => Math.max(70, 150 - game.eaten * 3);          // quicker with every apple

  function tick() {
    if (!element.isConnected) { stop(); return; }
    const result = game.step();
    if (result === 'ate' || result === 'full') {
      sound('coin');
      if (game.eaten > best) { best = game.eaten; prefs?.set('snake.best', best); }
      // (A board filled completely counts as reaching the target, however large the target was set.)
      if ((game.eaten >= target || result === 'full') && !rewarded) { rewarded = true; reward = onWin?.() ?? ''; sound('complete'); }
    }
    if (game.over) {
      running = false;
      if (result === 'died') sound('hurt');
    } else {
      timer = setTimeout(tick, delay());
    }
    draw(); say();
  }

  function steer(direction) {
    if (game.over) return;
    game.turn(direction);
    if (!running) { running = true; timer = setTimeout(tick, delay()); say(); }
  }

  function say() {
    counts.textContent = `${game.eaten} of ${target} apples · best ${Math.max(best, game.eaten)}`;
    const won = rewarded ? `You reached ${target} apples. ${reward}`.trim() : '';
    status.textContent = game.over ? `${won || `Game over with ${game.eaten} apple${game.eaten === 1 ? '' : 's'}.`} Press Enter to play again.`
      : !running ? 'Press an arrow key to start.' : won;
  }

  function draw() {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0b1210'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#101b17';
    for (let y = 0; y < game.rows; y++) for (let x = (y % 2); x < game.cols; x += 2) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    if (game.apple) {
      const [ax, ay] = game.apple;
      ctx.fillStyle = '#d0453f'; ctx.fillRect(ax * CELL + 5, ay * CELL + 6, CELL - 10, CELL - 10);
      ctx.fillStyle = '#7bc47f'; ctx.fillRect(ax * CELL + 11, ay * CELL + 3, 4, 4);
    }
    game.body.forEach(([x, y], i) => {
      ctx.fillStyle = game.over ? '#6b7a74' : i === 0 ? '#b7f5dc' : i % 2 ? '#5fc9a8' : '#7fe3c8';
      ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    });
    // Faint scan lines, for the look of an old screen.
    ctx.fillStyle = '#00000022';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  }

  // Swipes steer on a touch screen.
  let touch = null;
  canvas.addEventListener('pointerdown', e => { touch = { x: e.clientX, y: e.clientY }; canvas.focus(); });
  canvas.addEventListener('pointerup', e => {
    if (!touch) return;
    const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
    touch = null;
    if (Math.hypot(dx, dy) < 18) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });

  function key(code, held = false) {
    if (held) return Boolean(KEYS[code]) || code === 'Enter' || code === 'KeyN';
    if (KEYS[code]) { steer(KEYS[code]); return true; }
    if (code === 'Enter' || code === 'KeyN') { if (game.over || code === 'KeyN') fresh(); return true; }
    return false;
  }

  draw(); say();
  queueMicrotask(() => canvas.focus());
  return { element, key };
}
