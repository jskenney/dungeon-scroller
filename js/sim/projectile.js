// Things that fly or erupt: bolts, arrows, stones, and delayed ground bursts.
// One with a `sprite` is drawn from the projectile sheet; the rest are drawn as particles.

import { slopeSurface } from '../level/level.js';

let nextId = 1;
/** How much harder than its damage a shot of an element knocks a physical thing. */
const KNOCK_BY = { wind: 3, earth: 2.5 };
/** How many drops of loose water a water shot leaves, and a water mage's wave. */
const WATER_SHOT = 6;
/** How far round itself a wind shot moves loose water (px). */
const GUST_REACH = 40;
export const WATER_WAVE = 12;

export class Projectile {
  /**
   * @param {object} o  {team: 'hero'|'enemy', x, y, vx, vy, gravity, range, damage,
   *                     effect, pierce, radius, color, owner, sprite}
   */
  constructor(o) {
    Object.assign(this, { gravity: 0, pierce: false, radius: 6, effect: null, color: '#ffffff', sprite: null, element: null }, o);
    this.id = nextId++;
    this.kind = 'bolt';
    this.prev = { x: this.x, y: this.y };
    this.left = o.range;          // distance still to travel
    this.struck = new Set();      // targets already hit (a piercing shot hits each once)
    this.gone = false;
  }

  update(world, dt) {
    this.prev = { x: this.x, y: this.y };
    this.vy += this.gravity * dt;
    // Wind and fans bend a shot's path a little.
    const air = world.physics?.air(this.x, this.y);
    if (air && (air.x || air.y)) { this.vx += (air.x - this.vx) * 0.4 * dt; this.vy += (air.y - this.vy) * 0.4 * dt; }
    const dx = this.vx * dt, dy = this.vy * dt;
    this.x += dx; this.y += dy;
    this.left -= Math.hypot(dx, dy);
    const level = world.level, r = this.radius * 0.5;
    // Strike first: a crate is both a target and an obstacle, and should break.
    const hitArea = { l: this.x - this.radius, t: this.y - this.radius, r: this.x + this.radius, b: this.y + this.radius };
    const before = this.struck.size;
    // A physical thing in the way (found before the strike, which may break it) stops the shot and is knocked by it.
    const physics = world.physics, element = physics ? this.element : null;
    const thing = physics?.thingAt(this.x, this.y, r) ?? null;
    // A fire shot that flies into water goes out; a water shot that flies into flames bursts there.
    if (element === 'fire' && physics.wetAt(this.x, this.y)) { world.events.push({ type: 'douse', x: this.x, y: this.y }); this.gone = true; return; }
    if (element === 'water' && physics.inFlames(hitArea)) { this.burst(world); this.gone = true; return; }
    // Wind that has passed through flames carries fire with it, and then lights what it hits as a fire shot does.
    if (element === 'wind') {
      if (!this.alight && physics.inFlames(hitArea)) this.alight = true;
      physics.gust(this.x, this.y, GUST_REACH, this.vx * 0.6, this.vy * 0.6);
    }
    const lights = element === 'fire' || this.alight;
    // Fire lights again a fire that water put out, and sets alight what it hits, if that can burn: before the strike, which would break a crate first.
    if (lights) physics.relight(hitArea);
    if (thing && lights) physics.kindle(thing);
    world.strike(this, hitArea, this.struck);
    if (thing) physics.knock(thing, this.x, this.y, this.vx, this.vy, (this.damage ?? 0) * (KNOCK_BY[element] ?? 1));
    // Each thing struck gets the impact picture; a piercing shot carries on.
    if (this.struck.size > before) this.impact(world);
    if (this.struck.size && !this.pierce) { this.burst(world); this.gone = true; return; }
    const blocked = (thing && !thing.object.gone && thing.object.thing === thing) || level.rectsIn(this.x - r, this.y - r, this.x + r, this.y + r).some(q => q.kind === 'solid')
      || level.slopesIn(this.x, this.y, this.x, this.y).some(s => this.y > slopeSurface(s, this.x));
    if (blocked) { this.impact(world); this.burst(world); }
    // Running out of range is not a hit: the shot simply ends.
    if (blocked || this.left <= 0 || this.y > level.height + 300) this.gone = true;
  }

  /** A water shot ends as loose water, thrown on the way it was going: enough to put a fire out. */
  burst(world) {
    if (this.element !== 'water' || !world.physics || this.spent) return;
    this.spent = true;
    world.physics.spray(this.x - Math.sign(this.vx) * 6, this.y, this.vx * 0.25, this.vy * 0.25 - 40, WATER_SHOT);
  }

  /** Tell the display where this shot hit something, and which way it was going. */
  impact(world) {
    world.events.push({ type: 'impact', sprite: this.sprite, team: this.team, color: this.color, x: this.x, y: this.y, vx: this.vx, vy: this.vy });
  }
}

/** A burst that appears at a spot, warns for `delay` seconds, then damages what stands in it. */
export class Eruption {
  constructor(o) {
    Object.assign(this, { radius: 56, delay: 0.5, color: '#7fe3c8', effect: null, element: null }, o);
    this.id = nextId++;
    this.kind = 'eruption';
    this.prev = { x: this.x, y: this.y };
    this.age = 0;
    this.burst = false;
    this.gone = false;
  }

  update(world, dt) {
    this.age += dt;
    if (!this.burst && this.age >= this.delay) {
      this.burst = true;
      const area = { l: this.x - this.radius, t: this.y - 110, r: this.x + this.radius, b: this.y + 8 };
      // A burst from the ground throws what is standing in it upwards and outwards.
      const tossed = world.physics?.thingsIn(area) ?? [];
      world.strike(this, area, new Set());
      for (const thing of tossed) world.physics.knock(thing, thing.last.x, thing.last.y, (thing.last.x - this.x) / this.radius, -1.5, (this.damage ?? 0) * 1.5);
      // A burst of an element does that element's work too (a burst of fire lights what stands in it).
      if (this.element && this.element !== 'earth' && world.physics) world.castElement(this.element, area, 1, this.damage ?? 0);
    }
    if (this.age > this.delay + 0.35) this.gone = true;
  }
}
