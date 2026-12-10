// The mini-games, by the name an object's catalog entry gives in "game".
//
// Every game is opened the same way, with one context object:
//   atlases   the loaded atlases (card decks, dice)
//   options   the object's catalog entry: target scores, starting deck, and so on
//   prefs     { get(key), set(key, value) }: small things remembered in the browser
//   onWin     called once per game won; returns a line saying what was gained
//   onLeave   leave the game; absent when the game is on a page of its own
//   sound     play a sound cue by name
// and returns { element, key(code, held) }: the screen to show, and what to do with a key press. key returns
// whether the game uses that key; `held` is true for the repeats of a key kept down, which most games ignore.

import { solitaireScreen } from './solitaireView.js';
import { farkleScreen } from './farkleView.js';
import { snakeScreen } from './snakeView.js';
import { towerScreen } from './towerView.js';
import { chessScreen } from './chessView.js';
import { mahjongScreen } from './mahjongView.js';

function needDecks(atlases) {
  const decks = atlases.filter(a => a.layouts?.pips);
  if (!decks.length) throw new Error('the playing-card art is not loaded');
  return decks;
}

export const MINIGAMES = {
  solitaire: {
    name: 'Solitaire', offer: 'Play a game of solitaire?', wins: 'Each game you win',
    open: ({ atlases, options = {}, prefs, onWin, onLeave, sound }) => solitaireScreen({
      decks: needDecks(atlases), deck: prefs?.get('cardDeck') ?? options.deck ?? 'dungeon',
      onDeck: id => prefs?.set('cardDeck', id), onWin, onLeave, sound }),
  },
  dice: { name: 'Dice', offer: 'Play a game of dice?', wins: 'Each game you win', open: farkleScreen },
  snake: { name: 'Snake', offer: 'Play Snake on the old machine?', wins: 'Each time you reach the target', open: snakeScreen },
  chess: { name: 'Chess', offer: 'Play a game of chess?', wins: 'Each game you win', open: chessScreen },
  mahjongg: { name: 'Mahjongg', offer: 'Play a game of mahjongg?', wins: 'Each table you clear', open: mahjongScreen },
  blocks: { name: 'Building blocks', offer: 'Build a tower of blocks?', wins: 'Each time you reach the target', open: towerScreen },
};
