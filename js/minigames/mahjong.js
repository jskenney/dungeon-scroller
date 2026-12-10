// Mahjong solitaire: 144 tiles stacked in the classic "turtle" layout, cleared
// by taking matching pairs of free tiles. Rules only: no drawing.
//
// Positions are in half-tile steps: a tile at (x, y, z) covers x to x+2 and
// y to y+2 on layer z. A tile is free when nothing lies on top of any part of
// it, and it has no neighbour on its left or none on its right.
//
// Faces: three suits (dots, bamboo, characters) numbered 1 to 9, four winds
// and three dragons, four of each; plus four flowers and four seasons, where
// any flower matches any flower and any season any season.

export const SUITS = ['dot', 'bam', 'chr'];
export const WINDS = ['east', 'south', 'west', 'north'];
export const DRAGONS = ['red', 'green', 'white'];

/** The 144 faces of a set, as { id, group }: two tiles match when their groups are equal. */
export function tileSet() {
  const faces = [];
  for (const suit of SUITS) for (let n = 1; n <= 9; n++) for (let copy = 0; copy < 4; copy++) faces.push({ id: `${suit}_${n}`, group: `${suit}_${n}` });
  for (const wind of WINDS) for (let copy = 0; copy < 4; copy++) faces.push({ id: `wind_${wind}`, group: `wind_${wind}` });
  for (const dragon of DRAGONS) for (let copy = 0; copy < 4; copy++) faces.push({ id: `dragon_${dragon}`, group: `dragon_${dragon}` });
  for (let n = 1; n <= 4; n++) faces.push({ id: `flower_${n}`, group: 'flower' });
  for (let n = 1; n <= 4; n++) faces.push({ id: `season_${n}`, group: 'season' });
  return faces;
}

/** The turtle: 144 places as [x, y, z]. */
export function turtleLayout() {
  const places = [];
  const row = (z, y, from, count) => { for (let i = 0; i < count; i++) places.push([(from + i) * 2, y * 2, z]); };
  // Bottom layer: eight rows of differing lengths, one tile off the left edge and two off the right.
  [[1, 12], [3, 8], [2, 10], [1, 12], [1, 12], [2, 10], [3, 8], [1, 12]].forEach(([from, count], y) => row(0, y, from, count));
  places.push([0, 7, 0], [26, 7, 0], [28, 7, 0]);
  for (let y = 1; y <= 6; y++) row(1, y, 4, 6);       // 6 × 6
  for (let y = 2; y <= 5; y++) row(2, y, 5, 4);       // 4 × 4
  for (let y = 3; y <= 4; y++) row(3, y, 6, 2);       // 2 × 2
  places.push([13, 7, 4]);                            // the cap, resting on all four
  return places;
}

const overlaps = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;

export class Mahjong {
  /** @param {{random?: () => number, layout?: number[][]}} [o] */
  constructor({ random = Math.random, layout = turtleLayout() } = {}) {
    this.random = random;
    this.layout = layout;
    this.deal();
  }

  /**
   * Lay out a new game that can certainly be cleared. The faces are handed out
   * by playing the game backwards: two free places are taken from a full
   * layout and given a matching pair, again and again until none are left.
   */
  deal() {
    this.tiles = this.arrange(this.layout.map(([x, y, z]) => ({ x, y, z })), tileSet());
    this.history = [];
    this.pairs = 0;
    return this;
  }

  /** Give faces to places so that the result can be cleared. `faces` must hold matching pairs for every place. */
  arrange(places, faces) {
    // Pair up the faces by group, then shuffle the pairs.
    const byGroup = new Map();
    for (const face of faces) { if (!byGroup.has(face.group)) byGroup.set(face.group, []); byGroup.get(face.group).push(face); }
    const pairs = [];
    for (const list of byGroup.values()) {
      this.shuffle(list);
      for (let i = 0; i + 1 < list.length; i += 2) pairs.push([list[i], list[i + 1]]);
    }
    for (let attempt = 0; attempt < 200; attempt++) {
      this.shuffle(pairs);
      const left = places.map((p, i) => ({ ...p, i })), given = new Array(places.length), order = [];
      let n = 0, stuck = false;
      while (left.length) {
        const free = left.filter(t => Mahjong.freeAmong(t, left));
        if (free.length < 2) { stuck = true; break; }
        const a = free.splice(Math.floor(this.random() * free.length), 1)[0];
        const b = free[Math.floor(this.random() * free.length)];
        [given[a.i], given[b.i]] = pairs[n++];
        order.push([a.i, b.i]);
        left.splice(left.indexOf(a), 1); left.splice(left.indexOf(b), 1);
      }
      // (The order the pairs were laid in is one way to clear the result; it is kept for testing and for hints.)
      if (!stuck) this.solution = order;
      if (!stuck) return places.map((p, i) => ({ id: i, x: p.x, y: p.y, z: p.z, face: given[i].id, group: given[i].group, gone: false }));
    }
    throw new Error('could not lay out a game that can be cleared');
  }

  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(this.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  /** Is a tile free among the given tiles: nothing on it, and open on the left or on the right? */
  static freeAmong(tile, tiles) {
    let left = false, right = false;
    for (const other of tiles) {
      if (other === tile) continue;
      if (other.z === tile.z + 1 && overlaps(other, tile)) return false;
      if (other.z === tile.z && Math.abs(other.y - tile.y) < 2) {
        if (other.x === tile.x - 2) left = true;
        if (other.x === tile.x + 2) right = true;
      }
    }
    return !(left && right);
  }

  get remaining() { return this.tiles.filter(t => !t.gone); }
  get won() { return this.tiles.every(t => t.gone); }
  isFree(tile) { return !tile.gone && Mahjong.freeAmong(tile, this.remaining); }

  /** Every pair that could be taken now. */
  moves() {
    const free = this.remaining.filter(t => Mahjong.freeAmong(t, this.remaining)), found = [];
    for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) if (free[i].group === free[j].group) found.push([free[i], free[j]]);
    return found;
  }

  /** Nothing can be taken, though tiles remain. */
  get stuck() { return !this.won && this.moves().length === 0; }

  /** Take a pair, if both are free and they match. */
  take(a, b) {
    if (!a || !b || a === b || a.group !== b.group || !this.isFree(a) || !this.isFree(b)) return false;
    a.gone = b.gone = true;
    this.history.push([a.id, b.id]);
    this.pairs++;
    return true;
  }

  /** Put the last pair back. */
  undo() {
    const last = this.history.pop();
    if (!last) return false;
    for (const id of last) this.tiles[id].gone = false;
    this.pairs--;
    return true;
  }

  /**
   * Mix the faces of the tiles still on the table, leaving a position that can be cleared. Past moves can no longer be undone.
   * @returns {boolean} false when the tiles that are left cannot be cleared in any arrangement
   */
  reshuffle() {
    const left = this.remaining;
    if (left.length < 2) return false;
    // What is left may be impossible to clear however the faces fall (one tile sitting on the last other one, say).
    let arranged;
    try { arranged = this.arrange(left.map(t => ({ x: t.x, y: t.y, z: t.z })), left.map(t => ({ id: t.face, group: t.group }))); } catch { return false; }
    left.forEach((tile, i) => { tile.face = arranged[i].face; tile.group = arranged[i].group; });
    this.history = [];
    return true;
  }
}
