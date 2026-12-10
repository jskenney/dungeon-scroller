// Real physics for the things in a level: crates that fall, tumble, stack and
// float. The hero and the enemies keep their own movement rules (js/sim/physics.js),
// which is what makes them feel right to steer; this joins the two.
//
// The engine is the one from Physics Workshop, vendored as one file. It works in
// metres with y pointing up; the game works in art pixels with y pointing down.
// Everything that crosses between them goes through the four functions below.
//
// How the two meet:
//   - The level's tiles are fixed bodies in the engine, so objects rest on the
//     same floors, stairs and slopes the hero walks on.
//   - The hero is mirrored in the engine as a body that is steered to wherever the
//     game's own rules put it. It pushes objects; nothing pushes it.
//   - Each object's top is offered back to the game as a one-way platform, so the
//     hero can land and stand on it, and is carried when it moves.
//   - A hero standing on something presses down on it with the hero's weight.
//   - Shots stop at an object and knock it. Enemies cannot walk or see through
//     one, and one that lands on an enemy fast enough hurts it.
//
// Pure simulation: no drawing, no DOM.

import { allMaterials, createPlanckWorld, emptyScene, DROP_AREA } from '../../vendor/physics-workshop.mjs';
import { TILE } from '../level/level.js';
import { isFree } from './physics.js';

/** Art pixels in a metre. A tile is two metres; a hero is a little over one. */
export const PX_PER_M = 48;
const mx = x => x / PX_PER_M;
const my = y => -y / PX_PER_M;
const px = x => x * PX_PER_M;
const py = y => -y * PX_PER_M;

const HERO = '@hero';
/** The hero's mirror stops this far above the feet (px), so that it never rests on what the hero stands on: the hero's weight is a force instead. */
const FOOT_GAP = 6;
/** How dense a hero is, on the engine's scale where water is 1. */
const HERO_DENSITY = 1;
/** The fastest a hero can shove a light thing along (px/s), and the weight (kg) at which pushing starts to be slower than that. */
const PUSH_SPEED = 110;
const EASY_PUSH = 0.6;
/** A thing tilted more than this (radians) from square has no flat top to stand on. */
const FLAT = 0.3;
/** How far a hero's feet may be below a thing's top and still count as standing on it, not beside it (px). */
const ON_TOP = 8;
/** A shot's knock on a thing, in kg·m/s for each point of damage, and the most one shot can give. */
const KNOCK = 0.05;
const KNOCK_MOST = 1.5;
/**
 * A thing going faster than this (m/s) hurts whoever it lands on or runs into. The damage is
 * CRUSH × √mass (kg) × speed (m/s), and CRUSH_MOST at most: a wooden crate (0.28 kg) off a ledge two
 * tiles up (8.9 m/s) does about 16, half a skeleton's health; a stone one (1.2 kg) about 35.
 */
const CRUSH_SPEED = 4;
const CRUSH = 3.5;
const CRUSH_MOST = 80;
/** Things resting on the hero's head that weigh this much (kg) or more between them pin the hero: it cannot jump, and it is hurt while it stays under them. */
export const PIN_WEIGHT = 1;
/** A thing sliding or tumbling into the hero faster than this (px/s) moves the hero along with it. */
const NUDGE_SPEED = 20;
/** How much of the screen one drop of loose water stands for (px²), and how few drops round somebody still count as water. */
const DROP_PX2 = DROP_AREA * PX_PER_M * PX_PER_M;
const FEW_DROPS = 4;
/** The most drops a level's own water may take of the engine's 900, and how long water thrown by a spell lasts (s) before it dries up. */
const LEVEL_DROPS = 720;
const SPELL_WATER = 15;
/** How thick a fan is, front to back (px). */
const FAN_DEPTH = 18;
/** Quarter turns anticlockwise from pointing right, as the engine counts a fan's direction. */
const TURNS = { right: 0, up: 1, left: 2, down: 3 };
/** How many signals there are (the engine's own number). */
export const SIGNALS = 4;
/** How thick a pressure plate is (px), and how many drops are kept free of taps for spells. */
const PLATE_DEPTH = 10;
const SPELL_ROOM = 150;
/** How hard a gear's motor turns (N·m). */
const GEAR_TORQUE = 60;
/** Magnets are this many times the engine's usual strength: at a tile's distance the usual pull cannot overcome a steel crate's grip on the floor. */
const MAGNET_TIMES = 6;
/** How thick the slab of a conveyor, a trampoline, a trapdoor or a lift is (px). */
const SLAB = 14;
/** How fast a conveyor carries what is on it (px/s): the engine's 3 m/s. */
const BELT_SPEED = 3 * PX_PER_M;
/** How fast a hero leaves a trampoline (px/s upwards), and a lift's speed if the level gives none (px/s). */
export const BOUNCE = 1100;
/** How fast a launcher throws (px/s). */
const LAUNCH = 1300;
const LIFT_SPEED = 80;
/** How near a rope a hero has to be to take hold of it (px). */
const ROPE_REACH = 16;
const signalOf = (v) => (Number.isInteger(v) && v >= 0 && v < SIGNALS ? v : undefined);

const STILL_AIR = Object.freeze({ x: 0, y: 0 });
const NO_WATER = Object.freeze({ count: 0, x: [], y: [], vx: [], vy: [] });

