// A mini-game on a page of its own: the same screen the game opens from one of
// its objects, without the side-scroller around it. The page names the game in
// <body data-game="…">. Only the art the mini-games use is loaded, and there is
// nothing to win here but the game.

import { loadConfig } from './config.js';
import { loadAssets } from './assets/loader.js';
import { MINIGAMES } from './minigames/index.js';

const PREFIX = 'dungeon-scroller.minigames.';
// (The solitaire page once kept its two values under names of its own; those are still read.)
const OLDER = { cardDeck: 'dungeon-scroller.solitaire.deck', 'solitaire.wins': 'dungeon-scroller.solitaire.wins' };
const recall = key => { try { return localStorage.getItem(PREFIX + key) ?? (OLDER[key] ? localStorage.getItem(OLDER[key]) : null); } catch { return null; } };
const keep = (key, value) => { try { localStorage.setItem(PREFIX + key, value); } catch { /* storage unavailable */ } };

async function main() {
  const status = document.getElementById('boot-status');
  try {
    const id = document.body.dataset.game, about = MINIGAMES[id];
    if (!about) throw new Error(`there is no mini-game called "${id}"`);
    const { config, url } = await loadConfig();
    // Everything but the atlases is left out, so sprites, levels and catalogs are not fetched.
    const assets = await loadAssets({ assets: { atlases: config.assets?.atlases ?? [] } }, url);
    const table = about.open({
      atlases: assets.atlases, options: {},
      prefs: { get: recall, set: keep },
      onWin: () => {
        const wins = (Number(recall(`${id}.wins`)) || 0) + 1;
        keep(`${id}.wins`, wins);
        return `Games won here: ${wins}.`;
      },
    });
    document.getElementById('ui').replaceChildren(table.element);
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      // Enter and Space on a button belong to the button. A key held down counts once.
      if ((e.code === 'Enter' || e.code === 'Space') && /^(BUTTON|A)$/.test(e.target.tagName)) return;
      if (table.key(e.code, e.repeat)) e.preventDefault();
    });
    document.getElementById('boot').remove();
  } catch (error) {
    console.error(error);
    status.textContent = `Could not start: ${error.message}`;
  }
}

main();
