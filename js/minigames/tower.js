// The building-blocks game: a block slides from side to side above a tower and
// is dropped onto it. Whatever hangs over the edge of the block below is cut
// off, so the tower narrows with every careless drop. A block that misses
// altogether ends the game. Rules only: no drawing.

export class Tower {
  /**
   * @param {object} [o]
   * @param {number} [o.width]    how wide the play area is
   * @param {number} [o.block]    how wide the first block is
   * @param {number} [o.speed]    how fast the block slides at first, in units a second
   * @param {number} [o.snap]     a drop this close to perfect counts as perfect
   */
  constructor({ width = 320, block = 120, speed = 150, snap = 4 } = {}) {
    // (The first block has to leave room to slide.)
    Object.assign(this, { width, first: Math.max(8, Math.min(block, width * 0.8)), baseSpeed: speed, snap });
    this.reset();
  }

  reset() {
    // Each placed block: {x: left edge, w: width}. The first is the foundation.
    this.blocks = [{ x: (this.width - this.first) / 2, w: this.first }];
    this.over = false;
    this.perfect = 0;                 // perfect drops in a row
    this.launch();
  }

  /** Blocks placed on the foundation. */
  get height() { return this.blocks.length - 1; }
  get top() { return this.blocks[this.blocks.length - 1]; }
  get speed() { return this.baseSpeed * (1 + this.height * 0.07); }

  /** Send the next block in from one side, then the other. */
  launch() {
    const w = this.top.w, fromLeft = this.height % 2 === 0;
    this.moving = { x: fromLeft ? 0 : this.width - w, w, direction: fromLeft ? 1 : -1 };
  }

  /** Slide the block for `dt` seconds, turning round at the sides. */
  update(dt) {
    if (this.over) return;
    const m = this.moving;
    m.x += m.direction * this.speed * dt;
    if (m.x <= 0) { m.x = -m.x; m.direction = 1; }
    const limit = this.width - m.w;
    if (m.x >= limit) { m.x = limit - (m.x - limit); m.direction = -1; }
  }

  /**
   * Let the block fall.
   * @returns {'perfect' | 'placed' | 'missed' | null}  and `this.cut` is the piece that fell away, if any
   */
  drop() {
    if (this.over) return null;
    const below = this.top, m = this.moving;
    this.cut = null;
    if (Math.abs(m.x - below.x) <= this.snap) {
      this.blocks.push({ x: below.x, w: below.w });
      this.perfect++;
      this.launch();
      return 'perfect';
    }
    const left = Math.max(m.x, below.x), right = Math.min(m.x + m.w, below.x + below.w);
    // Less than a sliver of overlap counts as a miss: nothing that thin could carry the next block.
    if (right - left < 2) { this.over = true; this.cut = { x: m.x, w: m.w }; return 'missed'; }
    this.cut = m.x < below.x ? { x: m.x, w: below.x - m.x } : { x: right, w: m.x + m.w - right };
    this.blocks.push({ x: left, w: right - left });
    this.perfect = 0;
    this.launch();
    return 'placed';
  }
}