export class PhysicsBridge {
  /**
   * @param {import('../level/level.js').Level} level
   * @param {{pools?: {col: number, row: number, cols: number, rows: number}[]}} [settings]  the level's `physics` entry
   */
  constructor(level, settings = {}) {
    this.level = level;
    const doc = emptyScene();
    doc.world.bounds = { minX: mx(-TILE), minY: my(level.height + TILE * 4), maxX: mx(level.width + TILE), maxY: my(-TILE * 4) };
    doc.bodies = [...terrainBodies(level)];
    /** Still water: {l, t, r, b} in pixels, for drawing and for knowing what is afloat. */
    this.pools = (settings.pools ?? []).map((p, i) => {
      const rect = { l: p.col * TILE, t: p.row * TILE + (p.inset ?? 0), r: (p.col + p.cols) * TILE, b: (p.row + p.rows) * TILE };
      doc.bodies.push({ id: `@pool${i}`, kind: 'fixed', material: 'ice', shapes: [box(rect)], pose: centre(rect), props: { role: 'water' } });
      return rect;
    });
    // ---- wind: a steady one across the whole level (-5 to 5; each unit is 1.5 m/s to the right), and fans
    doc.world.wind = Math.max(-5, Math.min(5, settings.wind ?? 0));
    /** Fans: {rect, dir} in pixels, for drawing. Each blows along its direction for 7 m (336 px), hardest close to. */
    this.fans = (settings.fans ?? []).map((f, i) => {
      const l = f.col * TILE, t = f.row * TILE, dir = f.dir in TURNS ? f.dir : 'right';
      // A grate against the back of its tile, blowing across the tile and beyond.
      const rect = dir === 'right' ? { l, t, r: l + FAN_DEPTH, b: t + TILE } : dir === 'left' ? { l: l + TILE - FAN_DEPTH, t, r: l + TILE, b: t + TILE }
        : dir === 'up' ? { l, t: t + TILE - FAN_DEPTH, r: l + TILE, b: t + TILE } : { l, t, r: l + TILE, b: t + FAN_DEPTH };
      doc.bodies.push({ id: `@fan${i}`, kind: 'fixed', material: 'steel', shapes: [box(rect)], pose: centre(rect), props: { role: 'fan', dir: TURNS[dir], signal: signalOf(f.signal) } });
      return { rect, dir, signal: signalOf(f.signal) };
    });
    // ---- fire: places that burn for ever, unless loose water puts them out
    /** Fires: {id, rect, out} in pixels. */
    this.fires = (settings.fires ?? []).map((f, i) => {
      const rect = { l: f.col * TILE, t: f.row * TILE + (f.inset ?? 0), r: (f.col + (f.cols ?? 1)) * TILE, b: (f.row + (f.rows ?? 1)) * TILE };
      doc.bodies.push({ id: `@fire${i}`, kind: 'fixed', material: 'stone', shapes: [box(rect)], pose: centre(rect), props: { role: 'fire' } });
      return { id: `@fire${i}`, rect, out: false };
    });
    // ---- loose water: a place filled with drops when the level starts, which then pour and find their own level
    // The engine holds 900 drops. A level may fill at most LEVEL_DROPS of them, so that there is always room for the
    // water that spells throw: if it asks for more, every body of water is made shallower by the same share.
    const asked = (settings.water ?? []).map(w => ({ l: w.col * TILE, t: w.row * TILE + (w.inset ?? 0), r: (w.col + (w.cols ?? 1)) * TILE, b: (w.row + (w.rows ?? 1)) * TILE }));
    const wanted = asked.reduce((sum, r) => sum + (r.r - r.l) * (r.b - r.t), 0) / DROP_PX2;
    const share = Math.min(1, LEVEL_DROPS / Math.max(1, wanted));
    for (const [i, r] of asked.entries()) {
      const rect = { ...r, t: r.b - (r.b - r.t) * share };
      doc.bodies.push({ id: `@water${i}`, kind: 'fixed', material: 'ice', shapes: [box(rect)], pose: centre(rect), props: { role: 'liquid' } });
    }
    // ---- taps: pour loose water the way they point (down unless told), while their signal is on if they have one
    /** Taps: {rect, dir, signal} in pixels. */
    this.taps = (settings.taps ?? []).map((t, i) => {
      const x = (t.col + 0.5) * TILE, y = t.row * TILE + 20, dir = t.dir in TURNS ? t.dir : 'down';
      const rect = { l: x - 16, t: y - 16, r: x + 16, b: y + 16 };
      doc.bodies.push({ id: `@tap${i}`, kind: 'fixed', material: 'steel', shapes: [box(rect)], pose: centre(rect), props: { role: 'tap', dir: TURNS[dir], signal: signalOf(t.signal) } });
      return { rect, dir, signal: signalOf(t.signal) };
    });
    // ---- magnets: pull steel things towards them from up to 5 m (240 px), while their signal is on if they have one
    /** Magnets: {rect, signal} in pixels. */
    this.magnets = (settings.magnets ?? []).map((m, i) => {
      const x = (m.col + 0.5) * TILE, y = (m.row + 0.5) * TILE;
      const rect = { l: x - 24, t: y - 24, r: x + 24, b: y + 24 };
      doc.bodies.push({ id: `@magnet${i}`, kind: 'fixed', material: 'steel', shapes: [box(rect)], pose: centre(rect), props: { role: 'magnet', signal: signalOf(m.signal) } });
      return { rect, signal: signalOf(m.signal) };
    });
    // ---- gears: toothed wheels on a pin in the wall. One with a speed is driven; gears that touch turn each other.
    /** Gears: {id, x, y, r, angle} in pixels and radians as seen on screen. */
    this.gears = (settings.gears ?? []).map((g, i) => {
      const x = (g.col + 0.5) * TILE, y = (g.row + 0.5) * TILE, r = g.radius ?? 60, id = `@gear${i}`;
      doc.bodies.push({ id, kind: 'dynamic', material: 'steel', shapes: [{ type: 'circle', r: mx(r) }], pose: { x: mx(x), y: my(y), angle: 0 }, props: { role: 'gear' } });
      const driven = Boolean(g.speed);
      doc.joints.push({ id: `@axle${i}`, type: 'revolute', a: id, b: null, anchor: [mx(x), my(y)],
        params: driven ? { motor: true, motorSpeed: -g.speed,          // the engine counts anticlockwise as seen on screen; a level's speed is clockwise
           maxTorque: GEAR_TORQUE, ...(signalOf(g.signal) !== undefined ? { waitFor: signalOf(g.signal) } : {}) } : {} });
      // The top of a gear can be stood on; it carries whoever does the way it turns.
      const top = { l: x - r * 0.5, t: y - r - 4, r: x + r * 0.5, b: y - r + 8, kind: 'platform' };
      level.dynamic.push(top);
      return { id, x, y, r, angle: 0, spin: 0, top, dx: 0, dy: 0 };
    });
    // ---- warmth: the level's temperature (66 °F unless told), and heaters, which melt ice near them and set alight what can burn
    if (Number.isFinite(settings.temperature)) doc.world.temperature = Math.max(-60, Math.min(250, settings.temperature));
    /** Heaters: {rect, signal} in pixels. */
    this.heaters = (settings.heaters ?? []).map((h, i) => {
      const x = (h.col + 0.5) * TILE, y = (h.row + 0.5) * TILE, rect = { l: x - 22, t: y - 22, r: x + 22, b: y + 22 };
      doc.bodies.push({ id: `@heater${i}`, kind: 'fixed', material: 'steel', shapes: [box(rect)], pose: centre(rect), props: { role: 'heater', signal: signalOf(h.signal) } });
      return { rect, signal: signalOf(h.signal) };
    });
    // ---- fog and smoke: nothing to the engine; they hide the hero from enemies
    /** Clouds: {rect, kind: 'fog' | 'smoke'} in pixels. */
    this.clouds = [...(settings.fog ?? []).map(c => ({ ...c, kind: 'fog' })), ...(settings.smoke ?? []).map(c => ({ ...c, kind: 'smoke' }))]
      .map(c => ({ kind: c.kind, rect: { l: c.col * TILE, t: c.row * TILE, r: (c.col + (c.cols ?? 1)) * TILE, b: (c.row + (c.rows ?? 1)) * TILE } }));
    /** Flat things the game's own collision stands people on, which are not tiles: each {rect} is in level.dynamic. */
    const slab = (col, row, cols, atTop) => atTop
      ? { l: col * TILE, t: row * TILE, r: (col + cols) * TILE, b: row * TILE + SLAB }
      : { l: col * TILE, t: (row + 1) * TILE - SLAB, r: (col + cols) * TILE, b: (row + 1) * TILE };
    // ---- conveyors: a belt on the floor of its tiles that carries along whatever is on it
    /** Conveyors: {rect, dir: 1 | -1} in pixels. */
    this.conveyors = (settings.conveyors ?? []).map((c, i) => {
      const rect = slab(c.col, c.row, c.cols ?? 1, false), dir = c.dir === 'left' ? -1 : 1;
      doc.bodies.push({ id: `@belt${i}`, kind: 'fixed', material: 'rubber', shapes: [box(rect)], pose: centre(rect), props: { role: 'conveyor', dir: dir > 0 ? 0 : 2 } });
      level.dynamic.push({ ...rect, kind: 'solid' });
      return { rect, dir };
    });
    // ---- trampolines: a springy pad on the floor of its tile
    /** Trampolines: {rect} in pixels. */
    this.trampolines = (settings.trampolines ?? []).map((t, i) => {
      const rect = slab(t.col, t.row, t.cols ?? 1, false);
      doc.bodies.push({ id: `@tramp${i}`, kind: 'fixed', material: 'rubber', shapes: [box(rect)], pose: centre(rect), props: { role: 'trampoline' } });
      level.dynamic.push({ ...rect, kind: 'solid' });
      return { rect };
    });
    // ---- launchers: a pad on the floor of its tile that throws whatever lands on it, up or up and to one side
    /** Launchers: {rect, dir: 'up' | 'left' | 'right'} in pixels. */
    this.launchers = (settings.launchers ?? []).map((l, i) => {
      const rect = slab(l.col, l.row, l.cols ?? 1, false), dir = l.dir === 'left' || l.dir === 'right' ? l.dir : 'up';
      // The engine's launcher kicks along one arrow; a sideways one is turned to point up and across.
      const c = centre(rect);
      doc.bodies.push({ id: `@launch${i}`, kind: 'fixed', material: 'steel', shapes: [box(rect)], pose: { ...c, angle: dir === 'up' ? 0 : dir === 'right' ? -Math.PI / 5 : Math.PI / 5 }, props: { role: 'launcher', dir: 1 } });
      level.dynamic.push({ ...rect, kind: 'solid' });
      return { rect, dir };
    });
    // ---- trapdoors: a slab across the top of its tiles that holds until its signal comes on, then falls
    /** Trapdoors: {id, rect, signal, open, solid, at} in pixels. */
    this.trapdoors = (settings.trapdoors ?? []).map((t, i) => {
      const rect = slab(t.col, t.row, t.cols ?? 1, true), id = `@trap${i}`, solid = { ...rect, kind: 'solid' };
      // (A little narrower in the engine than the gap it covers, so that it drops cleanly and does not wedge.)
      const loose = { ...rect, l: rect.l + 3, r: rect.r - 3 };
      doc.bodies.push({ id, kind: 'dynamic', material: 'wood', shapes: [box(loose)], pose: centre(loose), props: { role: 'trapdoor', signal: signalOf(t.signal) ?? 0 } });
      level.dynamic.push(solid);
      return { id, rect, signal: signalOf(t.signal) ?? 0, open: false, solid, at: { x: (rect.l + rect.r) / 2, y: (rect.t + rect.b) / 2, angle: 0 } };
    });
    // ---- lifts: a slab that travels between its tile and another, there and back, for ever (or while its signal is on)
    /** Lifts: {id, hw, hh, top, dx, dy, last} in pixels. `top` is a one-way platform in level.dynamic. */
    this.lifts = (settings.lifts ?? []).map((l, i) => {
      const rect = slab(l.col, l.row, l.cols ?? 1, true), id = `@lift${i}`, c = centre(rect);
      const to = { x: c.x + mx((l.to.col - l.col) * TILE), y: c.y - mx((l.to.row - l.row) * TILE) };
      doc.bodies.push({ id, kind: 'dynamic', material: 'steel', shapes: [box(rect)], pose: c });
      doc.joints.push({ id: `@rail${i}`, type: 'slider', a: id, b: null, anchor: [c.x, c.y], anchorB: [to.x, to.y],
        params: { motor: true, motorSpeed: mx(l.speed ?? LIFT_SPEED), piston: true, ...(signalOf(l.signal) !== undefined ? { waitFor: signalOf(l.signal) } : {}) } });
      const top = { l: rect.l, t: rect.t, r: rect.r, b: rect.b, kind: 'platform' };
      level.dynamic.push(top);
      return { id, hw: (rect.r - rect.l) / 2, hh: SLAB / 2, top, dx: 0, dy: 0, last: { x: (rect.l + rect.r) / 2, y: (rect.t + rect.b) / 2 } };
    });
    // ---- timers: turn a signal on for good so many seconds after the level starts
    this.timers = (settings.timers ?? []).map(t => ({ seconds: Math.max(0, t.seconds ?? 0), signal: signalOf(t.signal) ?? 0 }));
    this.clock = 0;
    // ---- pressure plates: on the floor of their tile. Each turns a signal on: for good once pressed, or (hold) only while something is on it.
    /** Plates: {rect, signal, hold, down} in pixels. */
    this.plates = (settings.plates ?? []).map(p => ({ rect: { l: p.col * TILE + 8, t: (p.row + 1) * TILE - PLATE_DEPTH, r: (p.col + 1) * TILE - 8, b: (p.row + 1) * TILE }, signal: signalOf(p.signal) ?? 0, hold: Boolean(p.hold), down: false }));
    /** Which signals are on, and which have been turned on for good (by a lever, or a plate that does not need holding). */
    this.signals = Array(SIGNALS).fill(false);
    this.latched = Array(SIGNALS).fill(false);
    /** The scene the engine will be made from. The engine is made at `start`, or the first time it is needed, so that the level's things and what they hang from can go in first. */
    this.doc = doc;
    this.started = null;
    /** Pulleys waiting for the engine to be made: {a, with, top, wheel}. */
    this.pulleys = [];
    /** Everything alight now, as rectangles in pixels: the fires that are not out, and things that have caught. */
    this.flames = this.fires.map(f => f.rect);
    /** Loose water as the engine has it: the first `count` of x and y, in metres with y up. */
    this.loose = NO_WATER;
    /** Objects the engine moves, by engine id. */
    this.things = new Map();
    this.nextId = 1;
    this.heroSize = null;
    /** The thing the hero is standing on, if any. */
    this.standingOn = null;
    /** What happened this step, for sounds and effects: {type: 'splash', x, y}. */
    this.events = [];
    /** Knocks waiting for the next step: {id, jx, jy, x, y} in the engine's units. */
    this.knocks = [];
    /** Weights of those standing on things, waiting for the next step: {id, weight, x, y}. */
    this.presses = [];
    /** Where enemies are standing, for the pressure plates: {x, y} of their feet, given afresh each step. */
    this.standers = [];
    /** How much is resting on the hero's head, in kg. Worked out at each step. */
    this.burden = 0;
    this.dt = 1 / 60;
    this.windy = doc.world.wind !== 0;
  }

