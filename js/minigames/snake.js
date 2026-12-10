// Snake, the old arcade game. Rules only: no drawing.
// The snake moves one square at a time, grows by one for each apple it eats,
// and the game ends when it runs into a wall or itself.

export const DIRECTIONS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class Snake {
  /** @param {{cols?: number, rows?: number, random?: () => number}} [o] */
  constructor({ cols = 20, rows = 14, random = Math.random } = {}) {
    // (The snake starts three squares long, with room ahead of it.)
    this.cols = Math.max(6, Math.floor(cols)); this.rows = Math.max(3, Math.floor(rows)); this.random = random;
    this.reset();
  }

  reset() {
    const y = Math.floor(this.rows / 2), x = Math.floor(this.cols / 3);
    this.body = [[x, y], [x - 1, y], [x - 2, y]];     // head first
    this.heading = 'right';
    this.turns = [];                                  // turns asked for and not yet made
    this.eaten = 0;
    this.over = false;
    this.placeApple();
  }

  placeApple() {
    const free = [];
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) if (!this.covers(x, y)) free.push([x, y]);
    this.apple = free.length ? free[Math.floor(this.random() * free.length)] : null;
  }

  covers(x, y) { return this.body.some(([bx, by]) => bx === x && by === y); }

  /**
   * Ask to turn. Turns are taken one per step, so two quick key presses both
   * count; a turn straight back on itself is ignored.
   */
  turn(direction) {
    if (!DIRECTIONS[direction] || this.turns.length >= 2) return;
    const from = this.turns[this.turns.length - 1] ?? this.heading;
    const [fx, fy] = DIRECTIONS[from], [tx, ty] = DIRECTIONS[direction];
    if (direction === from || (fx + tx === 0 && fy + ty === 0)) return;
    this.turns.push(direction);
  }

  /** Move one square. @returns {'moved' | 'ate' | 'died' | 'full' | null} */
  step() {
    if (this.over) return null;
    if (this.turns.length) this.heading = this.turns.shift();
    const [dx, dy] = DIRECTIONS[this.heading], [hx, hy] = this.body[0];
    const x = hx + dx, y = hy + dy;
    const eats = Boolean(this.apple) && this.apple[0] === x && this.apple[1] === y;
    // The tail moves out of the way this step, unless the snake is growing.
    const blocked = (eats ? this.body : this.body.slice(0, -1)).some(([bx, by]) => bx === x && by === y);
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows || blocked) { this.over = true; return 'died'; }
    this.body.unshift([x, y]);
    if (!eats) { this.body.pop(); return 'moved'; }
    this.eaten++;
    this.placeApple();
    if (!this.apple) { this.over = true; return 'full'; }
    return 'ate';
  }
}
