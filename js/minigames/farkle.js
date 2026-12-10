// Farkle, a push-your-luck dice game for two. Rules only: no drawing.
//
// On your turn you roll six dice and must set aside at least one that scores.
// Then you may bank what the turn has earned, or roll the dice that are left
// to try for more. A roll with nothing that scores is a "farkle": the turn
// ends and its points are lost. Set all six aside and you roll all six again.
// The first to bank a total of `target` wins.
//
// Scoring: a 1 is 100 and a 5 is 50. Three of a kind is 100 times the face
// (three 1s are 1000), and each further die of that kind doubles it. One of
// each face, 1 to 6, is 1500. Three pairs is 1500.

/**
 * What a set of dice is worth when every one of them has to count.
 * @param {number[]} dice  faces, 1 to 6
 * @returns {number} the score, or 0 if any die in the set scores nothing
 */
export function scoreSet(dice) {
  if (!dice.length) return 0;
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) counts[d]++;
  if (dice.length === 6) {
    if (counts.slice(1).every(c => c === 1)) return 1500;
    if (counts.slice(1).filter(c => c === 2).length === 3) return 1500;
  }
  let score = 0;
  for (let face = 1; face <= 6; face++) {
    const n = counts[face];
    if (n >= 3) score += (face === 1 ? 1000 : face * 100) * 2 ** (n - 3);
    else if (face === 1) score += n * 100;
    else if (face === 5) score += n * 50;
    else if (n > 0) return 0;                    // a stray 2, 3, 4 or 6
  }
  return score;
}

/**
 * The most a roll can be made to score, and which dice make it.
 * @returns {{score: number, picks: number[]}} picks are positions in `dice`; score 0 means a farkle
 */
export function bestOf(dice) {
  let best = { score: 0, picks: [] };
  for (let mask = 1; mask < 1 << dice.length; mask++) {
    const picks = [];
    for (let i = 0; i < dice.length; i++) if (mask & (1 << i)) picks.push(i);
    const score = scoreSet(picks.map(i => dice[i]));
    // Of equal scores, the one that leaves more dice to roll again is better.
    if (score > best.score || (score === best.score && score > 0 && picks.length < best.picks.length)) best = { score, picks };
  }
  return best;
}

export class Farkle {
  /**
   * @param {object} [o]
   * @param {number} [o.target]   the total that wins
   * @param {() => number} [o.random]
   */
  constructor({ target = 3000, random = Math.random } = {}) {
    this.target = target;
    this.random = random;
    this.reset();
  }

  reset() {
    this.totals = [0, 0];            // banked points: the player, then the opponent
    this.turn = 0;                   // whose turn: 0 the player, 1 the opponent
    this.winner = null;
    this.startTurn();
  }

  startTurn() {
    this.points = 0;                 // earned this turn, not yet banked
    this.dice = [];                  // the dice just rolled
    this.left = 6;                   // dice still to roll
    this.rolled = false;             // a roll is on the table, waiting for dice to be set aside
    this.farkled = false;
  }

  /** Roll the dice that are left. @returns {boolean} false if a roll is not allowed now */
  roll() {
    if (this.winner != null || this.rolled) return false;
    this.dice = Array.from({ length: this.left }, () => 1 + Math.floor(this.random() * 6));
    this.rolled = true;
    this.farkled = bestOf(this.dice).score === 0;
    return true;
  }

  /** After a farkle has been seen: the turn's points are gone and play passes on. */
  passAfterFarkle() {
    if (!this.farkled) return false;
    this.turn = 1 - this.turn;
    this.startTurn();
    return true;
  }

  /**
   * Set dice from the roll aside, by position. Every one chosen must score.
   * @returns {number} the points added to the turn, or 0 if the choice is not allowed
   */
  setAside(picks) {
    if (!this.rolled || this.farkled || !picks.length) return 0;
    const unique = [...new Set(picks)].filter(i => i >= 0 && i < this.dice.length);
    const score = scoreSet(unique.map(i => this.dice[i]));
    if (!score) return 0;
    this.points += score;
    this.left -= unique.length;
    if (this.left === 0) this.left = 6;          // all six scored: roll them all again
    this.dice = [];
    this.rolled = false;
    return score;
  }

  /** Keep the turn's points and pass the dice. Not allowed with a roll still on the table, or with nothing earned. */
  bank() {
    if (this.winner != null || this.rolled || this.points === 0) return false;
    this.totals[this.turn] += this.points;
    if (this.totals[this.turn] >= this.target) { this.winner = this.turn; this.points = 0; return true; }
    this.turn = 1 - this.turn;
    this.startTurn();
    return true;
  }

  /**
   * What a sensible opponent does next: after a roll, which dice to set aside;
   * otherwise whether to bank or roll again. It takes more risk with many dice
   * left and less with few, and banks at once if that wins.
   * @returns {{act: 'aside', picks: number[]} | {act: 'bank'} | {act: 'roll'}}
   */
  advise() {
    if (this.rolled) return { act: 'aside', picks: bestOf(this.dice).picks };
    if (this.points === 0) return { act: 'roll' };
    if (this.totals[this.turn] + this.points >= this.target) return { act: 'bank' };
    const enough = { 6: Infinity, 5: 2000, 4: 1000, 3: 400, 2: 300, 1: 250 }[this.left];
    return { act: this.points >= enough ? 'bank' : 'roll' };
  }
}