  /**
   * The thing that a spot is inside, or within `r` px of, if there is one. Goes by the thing's
   * real, tilted shape.
   */
  thingAt(x, y, r = 0) {
    for (const thing of this.things.values()) {
      const dx = x - thing.last.x, dy = y - thing.last.y;
      if (thing.round) { if (Math.hypot(dx, dy) <= thing.hw + r) return thing; continue; }
      const c = Math.cos(thing.angle), n = Math.sin(thing.angle);
      if (Math.abs(dx * c + dy * n) <= thing.hw + r && Math.abs(-dx * n + dy * c) <= thing.hh + r) return thing;
    }
    return null;
  }

  /** Is there a thing anywhere on the straight line between two spots? Looked at every 8 px, so that nothing as wide as that is missed. */
  blocksLine(x0, y0, x1, y1) {
    if (!this.things.size && !this.clouds.length) return false;
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
    for (let i = 1; i < n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (this.thingAt(x, y) || this.clouds.some(c => x > c.rect.l && x < c.rect.r && y > c.rect.t && y < c.rect.b)) return true;
    }
    return false;
  }

  /** Every thing whose bounds reach into a rectangle. */
  thingsIn(area) {
    return [...this.things.values()].filter(t => t.box && t.box.l < area.r && t.box.r > area.l && t.box.t < area.b && t.box.b > area.t);
  }

  /**
   * Knock a thing: a shot or a burst hits it at (x, y), going the way of (dirX, dirY), with this
   * much damage behind it. It is felt at the next step.
   */
  knock(thing, x, y, dirX, dirY, damage) {
    const len = Math.hypot(dirX, dirY) || 1, j = Math.min(KNOCK_MOST, KNOCK * damage);
    this.knocks.push({ id: thing.id, jx: j * dirX / len, jy: -j * dirY / len, x: mx(x), y: my(y) });
  }

