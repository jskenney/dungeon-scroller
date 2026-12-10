// The building-blocks game: a canvas tower built by dropping a sliding block.

import { h } from '../ui/dom.js';
import { Tower } from './tower.js';

const W = 320, H = 440, BLOCK = 24, FLOOR = 28;
const COLOURS = ['#c9794a', '#d9a441', '#7fa7c9', '#8cbf7a', '#b98ad6', '#d9736b'];

/** @param {object} ctx  see minigames/index.js */
export function towerScreen({ options = {}, prefs, onWin, onLeave, sound = () => {} }) {
  const game = new Tower({ width: W, block: options.block ?? 120, speed: options.speed ?? 150 });
  const target = options.target ?? 12;
  let frame = null, last = 0, rewarded = false, reward = '', best = Number(prefs?.get('blocks.best')) || 0;
  let falling = [], camera = 0;                 // pieces cut off and still dropping; how far the view has risen

  const canvas = h('canvas', { class: 'tw-canvas', width: W, height: H, tabindex: 0, 'aria-label': 'Block tower. Press Space to drop the block.' });
  const ctx = canvas.getContext('2d');
  const counts = h('span', { class: 'muted' });
  const status = h('p', { class: 'mg-status', role: 'status' });
  const fresh = () => { game.reset(); rewarded = false; reward = ''; falling = []; camera = 0; say(); start(); canvas.focus(); };
  const element = h('div', { class: 'screen minigame tower' },
    h('header', { class: 'mg-bar' }, h('h1', {}, 'Building blocks'), counts,
      h('span', { class: 'mg-buttons' },
        h('button', { type: 'button', onclick: e => { e.currentTarget.blur(); fresh(); } }, 'New game'),
        onLeave ? h('button', { type: 'button', onclick: () => { cancelAnimationFrame(frame); onLeave(); } }, 'Back to the game') : null)),
    canvas, status,
    h('p', { class: 'muted small mg-help' }, `Build ${target} blocks high to win. Press Space, or click, to drop the block. `
      + `Whatever overhangs is cut off; a block that misses ends the game. Keys: Enter starts again${onLeave ? ', Esc leaves' : ''}.`));

  /** Screen y of the top of block number n (0 is the foundation). */
  const topOf = n => H - FLOOR - (n + 1) * BLOCK + camera;

  function drop() {
    if (game.over) return;
    const level = game.blocks.length, result = game.drop();
    if (game.cut) falling.push({ ...game.cut, y: topOf(level), vy: 40, colour: COLOURS[level % COLOURS.length] });
    sound(result === 'perfect' ? 'coin' : result === 'missed' ? 'hurt' : 'ui');
    if (game.height >= target && !rewarded) { rewarded = true; reward = onWin?.() ?? ''; sound('complete'); }
    if (game.height > best) { best = game.height; prefs?.set('blocks.best', best); }
    say();
  }

  function say() {
    counts.textContent = `${game.height} of ${target} high · best ${Math.max(best, game.height)}`;
    const won = rewarded ? `Your tower reached ${target}. ${reward}`.trim() : '';
    status.textContent = game.over ? `${won || `The block missed. Your tower was ${game.height} high.`} Press Enter to build again.`
      : won || (game.perfect > 1 ? `${game.perfect} perfect drops in a row.` : '');
  }

  function loop(now) {
    if (!element.isConnected) { frame = null; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    game.update(dt);
    // Keep the top of the tower about a third of the way down the view.
    const wanted = Math.max(0, (game.blocks.length + 1) * BLOCK + FLOOR - H * 0.62);
    camera += (wanted - camera) * Math.min(1, dt * 6);
    for (const piece of falling) { piece.vy += 900 * dt; piece.y += piece.vy * dt; }
    falling = falling.filter(piece => piece.y < H + 40);
    draw();
    frame = game.over && !falling.length ? null : requestAnimationFrame(loop);
  }
  function start() { if (frame == null) { last = performance.now(); frame = requestAnimationFrame(loop); } }

  function block(x, y, w, colour) {
    ctx.fillStyle = colour; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), BLOCK - 1);
    ctx.fillStyle = '#ffffff30'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 3);
    ctx.fillStyle = '#00000038'; ctx.fillRect(Math.round(x), Math.round(y) + BLOCK - 5, Math.round(w), 4);
  }

  function draw() {
    ctx.fillStyle = '#141925'; ctx.fillRect(0, 0, W, H);
    // The height to reach.
    const goal = topOf(target);
    if (goal > -BLOCK && goal < H) {
      ctx.fillStyle = '#e3b95c55'; ctx.fillRect(0, Math.round(goal) - 1, W, 2);
      ctx.fillStyle = '#e3b95c'; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(`${target}`, 6, Math.round(goal) - 5);
    }
    ctx.fillStyle = '#2a2f3d'; ctx.fillRect(0, H - FLOOR + camera, W, FLOOR + 400);
    game.blocks.forEach((b, n) => block(b.x, topOf(n), b.w, n === 0 ? '#5b6172' : COLOURS[n % COLOURS.length]));
    if (!game.over) block(game.moving.x, topOf(game.blocks.length) - 14, game.moving.w, COLOURS[game.blocks.length % COLOURS.length]);
    for (const piece of falling) block(piece.x, piece.y, piece.w, piece.colour);
  }

  canvas.addEventListener('pointerdown', e => { e.preventDefault(); canvas.focus(); if (game.over) fresh(); else drop(); });

  function key(code, held = false) {
    if (held) return ['Space', 'ArrowDown', 'Enter', 'KeyN'].includes(code);
    if (code === 'Space' || code === 'ArrowDown') { drop(); return true; }
    if (code === 'Enter' || code === 'KeyN') { if (game.over || code === 'KeyN') fresh(); return true; }
    return false;
  }

  say(); start();
  queueMicrotask(() => canvas.focus());
  return { element, key };
}