  /**
   * Is there a thing in the way of a walker going this way? Enemies do not shove things: a thing
   * beside one is a wall to it.
   * @returns the thing in the way, or null
   */
  inTheWay(body, dir) {
    if (!dir) return null;
    const lead = body.x + dir * body.w / 2;
    for (const thing of this.things.values()) {
      const r = thing.box;
      if (!r || body.y <= r.t + ON_TOP || body.y - body.h >= r.b) continue;
      const gap = ((dir > 0 ? r.l : r.r) - lead) * dir;
      if (gap <= 3 && gap > -Math.min(thing.hw, body.w / 2)) return thing;
    }
    return null;
  }

  /**
   * Things moving fast enough to hurt, with how hard each would hit: [{thing, damage, box}].
   */
  crushers() {
    const out = [];
    for (const thing of this.things.values()) {
      // Whichever is faster of how it is moving now and how it was a step ago: something that has just landed on a head has already stopped.
      const now = Math.hypot(thing.vx, thing.vy), before = Math.hypot(thing.was.vx, thing.was.vy);
      const v = before > now ? thing.was : thing, speed = Math.max(now, before) / PX_PER_M;
      if (thing.box && speed >= CRUSH_SPEED) out.push({ thing, vx: v.vx, vy: v.vy, box: thing.box, damage: Math.min(CRUSH_MOST, Math.round(CRUSH * Math.sqrt(thing.mass) * speed)) });
    }
    return out;
  }

  /**
   * An enemy leans on a thing to shove it along: a force, felt at the next step. A thing with a wall
   * or another blocked thing in front of it cannot be shoved.
   * @param {number} force  how hard the enemy can push, in newtons
   * @param {number} want   the speed it would like to walk at, px/s
   * @returns {number} how fast the enemy may walk behind it this step, px/s
   */
  shove(thing, dir, force, want) {
    if (this.blockedAhead(thing, dir)) return 0;
    const speed = thing.vx * dir;
    if (speed < want) this.knocks.push({ id: thing.id, jx: dir * force * this.dt, jy: 0, x: mx(thing.last.x), y: my((thing.box?.b ?? thing.last.y) - 6) });     // low down, so that a tall thing slides and does not topple
    return Math.max(0, Math.min(want, speed));
  }

  /**
   * How hard a crusher (from `crushers`) hits a body: the damage, or 0 if it is not closing on the
   * body fast enough to hurt. Goes by how fast the two are coming together, so a hero falling
   * beside the crate it has just pushed off a ledge is not hurt by it.
   */
  impact(c, body) {
    const vx = c.vx - body.vx, vy = c.vy - body.vy;
    if (vx * (body.x - c.thing.last.x) + vy * (body.y - body.h / 2 - c.thing.last.y) <= 0) return 0;
    const speed = Math.hypot(vx, vy) / PX_PER_M;
    return speed < CRUSH_SPEED ? 0 : Math.min(CRUSH_MOST, Math.round(CRUSH * Math.sqrt(c.thing.mass) * speed));
  }

  /**
   * Somebody other than the hero who is standing on a thing: carried along when it moves, and
   * pressing down on it with their weight (felt at the next step). Call after a step, before
   * they move. Returns the thing stood on, or null.
   */
  ride(body) {
    if (!body.grounded) return null;
    for (const c of this.carriers()) {
      const top = c.top;
      if (body.x + body.w / 2 <= top.l || body.x - body.w / 2 >= top.r || Math.abs(body.y - (top.t - c.dy)) > 3) continue;
      // Thrown, as the hero is, a little less far: the world lets the enemy know.
      if (c.bouncy) { body.vx = c.bouncy.x * 0.8; body.vy = c.bouncy.y * 0.8; body.grounded = false; return null; }
      const x = body.x + c.dx;
      if (isFree(this.level, x, top.t, body.w, body.h)) body.x = x;
      body.y = top.t;
      if (c.id) this.presses.push({ id: c.id, weight: HERO_DENSITY * mx(body.w) * mx(body.h) * 9.8, x: mx(body.x), y: my(body.y) });
      return c.thing ?? c;
    }
    return null;
  }

  /**
   * Everything with a top that carries whoever stands on it: things lying square, lifts, the tops of
   * gears, conveyors and trampolines. Each is {top, dx, dy}, how far the top moved this step, with
   * `id` where the engine should feel the weight, `thing` for a level's object, `bouncy` for a trampoline.
   */
  *carriers() {
    for (const thing of this.things.values()) if (thing.top) yield { top: thing.top, dx: thing.dx, dy: thing.dy, id: thing.id, thing };
    for (const l of this.lifts) yield { top: l.top, dx: l.dx, dy: l.dy, id: l.id };
    for (const g of this.gears) yield { top: g.top, dx: g.dx, dy: 0, id: null };
    for (const c of this.conveyors) yield { top: { l: c.rect.l, r: c.rect.r, t: c.rect.t }, dx: c.dir * BELT_SPEED * this.dt, dy: 0, id: null };
    for (const t of this.trampolines) yield { top: { l: t.rect.l, r: t.rect.r, t: t.rect.t }, dx: 0, dy: 0, id: null, bouncy: { x: 0, y: -BOUNCE } };
    for (const l of this.launchers) yield { top: { l: l.rect.l, r: l.rect.r, t: l.rect.t }, dx: 0, dy: 0, id: null, bouncy: l.dir === 'up' ? { x: 0, y: -LAUNCH } : { x: (l.dir === 'right' ? 1 : -1) * LAUNCH * 0.6, y: -LAUNCH * 0.8 } };
  }

  /**
   * A rope within reach of a spot, for a hero to take hold of: the thing it holds up, and how far
   * down it (0 at the hook, 1 at the thing) the spot is. Null if there is none.
   */
  ropeNear(x, y) {
    for (const thing of this.things.values()) {
      if (!thing.hung) continue;
      const end = this.ropeEnd(thing), h = thing.hung;
      if (y < Math.min(h.y, end.y) || y > Math.max(h.y, end.y)) continue;
      const t = (y - h.y) / ((end.y - h.y) || 1);
      if (Math.abs(h.x + (end.x - h.x) * t - x) <= ROPE_REACH) return { thing, t: Math.max(0.05, Math.min(1, t)) };
    }
    return null;
  }

  /** Where a hung thing's rope or spring meets it, in pixels. */
  ropeEnd(thing) {
    const h = thing.hung, c = Math.cos(thing.angle), n = Math.sin(thing.angle);
    return { x: thing.last.x + h.dx * c - h.dy * n, y: thing.last.y + h.dx * n + h.dy * c };
  }

  /** The spot a share of the way down a thing's rope, and the weight of whoever is holding on there felt by the thing. */
  onRope(thing, t, body) {
    if (!this.things.has(thing.id) || !thing.hung) return null;
    const end = this.ropeEnd(thing), h = thing.hung;
    this.presses.push({ id: thing.id, weight: HERO_DENSITY * mx(body.w) * mx(body.h) * 9.8, x: mx(end.x), y: my(end.y) });
    return { x: h.x + (end.x - h.x) * t, y: h.y + (end.y - h.y) * t, length: Math.hypot(end.x - h.x, end.y - h.y) };
  }

  /** Hand an object over to the engine. Its box in data/objects.json is its shape. */
  /**
   * The engine. Made the first time it is asked for, from everything put into the scene so far.
   */
  get engine() {
    if (!this.started) this.start();
    return this.started;
  }

  /** Make the engine. The world calls this once the level's things are in; anything added later goes straight to the engine. */
  start() {
    if (this.started) return;
    // Pulleys: each end is now known.
    for (const p of this.pulleys) {
      const a = this.things.get(p.a), b = [...this.things.values()].find(t => t.object.name === p.with && t !== a);
      if (!a || !b) { if (a?.hung?.by === 'pulley') a.hung = null; continue; }
      const bTop = { x: b.last.x, y: b.last.y - b.hh };
      this.doc.joints.push({ id: `@pulley${p.a}`, type: 'pulley', a: a.id, b: b.id, anchor: [mx(p.top.x), my(p.top.y)], anchorB: [mx(bTop.x), my(bTop.y)], params: { wheel: [mx(p.wheel.x), my(p.wheel.y)] } });
      b.hung = { by: 'pulley', x: p.wheel.x, y: p.wheel.y, dx: 0, dy: -b.hh };
    }
    this.started = createPlanckWorld(this.doc);
    this.started.reserve(SPELL_ROOM);
    this.started.magnetism(MAGNET_TIMES);
    this.loose = this.started.drops();
    for (const thing of this.things.values()) this.readBack(thing);
  }

  /**
   * Turn a signal on for good, as a lever does. Fans, taps, magnets and gears that wait for it start; a gate that waits for it opens.
   */
  setSignal(signal) {
    if (signalOf(signal) !== undefined) this.latched[signal] = true;
  }

  /**
   * Hand an object over to the engine. Its box in data/objects.json is its shape; a catalog entry
   * with `physics.shape: "round"` is a circle instead, and rolls.
   * @param {{by: 'rope'|'spring', col: number, row: number} | null} [hang]  hang it from the underside of a tile (only for things in the level from the start)
   */
  add(object, material = 'wood', hang = null, pulley = null) {
    const r = object.rect();
    const id = `@thing${this.nextId++}`;
    const round = object.g.physics?.shape === 'round', radius = (r.r - r.l + r.b - r.t) / 4;
    const def = { id, kind: 'dynamic', material, shapes: [round ? { type: 'circle', r: mx(radius) } : box(r)], pose: centre(r) };
    let hung = null;
    if (this.started) this.started.add(def);
    else {
      this.doc.bodies.push(def);
      if (hang && (hang.by === 'rope' || hang.by === 'spring')) {
        // From the middle of the thing's top to the middle of the underside of the tile named.
        const from = { x: (r.l + r.r) / 2, y: round ? (r.t + r.b) / 2 - radius : r.t }, to = { x: (hang.col + 0.5) * TILE, y: (hang.row + 1) * TILE };
        this.doc.joints.push({ id: `@hang${id}`, type: hang.by, a: id, b: null, anchor: [mx(from.x), my(from.y)], anchorB: [mx(to.x), my(to.y)] });
        hung = { by: hang.by, x: to.x, y: to.y, dx: from.x - (r.l + r.r) / 2, dy: from.y - (r.t + r.b) / 2 };
      }
    }
    // Over a pulley: joined to another of the level's things, named, by a rope over a wheel in the wall. Made when the engine is.
    if (!this.started && pulley?.with && pulley.wheel) {
      const top = { x: (r.l + r.r) / 2, y: round ? (r.t + r.b) / 2 - radius : r.t };
      const wheel = { x: (pulley.wheel.col + 0.5) * TILE, y: (pulley.wheel.row + 0.5) * TILE };
      this.pulleys.push({ a: id, with: pulley.with, top, wheel });
      hung = { by: 'pulley', x: wheel.x, y: wheel.y, dx: 0, dy: top.y - (r.t + r.b) / 2 };
    }
    // The object's pivot is the middle of its foot; remember where that is from the middle of the box.
    const thing = { id, object, round, hung, hw: round ? radius : (r.r - r.l) / 2, hh: round ? radius : (r.b - r.t) / 2, pivot: { x: object.x - (r.l + r.r) / 2, y: object.y - (r.t + r.b) / 2 },
      top: null, box: null, angle: 0, vx: 0, vy: 0, was: { vx: 0, vy: 0 }, nudge: 0, dx: 0, dy: 0, last: { x: (r.l + r.r) / 2, y: (r.t + r.b) / 2 }, pushed: 0, stuck: 0, mass: 0 };
    object.thing = thing;
    object.angle = 0;
    this.things.set(id, thing);
    if (this.started) this.readBack(thing);
    return thing;
  }

  remove(object) {
    const thing = object.thing;
    if (!thing) return;
    this.engine.remove(thing.id);
    this.things.delete(thing.id);
    if (thing.top) this.unblock(thing.top);
    if (this.standingOn === thing) this.standingOn = null;
    object.thing = null;
  }

  /** A fixed block that can be taken away again, such as a gate. Returns a handle for removeBlock. */
  addBlock(rect) {
    const id = `@block${this.nextId++}`;
    const def = { id, kind: 'fixed', material: 'stone', shapes: [box(rect)], pose: centre(rect) };
    if (this.started) this.started.add(def); else this.doc.bodies.push(def);
    return id;
  }

  removeBlock(id) { this.engine.remove(id); }

  unblock(rect) {
    const i = this.level.dynamic.indexOf(rect);
    if (i >= 0) this.level.dynamic.splice(i, 1);
  }

  /**
   * Before the hero moves: is it shoving something? A hero walking into the side of a thing may
   * only go as fast as that thing can be pushed, and not at all if the thing is wedged.
   * @returns {number | null} the fastest the hero may go that way this step (px/s), or null for no limit
   */
  pushLimit(hero, dir) {
    if (!dir) return null;
    const b = hero.body;
    let limit = null;
    for (const thing of this.things.values()) {
      const s = this.engine.get(thing.id);
      if (!s) continue;
      const r = this.bounds(thing, s);
      // Beside it, not on top of it or under it.
      if (b.y <= r.t + ON_TOP || b.y - b.h >= r.b) continue;
      const face = dir > 0 ? r.l : r.r;
      const lead = b.x + dir * b.w / 2;
      const gap = (face - lead) * dir;            // how far the hero's leading edge is from the near face
      if (gap > 4 || gap < -(thing.hw * 2 + b.w)) continue;
      // Heavier things are slower to shove. A thing with a wall, a shut gate or another blocked thing in front of
      // it cannot be shoved at all, and nor (for a moment) can one that was shoved and would not move.
      const speed = thing.stuck > 0 || this.blockedAhead(thing, dir) ? 0 : PUSH_SPEED * Math.min(1, EASY_PUSH / Math.max(thing.mass, 0.05));
      limit = limit === null ? speed : Math.min(limit, speed);
      thing.pushed = dir;
    }
    return limit;
  }

  /** Is there something solid right in front of a thing, the way it is being shoved? Looks along a row of things touching each other. */
  blockedAhead(thing, dir, depth = 0) {
    const s = this.engine.get(thing.id);
    if (!s) return false;
    const r = this.bounds(thing, s);
    const l = dir > 0 ? r.r : r.l - 3, rr = dir > 0 ? r.r + 3 : r.l;
    const t = r.t + 3, b = r.b - 3;
    if (this.level.rectsIn(l, t, rr, b).some(q => q.kind === 'solid')) return true;
    if (depth >= 6) return true;
    for (const other of this.things.values()) {
      if (other === thing) continue;
      const so = this.engine.get(other.id);
      if (!so) continue;
      const o = this.bounds(other, so);
      if (o.l < rr && o.r > l && o.t < b && o.b > t && this.blockedAhead(other, dir, depth + 1)) return true;
    }
    return false;
  }

  /**
   * After the hero has moved by the game's rules: mirror it, let the engine take a step, and
   * bring every object's new place back. Carries the hero along with whatever it stands on.
   */
  step(hero, dt) {
    this.events.length = 0;
    this.dt = dt;
    const b = hero.body;
    // ---- the hero's mirror: a box from just above the feet to the top of the head
    const size = `${b.w}x${b.h}`;
    const h = Math.max(8, b.h - FOOT_GAP);
    const at = { x: mx(b.x), y: my(b.y - FOOT_GAP - h / 2) };
    if (hero.dead) {
      if (this.heroSize) { this.engine.remove(HERO); this.heroSize = null; }
    } else if (this.heroSize !== size) {
      if (this.heroSize) this.engine.remove(HERO);
      this.engine.add({ id: HERO, kind: 'fixed', material: 'stone', shapes: [{ type: 'box', hw: mx(b.w / 2), hh: mx(h / 2) }], pose: { x: at.x, y: at.y, angle: 0 } });
      this.heroSize = size;
      this.engine.steer(HERO, at.x, at.y, dt);
    } else this.engine.steer(HERO, at.x, at.y, dt);

    // ---- the hero's weight on what it stands on
    const stood = this.standingOn;
    if (stood && this.things.has(stood.id) && !hero.dead) {
      const weight = HERO_DENSITY * mx(b.w) * mx(b.h) * 9.8;
      this.engine.push(stood.id, 0, -weight, { x: mx(b.x), y: my(b.y) });
    }

    // ---- signals: a plate is down while the hero, an enemy standing on it (told by the world) or a thing is on it
    const feet = !hero.dead && b.grounded ? [{ x: b.x, y: b.y }, ...this.standers] : this.standers;
    const now = [...this.latched];
    for (const p of this.plates) {
      const r = p.rect, was = p.down;
      p.down = feet.some(f => f.x > r.l - 4 && f.x < r.r + 4 && Math.abs(f.y - r.b) <= 6)
        || [...this.things.values()].some(t => t.box && t.box.r > r.l && t.box.l < r.r && t.box.b >= r.t - 3 && t.box.t < r.b);
      if (p.down && !was) this.events.push({ type: 'plate', x: (r.l + r.r) / 2, y: r.t });
      if (p.down && !p.hold) this.latched[p.signal] = true;
      if (p.down) now[p.signal] = true;
    }
    this.standers.length = 0;
    this.clock += dt;
    for (const t of this.timers) if (this.clock >= t.seconds) { this.latched[t.signal] = true; now[t.signal] = true; }
    for (let i = 0; i < SIGNALS; i++) {
      if (now[i] !== this.signals[i]) { this.signals[i] = now[i]; this.engine.signal(i, now[i]); this.events.push({ type: 'signal', signal: i, on: now[i] }); }
    }

    // ---- knocks from shots and bursts since the last step, as the force that gives that impulse in one step
    for (const k of this.knocks) this.engine.push(k.id, k.jx / dt, k.jy / dt, { x: k.x, y: k.y });
    this.knocks.length = 0;
    for (const w of this.presses) this.engine.push(w.id, 0, -w.weight, { x: w.x, y: w.y });
    this.presses.length = 0;

    this.engine.step(dt);

    // ---- fire and loose water
    for (const e of this.engine.takeEvents()) {
      if (e.kind === 'douse') {
        const fire = this.fires.find(f => f.id === e.body);
        if (fire && !fire.out) { fire.out = true; this.events.push({ type: 'douse', x: (fire.rect.l + fire.rect.r) / 2, y: fire.rect.t }); }
      }
    }
    // A thing that is burning gets smaller, and in the end is gone.
    for (const m of this.engine.takeMelts()) {
      const thing = this.things.get(m.id);
      if (!thing) continue;
      const shape = m.now?.shapes?.[0];
      if (shape?.type === 'box' || shape?.type === 'circle') {
        const k = px(shape.hw ?? shape.r) / thing.hw;
        thing.hw *= k; thing.hh = px(shape.hh ?? shape.r); thing.pivot = { x: thing.pivot.x * k, y: thing.pivot.y * k };
        thing.object.shrink = (thing.object.shrink ?? 1) * k;
      } else if (!m.now) {
        this.events.push({ type: 'burnt', x: thing.last.x, y: thing.last.y });
        thing.object.gone = true; thing.object.thing = null;
        this.things.delete(thing.id);
        if (thing.top) this.unblock(thing.top);
        if (this.standingOn === thing) this.standingOn = null;
      }
    }
    const alight = this.engine.burning();
    for (const thing of this.things.values()) {
      const now = alight.includes(thing.id);
      if (now && !thing.burning) this.events.push({ type: 'catch', x: thing.last.x, y: thing.last.y });
      thing.burning = thing.object.burning = now;
    }
    this.loose = this.engine.drops();
    // Fog and smoke drift with the wind and the fans, slowly (a fifth of the air's speed), and do not come back.
    if (this.windy || this.fans.length) {
      for (const c of this.clouds) {
        const a = this.air((c.rect.l + c.rect.r) / 2, (c.rect.t + c.rect.b) / 2), sx = a.x * 0.2 * dt, sy = a.y * 0.2 * dt;
        c.rect.l += sx; c.rect.r += sx; c.rect.t += sy; c.rect.b += sy;
      }
    }
    for (const g of this.gears) { const s = this.engine.get(g.id); if (s) { g.angle = -s.angle; g.spin = -s.omega; g.dx = g.spin * g.r * dt; } }
    // Lifts: where each has got to, and its top moved with it.
    for (const l of this.lifts) {
      const s = this.engine.get(l.id);
      if (!s) continue;
      const x = px(s.x), y = py(s.y);
      l.dx = x - l.last.x; l.dy = y - l.last.y; l.last = { x, y };
      Object.assign(l.top, { l: x - l.hw, t: y - l.hh, r: x + l.hw, b: y + l.hh });
    }
    // Trapdoors: one whose signal has come on is no longer a floor, and falls.
    for (const t of this.trapdoors) {
      if (!t.open && this.signals[t.signal]) { t.open = true; const i = this.level.dynamic.indexOf(t.solid); if (i >= 0) this.level.dynamic.splice(i, 1); this.events.push({ type: 'trapdoor', x: t.at.x, y: t.at.y }); }
      const s = t.open ? this.engine.get(t.id) : null;
      if (s) t.at = { x: px(s.x), y: py(s.y), angle: -s.angle };
    }

    // ---- bring the objects back
    for (const thing of this.things.values()) {
      const before = thing.last;
      const wasUnder = this.under(thing);
      this.readBack(thing);
      if (!wasUnder && this.under(thing) && Math.hypot(thing.dx, thing.dy) / dt > 70) this.events.push({ type: 'splash', x: thing.last.x, y: thing.last.y });
      // Shoved but hardly moved: it is wedged. Leave it alone for a third of a second, then try again.
      if (thing.stuck > 0) thing.stuck -= dt;
      else if (thing.pushed && (thing.last.x - before.x) * thing.pushed < 0.2 * PUSH_SPEED * dt * Math.min(1, EASY_PUSH / Math.max(thing.mass, 0.05))) {
        thing.blocked = (thing.blocked ?? 0) + dt;
        if (thing.blocked > 0.25) { thing.stuck = 0.35; thing.blocked = 0; }
      } else thing.blocked = 0;
      // How long since the hero last shoved it. A crate the hero has just sent over an edge does not hurt the hero on the way down.
      thing.sinceShove = thing.pushed ? 0 : (thing.sinceShove ?? 99) + dt;
      thing.pushedBy = thing.pushed;          // which way the hero was shoving it this step, so that it does not shove the hero back
      thing.pushed = 0;
      // Fallen out of the bottom of the level: gone.
      if (thing.last.y > this.level.height + TILE * 3) thing.object.gone = true;
    }

    // ---- a thing sliding or tumbling into the hero's side moves the hero along, if there is room
    if (!hero.dead) {
      // The hero's mirror cannot be moved by the engine, so a thing that runs into it stops dead. What it
      // was doing just before tells how hard it hit: the hero is slid along by its share of that, over a
      // quarter of a second, if there is room.
      const heroMass = HERO_DENSITY * mx(b.w) * mx(b.h);
      for (const thing of this.things.values()) {
        const r = thing.box, dir = Math.sign(thing.was.vx);
        if (thing.nudge) {
          const step = Math.sign(thing.nudge) * Math.min(Math.abs(thing.nudge), 2.5);
          if (isFree(this.level, b.x + step, b.y, b.w, b.h)) b.x += step;
          thing.nudge -= step;
          if (Math.abs(thing.nudge) < 0.01) thing.nudge = 0;
          continue;
        }
        if (!r || !dir || Math.abs(thing.was.vx) < NUDGE_SPEED || thing.pushedBy || Math.abs(thing.vx) > Math.abs(thing.was.vx) * 0.6) continue;
        if (b.y <= r.t + ON_TOP || b.y - b.h >= r.b || (b.x - thing.last.x) * dir <= 0) continue;
        // Its leading face is at the hero's near side.
        const gap = dir > 0 ? (b.x - b.w / 2) - r.r : r.l - (b.x + b.w / 2);
        if (gap > 3 || gap < -b.w) continue;
        thing.nudge = dir * thing.was.vx * dir * 0.25 * thing.mass / (thing.mass + heroMass);
      }
    }

    // (A fire lit again while still wet has been put out again by the engine.)
    const out = this.engine.doused();
    for (const f of this.fires) if (!f.out && out.includes(f.id)) f.out = true;
    this.flames = this.fires.filter(f => !f.out).map(f => f.rect);
    for (const thing of this.things.values()) if (thing.burning && thing.box) this.flames.push(thing.box);

    // ---- what is resting on the hero's head
    this.burden = 0;
    if (!hero.dead) {
      const top = b.y - b.h;
      for (const thing of this.things.values()) {
        const r = thing.box;
        if (r && r.r > b.x - b.w / 2 && r.l < b.x + b.w / 2 && Math.abs(r.b - top) <= 5 && Math.hypot(thing.vx, thing.vy) < 40) this.burden += thing.mass;
      }
    }

    // ---- carry the hero on whatever it stands on
    this.standingOn = null;
    /** How a trampoline or launcher under the hero's feet throws it, {x, y} in px/s, or null. */
    this.bounced = null;
    if (!hero.dead && b.grounded) {
      for (const c of this.carriers()) {
        const top = c.top;
        // Any part of the feet on it counts, as it does for standing.
        if (b.x + b.w / 2 <= top.l || b.x - b.w / 2 >= top.r) continue;
        // It was standing on this top before the top moved.
        if (Math.abs(b.y - (top.t - c.dy)) > 3) continue;
        if (c.bouncy) { this.bounced = c.bouncy; break; }
        const x = b.x + c.dx;
        if (isFree(this.level, x, top.t, b.w, b.h)) b.x = x;
        b.y = top.t;
        if (c.thing) this.standingOn = c.thing;
        break;
      }
    }
  }

  /**
   * How much of an upright box is under water: the share of its height that is below the surface
   * of the pool it is in, and where that surface is. Null when it is in no pool.
   * @returns {{share: number, surface: number} | null}
   */
  waterOn(r) {
    const x = (r.l + r.r) / 2;
    for (const p of this.pools) {
      if (x < p.l || x > p.r || r.b <= p.t || r.t >= p.b) continue;
      return { share: Math.max(0, Math.min(1, (Math.min(r.b, p.b) - Math.max(r.t, p.t)) / (r.b - r.t))), surface: p.t };
    }
    return this.looseOn(r);
  }

  /** How the air is moving at a spot, in px/s (y down): the level's wind and any fan blowing there. */
  air(x, y) {
    if (!this.fans.length && !this.windy) return STILL_AIR;
    const a = this.engine.air(mx(x), my(y));
    return { x: px(a.x), y: -px(a.y) };
  }

  /** Set a thing alight, as a fire spell does. True if it caught (or was burning already): wet things and things that do not burn will not. */
  kindle(thing) {
    return this.engine.kindle(thing.id);
  }

  /**
   * Throw up to `n` drops of loose water into the level at a spot, moving at (vx, vy) px/s. It dries up after
   * 15 s, and the oldest of it gives way when the level is full. Returns how many there was room for.
   */
  spray(x, y, vx, vy, n) {
    const added = this.engine.spray(mx(x), my(y), mx(vx), -mx(vy), n, SPELL_WATER);
    if (added) this.loose = this.engine.drops();
    return added;
  }

  /** Light again any of the level's fires that have been put out and that reach into a rectangle. Still-wet ones go straight out again. Returns how many were lit. */
  relight(area) {
    let n = 0;
    for (const f of this.fires) {
      if (!f.out || f.rect.l >= area.r || f.rect.r <= area.l || f.rect.t >= area.b || f.rect.b <= area.t) continue;
      if (this.engine.relight(f.id)) { f.out = false; n++; this.events.push({ type: 'catch', x: (f.rect.l + f.rect.r) / 2, y: f.rect.t }); }
    }
    return n;
  }

  /** A gust of wind at a spot: loose water within `radius` px is sent the way it blows, (vx, vy) px/s. Returns how many drops felt it. */
  gust(x, y, radius, vx, vy) {
    return this.loose.count ? this.engine.blow(mx(x), my(y), mx(radius), mx(vx), -mx(vy)) : 0;
  }

  /** Is a spot in water: a pool, or among loose drops? */
  wetAt(x, y) {
    if (this.pools.some(p => x > p.l && x < p.r && y > p.t && y < p.b)) return true;
    const d = this.loose, X = mx(x), Y = my(y);
    let near = 0;
    for (let i = 0; i < d.count && near < 3; i++) if (Math.abs(d.x[i] - X) < 0.15 && Math.abs(d.y[i] - Y) < 0.15) near++;
    return near >= 3;
  }

  /** Is any part of a rectangle in a flame? */
  inFlames(r) {
    return this.flames.some(f => f.l < r.r && f.r > r.l && f.t < r.b && f.b > r.t);
  }

  /** Each drop of loose water, in pixels: calls back with (x, y, vx, vy). */
  eachDrop(fn) {
    const d = this.loose;
    for (let i = 0; i < d.count; i++) fn(px(d.x[i]), py(d.y[i]), px(d.vx[i]), -px(d.vy[i]));
  }

  /**
   * Loose water round an upright box: null unless there are a few drops in it; else how much of its
   * height is under the highest of the water beside and in it, and where that is.
   */
  looseOn(r) {
    const d = this.loose;
    if (!d.count) return null;
    const l = mx(r.l - 6), rr = mx(r.r + 6), lo = my(r.b), hi = my(r.t);
    let inside = 0, surface = -Infinity;
    for (let i = 0; i < d.count; i++) {
      const x = d.x[i], y = d.y[i];
      if (x < l || x > rr || y < lo) continue;
      // Water over its head counts towards the surface only where it joins on: within a metre above.
      if (y <= hi) inside++;
      if (y <= hi + 1 && y > surface) surface = y;
    }
    if (inside < FEW_DROPS) return null;
    // Spray is not water to swim in: there has to be enough of it to fill a fair part of what is under the surface.
    const top = Math.max(r.t, py(surface) - 3);
    const depth = r.b - top, room = depth * (r.r - r.l + 12);
    if (inside * DROP_PX2 < room * 0.35) return null;
    return { share: Math.max(0, Math.min(1, depth / (r.b - r.t))), surface: top };
  }

  /** Is the middle of a thing under the surface of a pool? */
  under(thing) {
    const { x, y } = thing.last;
    return this.pools.some(p => x > p.l && x < p.r && y > p.t && y < p.b);
  }

  /** The upright rectangle round a thing as the engine has it now. */
  bounds(thing, s) {
    const c = Math.abs(Math.cos(s.angle)), n = Math.abs(Math.sin(s.angle));
    const ex = thing.hw * c + thing.hh * n, ey = thing.hw * n + thing.hh * c;
    const x = px(s.x), y = py(s.y);
    return { l: x - ex, t: y - ey, r: x + ex, b: y + ey };
  }

  /** Copy a thing's place from the engine to its object, and offer its top to the game as a platform. */
  readBack(thing) {
    const s = this.engine.get(thing.id);
    if (!s) return;
    const x = px(s.x), y = py(s.y);
    const angle = -s.angle;                         // the engine turns anticlockwise with y up; the screen is the other way up
    thing.dx = x - thing.last.x; thing.dy = y - thing.last.y;
    thing.last = { x, y };
    thing.mass = s.mass;
    thing.angle = angle;
    thing.was = { vx: thing.vx, vy: thing.vy };          // how it was moving before this step: what it hit with, if it has just hit something
    thing.vx = px(s.vx); thing.vy = -px(s.vy);
    const object = thing.object;
    const c = Math.cos(angle), n = Math.sin(angle);
    object.x = x + thing.pivot.x * c - thing.pivot.y * n;
    object.y = y + thing.pivot.x * n + thing.pivot.y * c;
    object.angle = angle;
    object.moving = Math.hypot(s.vx, s.vy) > 0.2;
    // A flat top to stand on, when it is lying square (on any of its four sides).
    const quarter = Math.round(angle / (Math.PI / 2));
    const tilt = Math.abs(angle - quarter * Math.PI / 2);
    const r = thing.box = this.bounds(thing, s);
    if (tilt < FLAT && !thing.round) {
      const top = { l: r.l, t: r.t, r: r.r, b: r.t + 12, kind: 'platform' };
      if (thing.top) Object.assign(thing.top, top);
      else { thing.top = top; this.level.dynamic.push(top); }
    } else if (thing.top) { this.unblock(thing.top); thing.top = null; }
  }

  /** Where a thing is, for saving. */
  placeOf(object) {
    const s = object.thing && this.engine.get(object.thing.id);
    return s ? { x: Math.round(px(s.x) * 100) / 100, y: Math.round(py(s.y) * 100) / 100, angle: Math.round(-s.angle * 1000) / 1000 } : null;
  }

  /** Put a thing back where a saved game had it, at rest. */
  place(object, at, material = 'wood') {
    const thing = object.thing;
    if (!thing) return;
    // A thing that hangs is moved where it was, still on its rope; the rest are made afresh there.
    if (thing.hung) { this.engine.move(thing.id, mx(at.x), my(at.y), -(at.angle ?? 0)); thing.last = { x: at.x, y: at.y }; this.readBack(thing); thing.dx = thing.dy = 0; return; }
    this.engine.remove(thing.id);
    this.engine.add({ id: thing.id, kind: 'dynamic', material, shapes: [thing.round ? { type: 'circle', r: mx(thing.hw) } : { type: 'box', hw: mx(thing.hw), hh: mx(thing.hh) }], pose: { x: mx(at.x), y: my(at.y), angle: -(at.angle ?? 0) } });
    thing.last = { x: at.x, y: at.y };
    this.readBack(thing);
    thing.dx = thing.dy = 0;
  }
}

/** A rectangle in pixels as an engine box shape, and where its middle is. */
function box(r) { return { type: 'box', hw: mx((r.r - r.l) / 2), hh: mx((r.b - r.t) / 2) }; }
function centre(r) { return { x: mx((r.l + r.r) / 2), y: my((r.t + r.b) / 2), angle: 0 }; }

/**
 * The level's tiles as fixed bodies. Whole solid tiles next to each other in a row become one
 * long body, which keeps the count down and leaves no seams for things to catch on.
 */
export function terrainBodies(level) {
  const bodies = [];
  let n = 0;
  const add = (shape, pose, material = 'stone') => bodies.push({ id: `@tile${n++}`, kind: 'fixed', material, locked: true, shapes: [shape], pose });
  for (let row = 0; row < level.rows; row++) {
    let run = null;
    const flush = () => {
      if (run === null) return;
      const r = { l: run.from * TILE, t: row * TILE, r: (run.to + 1) * TILE, b: (row + 1) * TILE };
      add(box(r), centre(r));
      run = null;
    };
    for (let col = 0; col < level.cols; col++) {
      const cell = level.cells[row * level.cols + col];
      const whole = cell?.kind === 'solid' && cell.rects.length === 1 && cell.rects[0][0] === 0 && cell.rects[0][1] === 0 && cell.rects[0][2] === TILE && cell.rects[0][3] === TILE;
      if (whole) { run = run ? { from: run.from, to: col } : { from: col, to: col }; continue; }
      flush();
      if (!cell) continue;
      const ox = col * TILE, oy = row * TILE;
      if (cell.kind === 'slope') {
        // A right-angled wedge: low on the left and high on the right, or the other way about.
        const pts = cell.dir > 0 ? [[ox, oy + TILE], [ox + TILE, oy + TILE], [ox + TILE, oy]] : [[ox, oy], [ox, oy + TILE], [ox + TILE, oy + TILE]];
        const cx = ox + TILE / 2, cy = oy + TILE / 2;
        // The engine wants corners anticlockwise with y up.
        const points = pts.map(([x, y]) => [mx(x - cx), -(y - cy) / PX_PER_M]);
        if (area(points) < 0) points.reverse();
        add({ type: 'polygon', points }, { x: mx(cx), y: my(cy), angle: 0 });
      } else {
        // Part-tiles, stair steps and platforms: one body for each rectangle. A platform holds things up like any floor.
        for (const q of cell.rects) {
          const r = { l: ox + q[0], t: oy + q[1], r: ox + q[2], b: oy + q[3] };
          add(box(r), centre(r), cell.kind === 'platform' ? 'wood' : 'stone');
        }
      }
    }
    flush();
  }
  // The sides of the level are walls, as they are for the hero.
  for (const x of [-TILE / 2, level.width + TILE / 2]) {
    const r = { l: x - TILE / 2, t: -TILE * 4, r: x + TILE / 2, b: level.height + TILE };
    add(box(r), centre(r));
  }
  return bodies;
}

function area(points) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[(i + 1) % points.length];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
}

/** The material a kind of object is made of, for its weight, grip and bounce. */
export function materialOf(object, placed = {}) {
  const wanted = placed.material ?? object.g.physics?.material ?? 'wood';
  return allMaterials().some(m => m.id === wanted) ? wanted : 'wood';
}
