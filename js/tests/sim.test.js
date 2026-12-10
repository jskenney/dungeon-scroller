// Tests for the simulation. They run in the browser (tests.html) and need no
// assets: levels are built from small character maps with a stand-in tileset.

import { Level, TILE } from '../level/level.js';
import { moveBody, isFree } from '../sim/physics.js';
import { World, NO_INTENTS } from '../sim/world.js';

const TILESET = { tiles: {
  block: { shape: 'solid' }, deck: { shape: 'platform' },
  stairsR: { shape: 'stairs_right' }, stairsL: { shape: 'stairs_left' },
  slopeR: { shape: 'slope_right' }, slopeL: { shape: 'slope_left' },
  ceiling: { shape: 'rect', rect: [0, 0, 96, 32] }, low: { shape: 'rect', rect: [0, 0, 96, 56] },
} };
const CHARS = { '.': 0, '#': 1, '=': 2, '/': 3, '\\': 4, '>': 5, '<': 6, '^': 7, 'L': 8, 'S': 0 };
const PALETTE = ['', 'block', 'deck', 'stairsR', 'stairsL', 'slopeR', 'slopeL', 'ceiling', 'low'];

/** Build a level from rows of characters: # block, = platform, / \ stairs, > < slopes, ^ ceiling, L low ceiling, S start. */
export function mapLevel(map) {
  let spawn = { col: 0, row: 0 };
  const terrain = map.map((line, row) => [...line].map((ch, col) => {
    if (ch === 'S') spawn = { col, row };
    return CHARS[ch];
  }));
  return new Level({ id: 'test', size: { cols: map[0].length, rows: map.length }, palette: PALETTE, layers: { terrain }, spawn }, TILESET);
}

const body = (x, y, extra = {}) => ({ x, y, vx: 0, vy: 0, w: 20, h: 50, grounded: false, groundKind: null, dropTimer: 0, ...extra });
const DT = 1 / 60;

/** Step a body with gravity and a constant walking speed; returns per-tick records. */
function walk(level, b, vx, ticks) {
  const log = [];
  for (let i = 0; i < ticks; i++) {
    b.vx = vx;
    b.vy = Math.min(1400, b.vy + 2400 * DT);
    const r = moveBody(level, b, DT);
    log.push({ x: b.x, y: b.y, grounded: b.grounded, ...r });
  }
  return log;
}

function assert(condition, message) { if (!condition) throw new Error(message); }
const near = (a, b, tolerance = 0.5) => Math.abs(a - b) <= tolerance;

/** A stand-in hero: every animation is six 100 ms frames. */
function fakeHero(overrides = {}) {
  const slots = ['idle', 'run', 'jump', 'attack1', 'attack2', 'attack3', 'hit', 'death', 'teleport_out', 'teleport_in', 'crouch', 'crawl', 'fly_up', 'fly'];
  const animations = Object.fromEntries(slots.map(slot => [slot, { slot, loop: ['idle', 'run', 'crawl', 'fly'].includes(slot), durations: [100, 100, 100, 100, 100, 100] }]));
  return { id: 'tester', animations, gameplay: {
    stats: { hp: 100, mp: 100, mpRegen: 4 },
    movement: { walkSpeed: 160, runSpeed: 280, jumpHeight: 144, crawlSpeed: 70, airControl: 0.7 },
    teleport: { mp: 20, distance: 288 }, flight: { mode: 'mp', mpPerSecond: 10, speed: 240 },
    body: { x: -10, y: -50, w: 20, h: 50 }, crouchBody: { x: -10, y: -30, w: 20, h: 30 },
    abilities: { attack1: { type: 'melee', mp: 0, air: false }, attack2: { type: 'projectile', mp: 10, air: true }, attack3: { type: 'melee', mp: 0, air: false } },
    ...overrides } };
}
const CONFIG = { physics: { tickRate: 60, gravity: 2400, maxFallSpeed: 1400, runSpeedMultiplier: 1.75 }, rules: { lives: 3 } };

function runWorld(world, intents, ticks, each = () => {}) {
  for (let i = 0; i < ticks; i++) { world.stepOnce({ ...NO_INTENTS, ...(typeof intents === 'function' ? intents(i) : intents) }); each(world, i); }
}

export const tests = [
  ['a falling body lands on the floor', () => {
    const level = mapLevel(['....', '....', '####']);
    const b = body(150, 50);
    walk(level, b, 0, 60);
    assert(b.grounded && near(b.y, 2 * TILE), `expected to rest at y=192, got ${b.y}`);
  }],
  ['a fast fall does not pass through a thin platform', () => {
    const level = mapLevel(['....', '....', '.==.', '....', '....']);
    const b = body(150, 100, { vy: 1400 });
    walk(level, b, 0, 30);
    assert(b.grounded && near(b.y, 2 * TILE), `expected to land on the platform at 192, got ${b.y}`);
  }],
  ['walking into a wall stops at the wall', () => {
    const level = mapLevel(['...#', '...#', '####']);
    const b = body(100, 2 * TILE, { grounded: true });
    const log = walk(level, b, 200, 120);
    assert(near(b.x, 3 * TILE - 10), `expected x=278, got ${b.x}`);
    assert(log.some(t => t.hitWall), 'expected a wall hit to be reported');
  }],
  ['stairs are climbed by walking, without leaving the ground', () => {
    const level = mapLevel(['......', '../###', '######']);
    const b = body(100, 2 * TILE, { grounded: true });
    const log = walk(level, b, 160, 150);
    assert(near(b.y, TILE), `expected to reach the upper floor at y=96, got ${b.y}`);
    assert(b.x > 3 * TILE, `expected to have passed the stairs, x=${b.x}`);
    assert(log.every(t => t.grounded), 'left the ground while climbing');
    assert(!log.some(t => t.hitWall), 'was blocked by a step');
  }],
  ['stairs are descended without leaving the ground', () => {
    const level = mapLevel(['......', '###\\..', '######']);
    const b = body(250, TILE, { grounded: true });
    const log = walk(level, b, 160, 150);
    assert(near(b.y, 2 * TILE), `expected to reach the lower floor at y=192, got ${b.y}`);
    assert(log.every(t => t.grounded), 'left the ground while descending');
  }],
  ['running down stairs still keeps the feet on the steps', () => {
    const level = mapLevel(['......', '###\\..', '######']);
    const b = body(250, TILE, { grounded: true });
    assert(walk(level, b, 280, 100).every(t => t.grounded), 'left the ground while running down');
  }],
  ['a slope is followed up and down', () => {
    const level = mapLevel(['.......', '..>#<..', '#######']);
    const b = body(100, 2 * TILE, { grounded: true });
    const up = walk(level, b, 160, 110);
    assert(near(b.y, TILE), `expected the top at y=96, got ${b.y}`);
    assert(up.every(t => t.grounded), 'left the ground going up the slope');
    const mid = up.find(t => t.x > 2 * TILE + 40 && t.x < 2 * TILE + 60);
    assert(mid && near(mid.y, 2 * TILE - (mid.x - 2 * TILE), 1), 'feet were not on the slope surface');
    const down = walk(level, b, 160, 140);
    assert(near(b.y, 2 * TILE), `expected the bottom at y=192, got ${b.y}`);
    assert(down.every(t => t.grounded), 'left the ground going down the slope');
  }],
  ['a platform can be jumped through from below and stood on', () => {
    const level = mapLevel(['....', '.==.', '....', '####']);
    const b = body(150, 3 * TILE, { grounded: true, vy: -1000 });
    const log = [];
    for (let i = 0; i < 90; i++) { b.vy = Math.min(1400, b.vy + 2400 * DT); log.push({ ...moveBody(level, b, DT), y: b.y }); }
    assert(!log.some(t => t.hitCeiling), 'the platform blocked the jump from below');
    assert(b.grounded && near(b.y, TILE) && b.groundKind === 'platform', `expected to stand on the platform at y=96, got ${b.y}`);
  }],
  ['dropping through a platform works', () => {
    const level = mapLevel(['....', '.==.', '....', '####']);
    const b = body(150, TILE, { grounded: true, groundKind: 'platform' });
    b.dropTimer = 0.22; b.grounded = false; b.y += 1;
    walk(level, b, 0, 60);
    assert(near(b.y, 3 * TILE), `expected to land on the floor at y=288, got ${b.y}`);
  }],
  ['a ceiling stops a jump', () => {
    const level = mapLevel(['^^^^', '....', '####']);
    const b = body(150, 2 * TILE, { grounded: true, vy: -900 });
    let hit = false;
    for (let i = 0; i < 20; i++) { b.vy += 2400 * DT; hit = moveBody(level, b, DT).hitCeiling || hit; }
    assert(hit, 'expected to hit the ceiling');
    assert(b.y - b.h >= 32 - 0.5, `head went into the ceiling: top=${b.y - b.h}`);
  }],
  ['a low passage blocks a standing body and admits a crouched one', () => {
    const level = mapLevel(['....', '..L.', '####']);
    const standing = body(100, 2 * TILE, { grounded: true });
    walk(level, standing, 160, 90);
    assert(standing.x < 2 * TILE, `a 50 px body passed a 40 px gap (x=${standing.x})`);
    const crouched = body(100, 2 * TILE, { grounded: true, h: 30 });
    walk(level, crouched, 160, 150);
    assert(crouched.x > 3 * TILE, `a 30 px body was blocked by a 40 px gap (x=${crouched.x})`);
    assert(!isFree(level, 2.5 * TILE, 2 * TILE, 20, 50), 'standing room was reported under the low ceiling');
  }],
  ['the sides of a level are walls and the bottom is a pit', () => {
    const level = mapLevel(['....', '##..']);
    const b = body(60, TILE, { grounded: true });
    walk(level, b, -200, 60);
    assert(near(b.x, 10), `expected to stop at the left edge, x=${b.x}`);
    const faller = body(3.5 * TILE, 20);
    walk(level, faller, 0, 60);
    assert(faller.y > level.height, 'expected to fall out of the bottom');
  }],
  ['the hero jumps to the configured height', () => {
    const world = new World(mapLevel(['....', '....', '....', 'S...', '####']), fakeHero(), CONFIG);
    runWorld(world, {}, 30);
    const floor = world.hero.body.y;
    let top = floor;
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 60, w => { top = Math.min(top, w.hero.body.y); });
    assert(near(floor - top, 144, 8), `expected a jump of about 144, got ${(floor - top).toFixed(1)}`);
    assert(world.hero.body.grounded, 'expected to be back on the ground');
  }],
  ['releasing jump early makes a shorter hop', () => {
    const world = new World(mapLevel(['....', '....', '....', 'S...', '####']), fakeHero(), CONFIG);
    runWorld(world, {}, 30);
    const floor = world.hero.body.y;
    let top = floor;
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: i < 4 }), 60, w => { top = Math.min(top, w.hero.body.y); });
    assert(floor - top < 100, `expected a short hop, got ${(floor - top).toFixed(1)}`);
  }],
  ['stairs look like an even ramp, with no pauses or dips', () => {
    for (const run of [false, true]) {
      for (const map of [['........', 'S../####', '########'], ['........', '####\\...', '########']]) {
        const world = new World(mapLevel(map), fakeHero(), CONFIG);
        if (map[1][0] === '#') world.hero.placeAt(300, TILE);
        runWorld(world, {}, 30);
        const seen = [];
        runWorld(world, { dir: 1, run }, 140, w => seen.push(w.hero.body.y + w.hero.visualLift));
        const steps = seen.slice(1).map((y, i) => y - seen[i]);
        const first = steps.findIndex(v => Math.abs(v) > 0.01), last = steps.length - [...steps].reverse().findIndex(v => Math.abs(v) > 0.01);
        const during = steps.slice(first, last);
        assert(!during.some((v, i) => i && v * during[i - 1] < 0), 'the picture moved up and down on the stairs');
        assert(during.filter(v => Math.abs(v) < 0.01).length <= 1, `the picture paused ${during.filter(v => Math.abs(v) < 0.01).length} times on the stairs`);
        assert(Math.max(...during.map(Math.abs)) < 8, 'the picture jumped more than 8 px in one tick');
      }
    }
  }],
  ['a jump still works just after walking off a ledge', () => {
    const world = new World(mapLevel(['......', '......', 'S.....', '##....', '######']), fakeHero(), CONFIG);
    runWorld(world, {}, 20);
    let left = -1;
    runWorld(world, { dir: 1 }, 120, (w, i) => { if (left < 0 && !w.hero.body.grounded) left = i; });
    assert(left >= 0, 'never left the ledge');
    const again = new World(mapLevel(['......', '......', 'S.....', '##....', '######']), fakeHero(), CONFIG);
    runWorld(again, {}, 20);
    runWorld(again, { dir: 1 }, left + 3);                     // two ticks past the edge
    runWorld(again, { dir: 1, jumpPressed: true, jumpHeld: true }, 1);
    assert(again.hero.body.vy < -500, 'the late jump was refused');
  }],
  ['crouching under a low ceiling keeps the hero crouched', () => {
    const world = new World(mapLevel(['.....', 'S.LL.', '#####']), fakeHero(), CONFIG);
    runWorld(world, {}, 20);
    runWorld(world, { down: true, dir: 1 }, 260);
    const hero = world.hero;
    assert(hero.body.x > 2 * TILE && hero.body.x < 4 * TILE, `expected to be under the ceiling, x=${hero.body.x}`);
    runWorld(world, {}, 10);
    assert(hero.crouching, 'stood up inside the low passage');
    runWorld(world, { down: true, dir: 1 }, 400);
    runWorld(world, {}, 10);
    assert(!hero.crouching && hero.body.x > 4 * TILE, 'did not stand up after leaving the passage');
  }],
  ['abilities respect MP and the ground rule', () => {
    const world = new World(mapLevel(['....', '....', '....', 'S...', '####']), fakeHero(), CONFIG);
    runWorld(world, {}, 30);
    const hero = world.hero;
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true, attack1: i === 5 }), 8);
    assert(!hero.action, 'a ground-only attack started in the air');
    runWorld(world, { attack2: true }, 1);
    assert(hero.action?.slot === 'attack2' && near(hero.mp, 90, 1), 'the ranged attack did not start in the air or MP was not spent');
  }],
  ['teleport moves forward and stops at walls', () => {
    const world = new World(mapLevel(['......#', 'S.....#', '#######']), fakeHero(), CONFIG);
    runWorld(world, {}, 20);
    const start = world.hero.body.x;
    runWorld(world, i => ({ teleport: i === 0 }), 90);
    assert(near(world.hero.body.x - start, 288, 1), `expected to move 288, moved ${world.hero.body.x - start}`);
    runWorld(world, i => ({ teleport: i === 0 }), 90);
    assert(world.hero.body.x <= 6 * TILE - 10 + 0.5, `teleported into the wall: x=${world.hero.body.x}`);
  }],
  ['flight drains MP and ends when it runs out', () => {
    const world = new World(mapLevel(['....', '....', '....', 'S...', '####']), fakeHero({ stats: { hp: 100, mp: 5, mpRegen: 0 } }), CONFIG);
    runWorld(world, {}, 30);
    runWorld(world, i => ({ fly: i === 0, vertical: -1 }), 20);
    assert(world.hero.flying && world.hero.body.y < 4 * TILE - 20, 'did not take off');
    runWorld(world, { vertical: -1 }, 60);
    assert(!world.hero.flying, 'kept flying with no MP');
  }],
  ['falling into a pit costs a life and returns to the start', () => {
    const world = new World(mapLevel(['....', 'S...', '#...']), fakeHero(), CONFIG);
    runWorld(world, {}, 20);
    const start = { ...world.hero.body };
    for (let i = 0; i < 400 && world.hero.lives === 3; i++) runWorld(world, { dir: 1 }, 1);
    assert(world.hero.lives === 2, `expected 2 lives, got ${world.hero.lives}`);
    assert(Math.abs(world.hero.body.x - start.x) < 60, 'did not return to the start');
  }],
];

/** Run every test; returns [{name, ok, error}]. */
export function runAll() {
  return tests.map(([name, fn]) => {
    try { fn(); return { name, ok: true }; } catch (error) { return { name, ok: false, error: error.message }; }
  });
}

// ------------------------------------------------------------ level generator

import { generateLevel, ENEMY_COST } from '../level/generate.js';
import { checkReachable } from '../level/reach.js';
import { makeRng } from '../level/random.js';

/** A stand-in tileset with everything the builder looks for. */
const GEN_TILESET = {
  tiles: {
    top_l: { shape: 'solid' }, top_c: { shape: 'solid' }, top_r: { shape: 'solid' }, top_s: { shape: 'solid' }, fill: { shape: 'solid' },
    deck_l: { shape: 'platform' }, deck_c: { shape: 'platform' }, deck_r: { shape: 'platform' }, deck_s: { shape: 'platform' },
    stairs_r: { shape: 'stairs_right' }, stairs_l: { shape: 'stairs_left' },
    ceiling_center: { shape: 'rect', rect: [0, 0, 96, 32] }, back: { shape: 'none' },
  },
  groups: { background: ['back'] },
  runs: {
    floor: { left: 'top_l', center: 'top_c', right: 'top_r', single: 'top_s', below: 'fill' },
    platform: { left: 'deck_l', center: 'deck_c', right: 'deck_r', single: 'deck_s' },
  },
};
const generate = (seed, extra = {}) => generateLevel({ seed, tileset: GEN_TILESET, tilesetId: 'test', length: 100, difficulty: 3,
  enemies: ['normal_skeleton', 'undead_wolf', 'lich'], bosses: ['undead_dragon'], ...extra });

tests.push(
  ['the random source repeats for the same seed and differs for another', () => {
    const a = makeRng('abc'), b = makeRng('abc'), c = makeRng('abd');
    const seqA = [1, 2, 3, 4, 5].map(() => a.next()), seqB = [1, 2, 3, 4, 5].map(() => b.next()), seqC = [1, 2, 3, 4, 5].map(() => c.next());
    assert(seqA.join() === seqB.join(), 'the same seed gave different numbers');
    assert(seqA.join() !== seqC.join(), 'different seeds gave the same numbers');
    assert(seqA.every(v => v >= 0 && v < 1), 'a value fell outside 0–1');
  }],
  ['the same seed always builds the same level', () => {
    assert(JSON.stringify(generate('repeat').doc) === JSON.stringify(generate('repeat').doc), 'two runs with one seed differed');
    assert(JSON.stringify(generate('repeat').doc.layers) !== JSON.stringify(generate('other').doc.layers), 'two seeds gave the same level');
  }],
  ['300 generated levels are valid and completable on foot', () => {
    let retried = 0;
    for (let i = 0; i < 300; i++) {
      const { doc, map, goal, attempts } = generate(`seed-${i}`, { difficulty: 1 + (i % 5), length: 60 + (i % 4) * 50 });
      retried += attempts > 1 ? 1 : 0;
      const problems = Level.validate(doc, GEN_TILESET);
      assert(!problems.length, `seed-${i}: ${problems.join('; ')}`);
      assert(checkReachable(map, doc.spawn, goal).ok, `seed-${i}: the goal cannot be reached`);
      assert(doc.size.cols >= 60, `seed-${i}: only ${doc.size.cols} columns`);
    }
    assert(retried === 0, `${retried} of 300 seeds needed a second layout`);
  }],
  ['everything placed in a generated level stands on something', () => {
    for (let i = 0; i < 60; i++) {
      const { doc, map } = generate(`place-${i}`, { difficulty: 1 + (i % 5) });
      for (const e of doc.entities) {
        if (e.type === 'gate') {
          assert(map[e.row][e.col] === '.' && map[e.row + 1][e.col] === '.' && map[e.row - 1][e.col] === '#' && map[e.row + 2][e.col] === '#',
            `place-${i}: the gate at ${e.col},${e.row} is not in a doorway`);
          assert(doc.entities.some(o => o.link === e.id || (e.locked && o.id === 'iron_key' && o.col < e.col)), `place-${i}: nothing opens ${e.id}`);
          continue;
        }
        const below = map[e.row + 1]?.[e.col], here = map[e.row]?.[e.col];
        const floating = ['gold_coin', 'gem', 'healing_potion', 'space_potion', 'spell_scroll', 'dungeon_relic', 'iron_key'].includes(e.id);
        assert(here === '.' || here === 'S', `place-${i}: ${e.id} is inside a "${here}" cell at ${e.col},${e.row}`);
        if (!floating) assert('#=/\\'.includes(below), `place-${i}: ${e.id} at ${e.col},${e.row} has nothing under it`);
      }
      assert(doc.entities.some(e => e.type === 'boss') && doc.entities.some(e => e.id === 'dungeon_relic'), `place-${i}: no boss or relic`);
      assert(doc.entities.some(e => e.id === 'checkpoint_flag'), `place-${i}: no checkpoint`);
    }
  }],
  ['harder levels hold more dangerous enemies', () => {
    const threat = d => {
      let total = 0;
      for (let i = 0; i < 40; i++) for (const e of generate(`d-${i}`, { difficulty: d }).doc.entities) total += e.type === 'enemy' ? ENEMY_COST[e.id] : 0;
      return total;
    };
    const easy = threat(1), mid = threat(3), hard = threat(5);
    assert(mid > easy * 1.3 && hard > mid * 1.2, `threat was ${easy}, ${mid}, ${hard} at difficulty 1, 3, 5`);
  }],
  ['the completion check rejects walls, wide pits and tall ledges', () => {
    const from = { col: 0, row: 2 }, to = { col: 7, row: 2 };
    assert(checkReachable(['........', '........', '........', '########'], from, to).ok, 'a flat floor was rejected');
    assert(checkReachable(['........', '........', '........', '###.####'], from, to).ok, 'a one-tile pit was rejected');
    assert(!checkReachable(['........', '........', '........', '###..###'], from, to).ok, 'a two-tile pit was accepted');
    assert(!checkReachable(['....#...', '....#...', '....#...', '########'], from, to).ok, 'a wall was accepted');
    assert(checkReachable(['........', '........', '....####', '########'], from, { col: 7, row: 1 }).ok, 'a one-tile ledge was rejected');
    assert(!checkReachable(['........', '....####', '....####', '########'], from, { col: 7, row: 0 }).ok, 'a two-tile ledge was accepted');
    assert(checkReachable(['........', '........', '....####', '...=####', '########'], { col: 0, row: 3 }, { col: 7, row: 1 }).ok, 'a platform step was rejected');
    assert(!checkReachable(['........', '..^^....', '........', '###.####'], from, to).ok, 'a pit under a low roof was accepted');
  }],
);

// ------------------------------------------------------------------- combat

/** Six 100 ms frames, with optional events. */
const clip = (slot, loop, events) => ({ slot, loop, durations: [100, 100, 100, 100, 100, 100], events });

/** A stand-in hero whose three attacks are a melee swing, a bolt and a hex. */
function fighter(overrides = {}) {
  const hero = fakeHero({
    abilities: {
      attack1: { type: 'melee', mp: 0, damage: 10, air: false, box: { x: 10, y: -40, w: 40, h: 30 } },
      attack2: { type: 'projectile', mp: 10, damage: 15, air: true, mobile: true, crouch: true, projectile: { speed: 500, range: 400 } },
      attack3: { type: 'target', mp: 10, damage: 0, air: true, range: 500, effect: { damageTaken: 2, duration: 5 } },
    },
    ...overrides });
  hero.animations.attack1 = clip('attack1', false, [{ frame: 3, until: 4, type: 'melee' }]);
  hero.animations.attack2 = clip('attack2', false, [{ frame: 3, type: 'spawn' }]);
  hero.animations.attack3 = clip('attack3', false, [{ frame: 2, type: 'cast' }]);
  return hero;
}

/** A stand-in enemy: 30 HP, one melee attack that lands on frame 3. */
function fakeEnemy(ai = {}, extra = {}) {
  const animations = Object.fromEntries(['idle', 'walk', 'hit', 'death', 'attack1', 'attack2', 'attack3'].map(s => [s, clip(s, s === 'idle' || s === 'walk')]));
  animations.attack1 = clip('attack1', false, [{ frame: 3, type: 'melee' }]);
  animations.attack2 = clip('attack2', false, [{ frame: 3, type: 'spawn' }]);
  return { id: 'dummy', kind: 'enemy', animations, gameplay: {
    stats: { hp: 30, speed: 100, touchDamage: 4, score: 10 },
    ai: { archetype: 'walker', sight: 400, leavesPlatform: false, dropsOffLedges: false, ...ai },
    body: { x: -10, y: -50, w: 20, h: 50 },
    attacks: { attack1: { type: 'melee', damage: 8, cooldown: 1, weight: 1, box: { x: 8, y: -40, w: 30, h: 30 } } },
    ...extra } };
}

/** A world with enemies placed by column, standing on the row-3 floor of a flat room. */
function arena(enemyCols, { hero = fighter(), enemy = fakeEnemy(), map, config = CONFIG } = {}) {
  const rows = map ?? ['............', '............', 'S...........', '############'];
  const level = mapLevel(rows);
  level.doc.entities = enemyCols.map(col => ({ type: 'enemy', id: 'dummy', col, row: 2 }));
  const world = new World(level, hero, config, { 'enemy/dummy': enemy });
  runWorld(world, {}, 5);
  return world;
}
const QUIET = { ...CONFIG, rules: { lives: 3, touchDamage: false } };
/** An enemy that stands still and ignores the hero. */
const dummy = () => fakeEnemy({ archetype: 'guard', sight: 0, leash: 100 });
/** Put the hero just left of an enemy, within melee reach. */
const faceUp = (world, enemy) => { world.hero.body.x = enemy.body.x - 40; world.hero.facing = 1; };

tests.push(
  ['a melee swing hurts an enemy in reach once, and not one out of reach', () => {
    const world = arena([1, 5], { enemy: dummy(), config: QUIET });
    const [near, far] = world.enemies;
    faceUp(world, near);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(near.hp === 20, `expected the near enemy at 20 HP, got ${near.hp}`);
    assert(far.hp === 30, 'the far enemy was hit');
  }],
  ['a projectile flies, hits the first enemy and spends MP', () => {
    const world = arena([3, 5], { enemy: dummy(), config: QUIET });
    const [first, second] = world.enemies;
    runWorld(world, i => ({ attack2: i === 0 }), 80);
    assert(first.hp === 15 && second.hp === 30, `expected 15 and 30 HP, got ${first.hp} and ${second.hp}`);
    assert(near(world.hero.mp, 90, 6), `expected about 90 MP, got ${world.hero.mp}`);
    assert(world.projectiles.length === 0, 'the projectile was not removed');
  }],
  ['a shot reports where it hit, and nothing when it runs out of range', () => {
    const sprited = () => fighter({ abilities: { ...fighter().gameplay.abilities,
      attack2: { type: 'projectile', mp: 10, damage: 15, air: true, mobile: true, crouch: true, projectile: { sprite: 'arrow', speed: 500, range: 400 } } } });
    const hit = arena([3], { hero: sprited(), enemy: dummy(), config: QUIET });
    const seen = [];
    runWorld(hit, i => ({ attack2: i === 0 }), 90, w => { seen.push(...w.events.filter(e => e.type === 'impact')); w.events.length = 0; });
    assert(seen.length === 1, `expected one impact, saw ${seen.length}`);
    assert(seen[0].sprite === 'arrow' && seen[0].vx > 0 && seen[0].team === 'hero', 'the impact does not describe the shot');
    const miss = arena([14], { hero: sprited(), enemy: dummy(), config: QUIET, map: ['................', '................', '................', 'S...............', '################'] });
    const none = [];
    runWorld(miss, i => ({ attack2: i === 0 }), 120, w => { none.push(...w.events.filter(e => e.type === 'impact')); w.events.length = 0; });
    assert(none.length === 0 && miss.projectiles.length === 0, 'a shot that ran out of range reported an impact');
  }],
  ['a projectile stops at a wall and at the end of its range', () => {
    const walled = arena([5], { enemy: dummy(), config: QUIET, map: ['............', '....#.......', 'S...#.......', '############'] });
    runWorld(walled, i => ({ attack2: i === 0 }), 80);
    assert(walled.enemies[0].hp === 30, 'the projectile passed through a wall');
    const open = arena([10], { enemy: dummy(), config: QUIET });
    runWorld(open, i => ({ attack2: i === 0 }), 120);
    assert(open.enemies[0].hp === 30 && open.projectiles.length === 0, 'the projectile flew past its range');
  }],
  ['a ranged ability can be used on the move; a melee swing plants the feet', () => {
    const casting = arena([], { config: QUIET });
    runWorld(casting, { dir: 1 }, 30);
    const before = casting.hero.body.x;
    runWorld(casting, i => ({ dir: 1, attack2: i === 0 }), 30);
    assert(casting.hero.action?.slot === 'attack2', 'the ranged ability did not start while walking');
    assert(casting.hero.body.x - before > 60, `the hero stopped to cast (moved ${(casting.hero.body.x - before).toFixed(0)} px)`);
    const swinging = arena([], { config: QUIET });
    runWorld(swinging, { dir: 1 }, 30);
    const start = swinging.hero.body.x;
    runWorld(swinging, i => ({ dir: 1, attack1: i === 0 }), 30);
    assert(swinging.hero.body.x - start < 30, `the hero kept walking through a melee swing (moved ${(swinging.hero.body.x - start).toFixed(0)} px)`);
  }],
  ['magic can be cast from a crouch without standing up; a melee swing cannot', () => {
    const world = arena([3], { enemy: dummy(), config: QUIET });
    runWorld(world, { down: true }, 10);
    assert(world.hero.crouching, 'the hero did not crouch');
    runWorld(world, i => ({ down: true, attack1: i === 0 }), 5);
    assert(!world.hero.action, 'a melee swing started from a crouch');
    let low = true, shotY = null;
    runWorld(world, i => ({ down: true, attack2: i === 0 }), 60, w => {
      low = low && w.hero.crouching && w.hero.body.h === 30;
      if (w.projectiles[0] && shotY === null) shotY = w.projectiles[0].y;
    });
    assert(low, 'the hero stood up while casting');
    assert(shotY !== null && world.hero.body.y - shotY < 25, `the shot did not leave from crouch height (${shotY})`);
    assert(world.enemies[0].hp === 15, 'the crouched shot did not hit');
    const crawling = arena([], { config: QUIET });
    runWorld(crawling, { down: true, dir: 1 }, 20);
    const x = crawling.hero.body.x;
    runWorld(crawling, i => ({ down: true, dir: 1, attack2: i === 0 }), 30);
    assert(crawling.hero.action?.slot === 'attack2' && crawling.hero.body.x > x + 15 && crawling.hero.crouching, 'could not cast while crawling');
  }],
  ['attack speed can be changed for a site, a hero or one ability', () => {
    // Ticks from pressing the key until the bolt appears (it leaves on frame 3, 200 ms in at normal speed).
    const ticksToFire = (change, config = QUIET) => {
      const hero = fighter();
      change(hero.gameplay);
      const world = arena([], { hero, config });
      let fired = -1;
      runWorld(world, i => ({ attack2: i === 0 }), 60, (w, i) => { if (fired < 0 && w.projectiles.length) fired = i; });
      return fired;
    };
    const normal = ticksToFire(() => {});
    const quickAbility = ticksToFire(g => { g.abilities.attack2.speed = 2; });
    const quickHero = ticksToFire(g => { g.stats.attackSpeed = 2; });
    const quickSite = ticksToFire(() => {}, { ...QUIET, difficulty: { attackSpeed: 2 } });
    const slowHero = ticksToFire(g => { g.stats.attackSpeed = 0.5; });
    assert(normal >= 11 && normal <= 13, `expected the bolt after about 12 ticks, got ${normal}`);
    for (const [name, ticks] of [['the ability', quickAbility], ['the hero', quickHero], ['the site', quickSite]]) {
      assert(ticks >= 5 && ticks <= 7, `doubling the speed for ${name} gave ${ticks} ticks, expected about 6`);
    }
    assert(slowHero >= 23 && slowHero <= 25, `halving the hero's speed gave ${slowHero} ticks, expected about 24`);
  }],
  ['an ability with a cooldown cannot be used again until it has passed', () => {
    const hero = fighter();
    hero.gameplay.abilities.attack2.cooldown = 2;
    const world = arena([], { hero, config: QUIET });
    let shots = 0;
    const count = w => { shots += w.events.filter(e => e.type === 'ability').length; w.events.length = 0; };
    runWorld(world, i => ({ attack2: i % 10 === 0 }), 100, count);
    assert(shots === 1, `expected one shot inside the cooldown, got ${shots}`);
    runWorld(world, i => ({ attack2: i % 10 === 0 }), 60, count);
    assert(shots === 2, `expected a second shot after the cooldown, got ${shots}`);
  }],
  ['an ability used in the air skips its wind-up so it happens during the jump', () => {
    // The stand-in bolt leaves on frame 3: 200 ms after the start on the ground.
    const ticksToFire = (airborne, change = () => {}) => {
      const hero = fighter();
      change(hero.gameplay);
      const world = arena([], { hero, config: QUIET });
      if (airborne) runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 8);
      let fired = -1, firedInAir = false;
      runWorld(world, i => ({ jumpHeld: true, attack2: i === 0 }), 40, (w, i) => {
        if (fired < 0 && w.projectiles.length) { fired = i; firedInAir = !w.hero.body.grounded; }
      });
      return { fired, firedInAir };
    };
    const ground = ticksToFire(false), air = ticksToFire(true);
    assert(ground.fired >= 11 && ground.fired <= 13, `on the ground the bolt should take about 12 ticks, took ${ground.fired}`);
    assert(air.fired >= 5 && air.fired <= 7 && air.firedInAir, `in the air the bolt should take about 6 ticks, took ${air.fired}`);
    const full = ticksToFire(true, g => { g.abilities.attack2.airWindup = true; });
    assert(full.fired >= 11, `an ability marked to keep its wind-up fired after ${full.fired} ticks`);
    const none = ticksToFire(true, g => { g.combat = { airWindupFrames: 0 }; });
    assert(none.fired <= 1, `with no wind-up frames kept the bolt should leave at once, took ${none.fired}`);
  }],
  ['a melee ability marked for the air can be used in a jump', () => {
    const hero = fighter();
    hero.gameplay.abilities.attack1.air = true;
    const world = arena([], { hero, config: QUIET });
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true, attack1: i === 6 }), 10);
    assert(!world.hero.body.grounded && world.hero.action?.slot === 'attack1', 'the swing did not start in mid-air');
    const x = world.hero.body.x;
    runWorld(world, { dir: 1, jumpHeld: true }, 10);
    assert(world.hero.body.x > x + 10, 'the hero could not steer during an air attack');
  }],
  ['a hex makes the target take double damage', () => {
    const world = arena([1], { enemy: dummy(), config: QUIET });
    faceUp(world, world.enemies[0]);
    runWorld(world, i => ({ attack3: i === 0 }), 50);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(world.enemies[0].hp === 10, `expected 10 HP after a doubled hit, got ${world.enemies[0].hp}`);
  }],
  ['killing an enemy scores points and removes it', () => {
    const world = arena([1], { enemy: dummy(), config: QUIET });
    faceUp(world, world.enemies[0]);
    for (let i = 0; i < 3; i++) { world.hero.facing = 1; runWorld(world, t => ({ attack1: t === 0 }), 70); }
    assert(world.hero.score === 10, `expected 10 points, got ${world.hero.score}`);
    runWorld(world, {}, 200);
    assert(world.enemies.length === 0, 'the dead enemy was never removed');
  }],
  ['an enemy that sees the hero walks up and hits', () => {
    const world = arena([4], { config: QUIET });
    const startX = world.enemies[0].body.x;
    runWorld(world, {}, 400);
    assert(world.enemies[0].body.x < startX - 100, 'the enemy did not approach');
    assert(world.hero.hp < 100, 'the enemy never landed a hit');
  }],
  ['a patrolling enemy turns at ledges and walls and never falls', () => {
    const world = arena([7], { enemy: fakeEnemy({ sight: 0 }), config: QUIET, map: ['............', '............', 'S...........', '####..####..'] });
    const enemy = world.enemies[0];
    let min = Infinity, max = -Infinity;
    runWorld(world, {}, 1500, () => { min = Math.min(min, enemy.body.x); max = Math.max(max, enemy.body.x); });
    assert(!enemy.gone && enemy.body.y === 3 * TILE, 'the enemy fell off its platform');
    assert(max - min > 150, `the enemy barely moved (${(max - min).toFixed(0)} px)`);
    assert(min > 6 * TILE && max < 10 * TILE, `the enemy left its platform: ${min.toFixed(0)}–${max.toFixed(0)}`);
  }],
  ['a guard returns to its post', () => {
    const world = arena([8], { enemy: fakeEnemy({ archetype: 'guard', sight: 300, leash: 150 }), config: QUIET });
    const guard = world.enemies[0], post = guard.body.x;
    world.hero.body.x = 5.5 * TILE;
    runWorld(world, {}, 200);
    assert(guard.body.x < post - 60, 'the guard did not advance on the hero');
    assert(guard.body.x > post - 170, `the guard left its post by ${(post - guard.body.x).toFixed(0)} px`);
    world.hero.body.x = 0.5 * TILE;
    runWorld(world, {}, 600);
    assert(Math.abs(guard.body.x - post) < 12, 'the guard did not return to its post');
  }],
  ['a caster keeps its distance and shoots', () => {
    const caster = fakeEnemy({ archetype: 'caster', sight: 600, preferredDistance: 300, hover: true },
      { attacks: { attack2: { type: 'projectile', damage: 6, cooldown: 1.5, weight: 1, projectile: { speed: 300, range: 600 } } } });
    const world = arena([3], { enemy: caster, config: QUIET });
    let shots = 0;
    runWorld(world, {}, 400, w => { shots = Math.max(shots, w.projectiles.length); });
    assert(world.enemies[0].body.x - world.hero.body.x > 200, 'the caster stayed close');
    assert(shots > 0 && world.hero.hp < 100, 'the caster never hit with a shot');
  }],
  ['touching an enemy hurts once, then the hero is briefly safe', () => {
    const world = arena([1], { enemy: fakeEnemy({ sight: 0 }, { attacks: {} }) });
    world.hero.body.x = world.enemies[0].body.x;
    runWorld(world, {}, 2);
    assert(world.hero.hp === 96, `expected 96 HP after a touch, got ${world.hero.hp}`);
    world.hero.body.x = world.enemies[0].body.x;
    runWorld(world, {}, 5);
    assert(world.hero.hp === 96, 'the hero was hurt again while invulnerable');
  }],
  ['crouching lets a high attack pass overhead', () => {
    const high = fakeEnemy({}, { attacks: { attack1: { type: 'melee', damage: 8, cooldown: 0.2, weight: 1, box: { x: 8, y: -50, w: 60, h: 15 } } } });
    const standing = arena([1], { enemy: high, config: QUIET });
    runWorld(standing, {}, 200);
    assert(standing.hero.hp < 100, 'the high attack missed a standing hero');
    const ducking = arena([1], { enemy: high, config: QUIET });
    runWorld(ducking, { down: true }, 200);
    assert(ducking.hero.hp === 100, 'the high attack hit a crouching hero');
  }],
  ['a stunned enemy cannot act', () => {
    const world = arena([2], { config: QUIET });
    world.enemies[0].applyEffect({ stun: 3 });
    const x = world.enemies[0].body.x;
    runWorld(world, {}, 150);
    assert(Math.abs(world.enemies[0].body.x - x) < 8 && world.hero.hp === 100, 'a stunned enemy moved or attacked');
  }],
  ['a hero who runs out of health loses a life and returns to the start', () => {
    const world = arena([1], { config: QUIET });
    const start = world.hero.body.x;
    world.hero.body.x = 5 * TILE;
    world.hurtHero(500, world.enemies[0]);
    assert(world.hero.dead && world.hero.hp === 0, 'the hero did not die');
    runWorld(world, {}, 150);
    assert(!world.hero.dead && world.hero.lives === 2 && world.hero.hp === 100, 'the hero did not come back with full health and one life fewer');
    assert(Math.abs(world.hero.body.x - start) < 80, 'the hero did not return to the start');
  }],
  ['losing the last life ends the game', () => {
    const world = arena([], { config: { ...QUIET, rules: { lives: 1, touchDamage: false } } });
    world.hurtHero(500, { x: 0 });
    runWorld(world, {}, 200);
    assert(world.over && world.hero.dead, 'the game did not end');
  }],
  ['the difficulty settings scale damage and health', () => {
    const hard = { ...QUIET, difficulty: { enemyHealth: 2, playerDamage: 0.5 } };
    const world = arena([1], { enemy: dummy(), config: hard });
    assert(world.enemies[0].hp === 60, `expected 60 HP, got ${world.enemies[0].hp}`);
    faceUp(world, world.enemies[0]);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(world.enemies[0].hp === 55, `expected 55 HP after a halved hit, got ${world.enemies[0].hp}`);
  }],
);

// ------------------------------------------------------------------ objects

/** A stand-in object with the three standard animations. */
function fakeObject(gameplay, persistent = false) {
  const animations = { idle: clip('idle', true), interact: clip('interact', false), vanish: clip('vanish', false) };
  return { id: 'thing', kind: 'object', persistent, animations,
    gameplay: { box: { x: -14, y: -30, w: 28, h: 30 }, ...gameplay } };
}
const OBJECTS = {
  'object/coin': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { score: 1 } }),
  'object/potion': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { hp: 40 } }),
  'object/key': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { keys: 1 } }),
  'object/scroll': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { buff: { damage: 2, duration: 15 } } }),
  'object/chest': fakeObject({ use: 'interact', behaviour: 'container', loot: [{ object: 'coin', count: 3 }] }),
  'object/crate': fakeObject({ use: 'attack', behaviour: 'breakable', hp: 1, solid: true, loot: [{ object: 'coin' }] }),
  'object/flag': fakeObject({ use: 'touch', behaviour: 'checkpoint', gives: { hpFraction: 1 } }, true),
  'object/shrine': fakeObject({ use: 'interact', behaviour: 'shrine', gives: { hpFraction: 1, mpFraction: 1 }, cooldown: 5 }, true),
  'object/lever': fakeObject({ use: 'interact', behaviour: 'switch' }, true),
  'object/relic': fakeObject({ use: 'touch', behaviour: 'goal', gives: { score: 100 } }),
};

/** A flat room holding the listed things: [type, id, col, extra]. */
function room(things, { map, config = QUIET, enemy = dummy() } = {}) {
  const level = mapLevel(map ?? ['............', '............', 'S...........', '############']);
  level.doc.entities = things.map(([type, id, col, extra]) => ({ type, id, col, row: 2, ...extra }));
  const world = new World(level, fighter(), config, { ...OBJECTS, 'enemy/dummy': enemy });
  runWorld(world, {}, 5);
  return world;
}
const walkTo = (world, col, ticks = 400) => {
  for (let i = 0; i < ticks && world.hero.body.x < col * TILE + 40; i++) runWorld(world, { dir: 1 }, 1);
};

tests.push(
  ['walking into pickups collects them', () => {
    const world = room([['object', 'coin', 2], ['object', 'coin', 3], ['object', 'key', 4]]);
    walkTo(world, 5);
    assert(world.hero.score === 2 && world.hero.keys === 1, `expected 2 points and 1 key, got ${world.hero.score} and ${world.hero.keys}`);
    runWorld(world, {}, 120);
    assert(world.objects.length === 0, 'collected pickups were not removed');
  }],
  ['a potion heals without going over the maximum', () => {
    const world = room([['object', 'potion', 2], ['object', 'potion', 4]]);
    world.hero.hp = 30;
    walkTo(world, 3);
    assert(world.hero.hp === 70, `expected 70 HP, got ${world.hero.hp}`);
    walkTo(world, 5);
    assert(world.hero.hp === 100, `expected to stop at 100 HP, got ${world.hero.hp}`);
  }],
  ['a scroll doubles damage for a while', () => {
    const world = room([['object', 'scroll', 1], ['enemy', 'dummy', 4]]);
    walkTo(world, 1.2);
    faceUp(world, world.enemies[0]);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(world.enemies[0].hp === 10, `expected 10 HP after a doubled hit, got ${world.enemies[0].hp}`);
    runWorld(world, {}, 60 * 16);
    world.enemies[0].hp = 30;
    faceUp(world, world.enemies[0]);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(world.enemies[0].hp === 20, `the boost did not wear off (enemy at ${world.enemies[0].hp} HP)`);
  }],
  ['a chest opens with the interact key and gives its loot', () => {
    const world = room([['object', 'chest', 2]]);
    walkTo(world, 2);
    assert(world.objects.length === 1 && world.hero.score === 0, 'the chest opened by touch');
    assert(world.prompt === world.objects[0], 'no prompt was offered at the chest');
    runWorld(world, i => ({ interact: i === 0 }), 120);
    assert(world.hero.score === 3, `expected 3 coins, got ${world.hero.score}`);
    assert(world.objects.some(o => o.entity === OBJECTS['object/chest'] && o.state === 'used'), 'the chest did not stay open');
  }],
  ['a locked chest needs a key', () => {
    const world = room([['object', 'chest', 2, { locked: true }], ['object', 'key', 5]]);
    walkTo(world, 2);
    runWorld(world, i => ({ interact: i === 0 }), 30);
    assert(world.objects[0].state === 'idle', 'a locked chest opened without a key');
    walkTo(world, 5.3);
    for (let i = 0; i < 300 && world.hero.body.x > 2 * TILE + 50; i++) runWorld(world, { dir: -1 }, 1);
    runWorld(world, i => ({ interact: i === 0 }), 120);
    assert(world.hero.keys === 0 && world.hero.score === 3, 'the key did not open the chest');
  }],
  ['a crate blocks the way until it is broken, then drops loot', () => {
    const world = room([['object', 'crate', 3]]);
    walkTo(world, 6, 200);
    assert(world.hero.body.x < 3.5 * TILE, `the hero walked through a crate (x=${world.hero.body.x})`);
    runWorld(world, i => ({ attack1: i === 0 }), 60);
    walkTo(world, 6);
    assert(world.hero.body.x > 5 * TILE, 'the broken crate still blocked the way');
    assert(world.hero.score === 1, 'the crate dropped no loot');
  }],
  ['a projectile breaks a crate and stops there', () => {
    const world = room([['object', 'crate', 3], ['enemy', 'dummy', 5]]);
    runWorld(world, i => ({ attack2: i === 0 }), 80);
    assert(world.objects.every(o => o.entity !== OBJECTS['object/crate'] || o.state !== 'idle'), 'the crate was not broken');
    assert(world.enemies[0].hp === 30, 'the shot carried on through the crate');
  }],
  ['a checkpoint flag moves the respawn point and refills health', () => {
    const world = room([['object', 'flag', 6]]);
    world.hero.hp = 20;
    walkTo(world, 6.2);
    assert(world.hero.hp === 100, 'the flag did not refill health');
    world.hurtHero(500, { x: 0 });
    runWorld(world, {}, 150);
    assert(Math.abs(world.hero.body.x - 6.5 * TILE) < 10, `expected to return to the flag, x=${world.hero.body.x}`);
  }],
  ['a shrine refills health and mana, then rests', () => {
    const world = room([['object', 'shrine', 2]]);
    walkTo(world, 2);
    world.hero.hp = 10; world.hero.mp = 0;
    runWorld(world, i => ({ interact: i === 0 }), 10);
    assert(world.hero.hp === 100 && world.hero.mp > 99, 'the shrine did not refill');
    world.hero.hp = 10;
    runWorld(world, i => ({ interact: i === 0 }), 60);
    assert(world.hero.hp === 10, 'the shrine worked again at once');
    runWorld(world, {}, 60 * 5);
    runWorld(world, i => ({ interact: i === 0 }), 10);
    assert(world.hero.hp === 100, 'the shrine did not work again after resting');
  }],
  ['a lever opens its gate', () => {
    const world = room([['object', 'lever', 1, { link: 'door' }], ['gate', 'door', 4, { row: 1, height: 2 }]],
      { map: ['....#.......', '............', 'S...........', '############'] });
    walkTo(world, 8, 240);
    assert(world.hero.body.x < 4.5 * TILE, 'the hero walked through a closed gate');
    for (let i = 0; i < 300 && world.hero.body.x > TILE + 50; i++) runWorld(world, { dir: -1 }, 1);
    runWorld(world, i => ({ interact: i === 0 }), 80);
    assert(world.gates[0].open, 'the lever did not open the gate');
    walkTo(world, 8);
    assert(world.hero.body.x > 7 * TILE, 'the open gate still blocked the way');
  }],
  ['a locked gate opens for a hero carrying a key', () => {
    const world = room([['object', 'key', 2], ['gate', 'door', 4, { row: 1, height: 2, locked: true }]],
      { map: ['....#.......', '............', 'S...........', '############'] });
    walkTo(world, 8);
    assert(world.gates[0].open && world.hero.keys === 0 && world.hero.body.x > 7 * TILE, 'the key did not open the gate');
  }],
  ['a defeated enemy can drop loot', () => {
    const generous = fakeEnemy({ archetype: 'guard', sight: 0, leash: 100 }, { drops: [{ object: 'coin', chance: 1, count: 2 }] });
    const world = room([['enemy', 'dummy', 2]], { enemy: generous });
    world.hurtEnemy(world.enemies[0], 99, world.hero);
    assert(world.objects.length === 2, `expected 2 coins on the ground, got ${world.objects.length}`);
    runWorld(world, {}, 30);
    walkTo(world, 4);
    assert(world.hero.score === 12, `expected 10 for the kill and 2 coins, got ${world.hero.score}`);
  }],
  ['reaching the relic completes the level', () => {
    const world = room([['object', 'relic', 5, { appears: 'boss_defeated' }]]);
    walkTo(world, 5.3);
    assert(world.complete && world.hero.score === 100, 'the level was not completed');
    assert(world.time > 1 && world.deaths === 0, 'the time or death count is wrong');
  }],
);

// ------------------------------------------------------------------- bosses

/** A stand-in boss: 200 HP, three phases, a swing, a ground wave, a breath and a volley. */
function fakeBoss(extra = {}) {
  const animations = Object.fromEntries(['idle', 'walk', 'fly', 'hit', 'death'].map(s => [s, clip(s, ['idle', 'walk', 'fly'].includes(s))]));
  animations.attack1 = clip('attack1', false, [{ frame: 3, until: 4, type: 'melee' }]);
  animations.attack2 = clip('attack2', false, [{ frame: 4, type: 'emit' }]);
  animations.attack3 = clip('attack3', false, [{ frame: 4, until: 5, type: 'emit' }]);
  animations.attack4 = clip('attack4', false, [{ frame: 4, type: 'emit' }]);
  return { id: 'tyrant', kind: 'boss', name: 'Tyrant', animations, gameplay: {
    stats: { hp: 200, speed: 80, touchDamage: 10, score: 500 },
    body: { x: -30, y: -80, w: 60, h: 80 },
    phases: [{ untilHp: 0.66, attacks: ['attack1'], tempo: 1 }, { untilHp: 0.33, attacks: ['attack1', 'attack2'], tempo: 1.2 },
      { untilHp: 0, attacks: ['attack1', 'attack2', 'attack3', 'attack4'], tempo: 1.4 }],
    attacks: {
      attack1: { type: 'melee', damage: 20, cooldown: 1, box: { x: 20, y: -70, w: 50, h: 60 } },
      attack2: { type: 'shockwave', damage: 15, cooldown: 2, radius: 400 },
      attack3: { type: 'breath', damage: 25, cooldown: 3, range: 250, box: { x: 30, y: -60, w: 20, h: 40 } },
      attack4: { type: 'projectile', damage: 12, cooldown: 3, projectile: { speed: 400, range: 800, count: 3, spread: 20 } },
    }, ...extra } };
}

/** A long flat room with a boss arena on its right half, a relic at the far end and a flag at the start. */
function bossRoom({ boss = fakeBoss(), config = QUIET, attacks } = {}) {
  if (attacks) boss.gameplay.phases = [{ untilHp: 0, attacks, tempo: 1 }];
  const level = mapLevel(['....................', '....................', '....................', 'S...................', '####################']);
  level.doc.entities = [{ type: 'boss', id: 'tyrant', col: 14, row: 3 }, { type: 'object', id: 'relic', col: 18, row: 3, appears: 'boss_defeated' }];
  level.doc.regions = [{ type: 'boss_arena', col: 6, row: 0, cols: 14, rows: 5 }];
  const world = new World(level, fighter(), config, { ...OBJECTS, 'boss/tyrant': boss });
  runWorld(world, {}, 5);
  return world;
}
const enterArena = world => { world.hero.body.x = 7.5 * TILE; runWorld(world, {}, 2); };

tests.push(
  ['a boss waits until the hero enters the arena, then the way back shuts', () => {
    const world = bossRoom();
    const boss = world.enemies[0], x = boss.body.x;
    runWorld(world, {}, 200);
    assert(!boss.awake && boss.body.x === x && world.hero.hp === 100, 'the boss acted before the hero arrived');
    assert(world.objects[0].hidden, 'the relic was available before the boss was beaten');
    enterArena(world);
    assert(boss.awake && world.arena.locked, 'the arena did not lock');
    for (let i = 0; i < 200; i++) runWorld(world, { dir: -1 }, 1);
    assert(world.hero.body.x > 6 * TILE, `the hero walked back out of the arena (x=${world.hero.body.x.toFixed(0)})`);
  }],
  ['a boss is not staggered or pushed by hits, and moves through its phases', () => {
    const world = bossRoom();
    const boss = world.enemies[0];
    enterArena(world);
    const x = boss.body.x;
    world.hurtEnemy(boss, 10, world.hero, { knockback: 500 });
    assert(boss.action?.slot !== 'hit' && Math.abs(boss.body.vx) < 100, 'the boss was staggered or knocked back');
    assert(boss.phase === 0 && boss.tempo === 1, 'the boss started in the wrong phase');
    world.hurtEnemy(boss, 70, world.hero);
    assert(boss.phase === 1 && boss.attackList().length === 2, `expected phase 2 at ${boss.hp} HP, got phase ${boss.phase + 1}`);
    world.hurtEnemy(boss, 70, world.hero);
    assert(boss.phase === 2 && boss.tempo === 1.4 && boss.attackList().length === 4, 'the last phase did not unlock every attack');
    assert(Math.abs(boss.body.x - x) < 40, 'the boss was moved by the blows');
  }],
  ['a boss walks up and strikes', () => {
    const world = bossRoom({ attacks: ['attack1'] });
    enterArena(world);
    runWorld(world, {}, 600);
    assert(world.hero.hp < 100, 'the boss never hurt the hero');
  }],
  ['a ground wave misses a hero who is in the air', () => {
    const grounded = bossRoom({ attacks: ['attack2'] });
    enterArena(grounded);
    grounded.hero.body.x = grounded.enemies[0].body.x - 250;
    runWorld(grounded, {}, 90);
    assert(grounded.hero.hp === 85, `expected the wave to deal 15, hero at ${grounded.hero.hp}`);
    const flying = bossRoom({ attacks: ['attack2'] });
    enterArena(flying);
    flying.hero.body.x = flying.enemies[0].body.x - 250;
    runWorld(flying, i => ({ fly: i === 0, vertical: i < 20 ? -1 : 0 }), 90);
    assert(flying.hero.hp === 100, 'the wave hit a hero who was off the ground');
  }],
  ['breath reaches well beyond the boss, and a volley fires three shots', () => {
    const breath = bossRoom({ attacks: ['attack3'] });
    enterArena(breath);
    breath.hero.body.x = breath.enemies[0].body.x - 200;
    runWorld(breath, {}, 90);
    assert(breath.hero.hp === 75, `expected the breath to deal 25, hero at ${breath.hero.hp}`);
    const volley = bossRoom({ attacks: ['attack4'] });
    enterArena(volley);
    let most = 0;
    runWorld(volley, {}, 80, w => { most = Math.max(most, w.projectiles.length); });
    assert(most === 3, `expected 3 shots in the air, saw ${most}`);
  }],
  ['defeating the boss opens the arena, reveals the relic and scores', () => {
    const world = bossRoom();
    enterArena(world);
    world.hurtEnemy(world.enemies[0], 999, world.hero);
    runWorld(world, {}, 5);
    assert(!world.arena.locked && world.boss === null, 'the arena stayed shut');
    assert(world.hero.score === 500 && !world.objects[0].hidden, 'no score, or the relic stayed hidden');
    runWorld(world, {}, 400);
    assert(world.enemies.length === 1, 'the fallen boss disappeared');
    world.hero.body.x = 18.5 * TILE;
    runWorld(world, {}, 3);
    assert(world.complete, 'touching the relic did not complete the level');
  }],
  ['if the hero dies, the boss fight starts over', () => {
    const world = bossRoom();
    const boss = world.enemies[0];
    enterArena(world);
    world.hurtEnemy(boss, 150, world.hero);
    runWorld(world, {}, 60);
    world.hurtHero(999, boss);
    runWorld(world, {}, 150);
    assert(!world.hero.dead && world.hero.body.x < 2 * TILE, 'the hero did not return to the start');
    assert(boss.hp === 200 && boss.phase === 0 && !boss.awake && Math.abs(boss.body.x - 14.5 * TILE) < 2, 'the boss was not restored');
    assert(!world.arena.locked, 'the arena stayed shut after the hero died');
    for (let i = 0; i < 300 && world.hero.body.x < 7.2 * TILE; i++) runWorld(world, { dir: 1 }, 1);
    assert(world.arena.locked && boss.awake, 'walking back in did not restart the fight');
  }],
);

// ----------------------------------------------------------------- dialogue

import { LineDirector } from '../speech/lines.js';
import { parseMidi } from '../audio/midi.js';
import { Solitaire } from '../minigames/solitaire.js';
import { Farkle, scoreSet, bestOf } from '../minigames/farkle.js';
import { Snake } from '../minigames/snake.js';
import { Tower } from '../minigames/tower.js';
import { Chess, chooseMove } from '../minigames/chess.js';
import { Mahjong, tileSet, turtleLayout } from '../minigames/mahjong.js';

const sq = name => 'abcdefgh'.indexOf(name[0]) + (8 - Number(name[1])) * 8;
const playAll = (game, moves) => moves.split(' ').forEach(m => { if (!game.play({ from: sq(m.slice(0, 2)), to: sq(m.slice(2, 4)), promotion: m[4] })) throw new Error(`${m} was refused`); });

tests.push(
  ['chess counts the right number of moves in positions whose counts are known', () => {
    const known = [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902]],
      ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039]],        // castling, pins, en passant
      ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812]],                                // en passant that would uncover a check
      ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264]],               // promotions
      ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486]]];
    for (const [fen, counts] of known) {
      const game = new Chess(fen);
      counts.forEach((want, i) => { const got = game.perft(i + 1); assert(got === want, `${fen}: ${got} ways at depth ${i + 1}, expected ${want}`); });
      assert(game.fen() === fen, 'counting moves left the position changed');
    }
  }],
  ['chess knows checkmate, stalemate, the draws, castling, en passant and promotion', () => {
    const mate = new Chess();
    playAll(mate, 'f2f3 e7e5 g2g4 d8h4');
    const lost = mate.status();
    assert(lost.over && lost.result === 'checkmate' && lost.winner === 'b' && lost.check, 'the quickest checkmate was not recognised');
    assert(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1').status().result === 'stalemate', 'stalemate was not recognised');
    assert(new Chess('8/8/4k3/8/8/3K4/8/8 w - - 0 1').status().result === 'material', 'two bare kings should be a draw');
    assert(new Chess('8/8/4k3/8/8/3KB3/8/8 w - - 0 1').status().result === 'material' && !new Chess('8/8/4k3/8/8/3KR3/8/8 w - - 0 1').status().over, 'king and bishop is a draw; king and rook is not');
    assert(new Chess('8/8/4k3/8/8/3KR3/8/8 w - - 100 80').status().result === 'fifty', 'the fifty-move rule was not applied');
    const again = new Chess();
    playAll(again, 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
    assert(again.status().result === 'repetition', 'the same position three times should be a draw');
    const castle = new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    playAll(castle, 'e1g1 e8c8');
    assert(castle.board[sq('f1')] === 'R' && castle.board[sq('g1')] === 'K' && castle.board[sq('d8')] === 'r' && castle.board[sq('c8')] === 'k' && castle.castling === '', 'castling did not move king and rook');
    assert(!new Chess('r3k2r/8/8/8/8/8/4r3/R3K2R w KQ - 0 1').moves().some(m => m.castle), 'castling out of check was allowed');
    const passing = new Chess('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1');
    playAll(passing, 'd7d5 e5d6');
    assert(passing.board[sq('d6')] === 'P' && passing.board[sq('d5')] === null, 'the pawn taken in passing was left on the board');
    const crown = new Chess('8/4P1k1/8/8/8/8/8/4K3 w - - 0 1');
    playAll(crown, 'e7e8n');
    assert(crown.board[sq('e8')] === 'N', 'the pawn did not become the piece asked for');
    assert(crown.takeBack() && crown.board[sq('e7')] === 'P' && crown.board[sq('e8')] === null && crown.turn === 'w', 'taking a move back did not restore the position');
    assert(!new Chess().play({ from: sq('e2'), to: sq('e5') }), 'an illegal move was played');
  }],
  ['the chess opponent takes a mate in one, and never makes an illegal move', () => {
    const mate = new Chess('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1');
    const move = chooseMove(mate, { level: 2, budget: 2000 });
    mate.play(move);
    assert(mate.status().result === 'checkmate', 'the opponent missed a mate in one');
    const game = new Chess(), rng = makeRng('chess');
    for (let i = 0; i < 30 && !game.status().over; i++) {
      const chosen = chooseMove(game, { level: 1, random: rng.next });
      assert(chosen && game.play(chosen), `move ${i + 1} was not legal`);
    }
  }],
  ['mahjong lays out 144 tiles in matching pairs, in a deal that can be cleared', () => {
    const layout = turtleLayout();
    assert(layout.length === 144 && new Set(layout.map(p => p.join())).size === 144 && tileSet().length === 144, 'the layout or the tile set is not 144');
    const game = new Mahjong({ random: makeRng('tiles').next });
    const groups = {};
    for (const tile of game.tiles) groups[tile.group] = (groups[tile.group] ?? 0) + 1;
    assert(Object.keys(groups).length === 36 && Object.values(groups).every(n => n === 4), 'the faces are not four each of 34 kinds, with four flowers and four seasons');
    assert(game.isFree(game.tiles[143]) && !game.isFree(game.tiles.find(t => t.z === 3)), 'the cap should be free and the tiles under it not');
    // The order the deal was built in clears it.
    for (const [a, b] of game.solution) assert(game.take(game.tiles[a], game.tiles[b]), 'a pair in the deal\'s own solution could not be taken');
    assert(game.won && game.pairs === 72, 'following the solution did not clear the table');
  }],
  ['mahjong takes only free matching pairs, and can undo and reshuffle', () => {
    const game = new Mahjong({ random: makeRng('pairs').next });
    const [[a, b]] = game.moves();
    const blocked = game.tiles.find(t => !game.isFree(t)), other = game.tiles.find(t => game.isFree(t) && t.group !== a.group);
    assert(!game.take(a, a) && !game.take(a, other) && !game.take(blocked, blocked), 'a tile was taken with itself, with a different face, or while blocked');
    assert(game.take(a, b) && game.remaining.length === 142 && game.undo() && game.remaining.length === 144 && !game.undo(), 'taking a pair and putting it back went wrong');
    game.take(a, b);
    const before = game.remaining.map(t => t.group).sort().join();
    assert(game.reshuffle() && game.remaining.map(t => t.group).sort().join() === before && game.history.length === 0, 'a reshuffle changed which tiles are left');
    const left = game.remaining;                     // the solution names tiles by their place among these
    for (const [x, y] of game.solution) assert(game.take(left[x], left[y]), 'the reshuffled tiles could not be cleared');
    assert(game.won, 'the reshuffled table was not cleared');
    // Two tiles, one on top of the other, can never both be free.
    const tower = new Mahjong({ random: makeRng('stack').next, layout: [[0, 0, 0], [0, 0, 1], [8, 0, 0], [10, 0, 0]] });
    for (const t of tower.tiles) t.gone = t.x > 0;
    assert(tower.stuck && !tower.reshuffle(), 'a position that cannot be cleared was shuffled as if it could');
  }]);

/** Numbers handed out in order, in place of chance: each is the die face wanted, 1 to 6. */
const loaded = faces => { let i = 0; return () => (faces[i++ % faces.length] - 0.5) / 6; };

tests.push(
  ['dice score as the rules say, and a set with a die that scores nothing is refused', () => {
    const cases = [[[1], 100], [[5], 50], [[1, 5, 5], 200], [[2, 2, 2], 200], [[1, 1, 1], 1000], [[6, 6, 6, 6], 1200], [[3, 3, 3, 3, 3], 1200],
      [[1, 2, 3, 4, 5, 6], 1500], [[2, 2, 4, 4, 6, 6], 1500], [[4, 4, 4, 1, 5], 550], [[2], 0], [[1, 3], 0], [[2, 2, 5], 0], [[], 0]];
    for (const [dice, want] of cases) assert(scoreSet(dice) === want, `${dice.join(' ')} scored ${scoreSet(dice)}, expected ${want}`);
    assert(bestOf([2, 3, 4, 6, 6]).score === 0, 'a roll with nothing in it should be a farkle');
    const best = bestOf([1, 5, 2, 2, 2, 3]);
    assert(best.score === 350 && best.picks.length === 5, 'the best of 1 5 2 2 2 3 is 350 from five dice');
  }],
  ['a dice turn: keep, roll again, bank; a roll with nothing loses the turn; the target wins', () => {
    const g = new Farkle({ target: 500, random: loaded([1, 5, 2, 3, 4, 6, /* second roll, four dice */ 2, 3, 4, 6, /* opponent */ 1, 1, 1, 2, 3, 4]) });
    assert(!g.bank(), 'banked before rolling');
    assert(g.roll() && !g.roll(), 'a second roll was allowed before any dice were kept');
    assert(g.setAside([2]) === 0 && g.setAside([0, 2]) === 0, 'a die that scores nothing was kept');
    assert(g.setAside([0, 1]) === 150 && g.points === 150 && g.left === 4, 'keeping the 1 and the 5 should earn 150 and leave four dice');
    g.roll();
    assert(g.farkled && !g.setAside([0]), 'four dice with nothing in them should be a farkle');
    assert(g.passAfterFarkle() && g.turn === 1 && g.totals[0] === 0 && g.points === 0, 'the turn\'s points were not lost');
    g.roll();
    assert(g.advise().act === 'aside' && g.setAside(g.advise().picks) === 1000, 'the opponent should keep its three 1s');
    assert(g.advise().act === 'bank', 'the opponent should bank a winning total');
    g.bank();
    assert(g.winner === 1 && g.totals[1] === 1000 && !g.roll(), 'the game should be over, won by the opponent');
    const hot = new Farkle({ random: loaded([1, 2, 3, 4, 5, 6]) });
    hot.roll(); hot.setAside([0, 1, 2, 3, 4, 5]);
    assert(hot.points === 1500 && hot.left === 6, 'keeping all six dice should give all six back to roll');
  }],
  ['the snake moves, grows when it eats, cannot reverse, and dies on walls and on itself', () => {
    const s = new Snake({ cols: 8, rows: 6, random: () => 0.999 });
    const head = () => s.body[0].join(',');
    s.apple = [4, 3];
    assert(head() === '2,3' && s.step() === 'moved' && head() === '3,3', 'the snake did not move one square');
    assert(s.step() === 'ate' && s.body.length === 4 && s.eaten === 1, 'eating should grow the snake by one');
    assert(!s.covers(...s.apple), 'the new apple was put on the snake');
    s.turn('left'); s.step();
    assert(head() === '5,3', 'the snake turned straight back on itself');
    s.turn('up'); s.turn('left'); s.step(); s.step();
    assert(head() === '4,2', 'two quick turns should both be made, one a step');
    s.turn('down');
    assert(s.step() === 'moved' && head() === '4,3', 'the square the tail is just leaving should be free to move into');
    s.body = [[3, 2], [3, 3], [4, 3], [4, 2], [4, 1], [3, 1]]; s.heading = 'up'; s.turns = [];
    s.turn('right'); s.step();
    assert(s.over, 'running into its own body should end the game');
    const w = new Snake({ cols: 5, rows: 4 });
    let result;
    for (let i = 0; i < 6 && result !== 'died'; i++) result = w.step();
    assert(result === 'died' && w.over && w.step() === null, 'running into the wall should end the game');
  }],
  ['the tower keeps what lands, cuts what overhangs, and ends on a miss', () => {
    const t = new Tower({ width: 300, block: 100, speed: 100, snap: 4 });
    assert(t.height === 0 && t.top.x === 100 && t.moving.x === 0, 'the game should start with a centred foundation and a block at the left');
    t.update(1);
    assert(near(t.moving.x, 100, 0.01) && t.drop() === 'perfect' && t.top.w === 100 && t.height === 1, 'a drop square on the block below should be perfect');
    assert(t.moving.x === 200 && t.moving.direction === -1, 'the next block should come from the other side');
    t.moving.x = 130;
    assert(t.drop() === 'placed' && t.top.x === 130 && t.top.w === 70 && t.cut.w === 30 && t.cut.x === 200, 'the overhang was not cut off');
    t.moving.x = 250;
    assert(t.drop() === 'missed' && t.over && t.height === 2 && t.drop() === null, 'a block that misses should end the game');
    const thin = new Tower({ width: 300, block: 100 });
    thin.moving.x = 199;
    assert(thin.drop() === 'missed', 'a sliver of overlap should count as a miss');
    assert(new Tower({ width: 300, block: 900 }).top.w <= 240, 'a first block wider than the play area should be narrowed');
    const bounce = new Tower({ width: 300, block: 100, speed: 250 });
    bounce.update(1);
    assert(bounce.moving.x === 150 && bounce.moving.direction === -1, 'the block should turn round at the side');
  }]);

tests.push(
  ['the site can make bosses weaker without changing ordinary enemies', () => {
    const easy = { ...QUIET, difficulty: { bossHealth: 0.5, bossDamage: 0.5 } };
    const plain = bossRoom(), soft = bossRoom({ config: easy });
    const bossOf = w => w.enemies.find(e => e.boss);
    assert(bossOf(soft).maxHp === Math.round(bossOf(plain).maxHp / 2) && bossOf(soft).hp === bossOf(soft).maxHp, 'the boss did not start with half its health');
    assert(bossOf(soft).touchScale === bossOf(plain).touchScale / 2, 'the boss\'s touch was not halved');
    const grunt = arena([3], { enemy: dummy(), config: easy }).enemies[0];
    assert(grunt.maxHp === 30, 'an ordinary enemy was changed too');
  }]);

tests.push(
  ['a saved game puts the hero, enemies, objects, gates and loot back as they were', () => {
    const build = () => {
      const world = room([['object', 'crate', 3], ['object', 'chest', 6], ['gate', 'g1', 9, { row: 1, height: 2 }],
        ['object', 'lever', 8, { link: 'g1' }], ['enemy', 'dummy', 10], ['enemy', 'dummy', 11]]);
      return world;
    };
    const world = build();
    // Change things: hurt the hero and an enemy, break or open what there is, spend and earn.
    const hero = world.hero;
    hero.bonus.maxHp = 10; hero.applyUpgrades(world.goods);
    hero.hp = 41; hero.mp = 17; hero.gold = 23; hero.keys = 2; hero.score = 99;
    hero.body.x = 300; hero.addBoost({ stat: 'damage', factor: 2, duration: 30 });
    world.enemies[0].hp = 11; world.enemies[0].body.x += 40;
    const gone = world.objects[0]; gone.gone = true; if (gone.solid) world.unblock(gone.solid);
    world.objects[1].state = 'used';
    world.openGate(world.gates[0]);
    world.addObject('coin', 500, 288);                         // something dropped on the floor
    world.checkpoint = { x: 250, y: 288 };
    world.tick = 600; world.deaths = 3;
    const snap = JSON.parse(JSON.stringify(world.snapshot())); // as it comes back from storage
    const again = build();
    again.restore(snap);
    const h2 = again.hero;
    assert(h2.hp === 41 && h2.mp === 17 && h2.gold === 23 && h2.keys === 2 && h2.score === 99, 'the hero\'s numbers were not restored');
    assert(h2.maxHp === hero.maxHp && h2.body.x === 300 && h2.boosts.length === 1, 'the hero\'s maximum, place or boost was not restored');
    assert(again.enemies.length === world.enemies.length && again.enemies[0].hp === 11 && again.enemies[0].body.x === world.enemies[0].body.x, 'the enemy was not restored');
    assert(!again.objects.some(o => o.slot === gone.slot), 'a broken object came back');
    assert(again.objects.find(o => o.slot === world.objects[1].slot).state === 'used', 'an opened object closed again');
    assert(again.objects.filter(o => o.slot == null).length === 1, 'loot on the floor was not restored');
    assert(again.gates[0].open && !again.level.dynamic.includes(again.gates[0].rect), 'the gate shut again');
    assert(again.checkpoint.x === 250 && again.tick === 600 && again.deaths === 3, 'the checkpoint, time or deaths were not restored');
    runWorld(again, {}, 30);
    assert(!again.hero.dead && again.hero.body.grounded, 'the restored world did not carry on');
    // An enemy that had been defeated stays gone.
    world.enemies[0].dead = true;
    const cleared = build();
    cleared.restore(JSON.parse(JSON.stringify(world.snapshot())));
    assert(cleared.enemies.length === world.enemies.length - 1, 'a defeated enemy came back');
  }]);

const card = (rank, suit, up = true) => ({ rank, suit, up });
/** A solitaire game with every pile empty, to set up a position by hand. */
function emptyTable() {
  const g = new Solitaire(makeRng('table').next);
  g.stock = []; g.waste = []; g.foundations = [[], [], [], []]; g.tableau = [[], [], [], [], [], [], []]; g.history = []; g.moves = 0;
  return g;
}

tests.push(
  ['solitaire deals seven columns with the last card of each face up, and 24 cards in the stock', () => {
    const g = new Solitaire(makeRng('deal').next);
    assert(g.stock.length === 24 && g.waste.length === 0, `stock ${g.stock.length}, waste ${g.waste.length}`);
    g.tableau.forEach((pile, i) => {
      assert(pile.length === i + 1, `column ${i} has ${pile.length} cards`);
      assert(pile.every((c, n) => c.up === (n === pile.length - 1)), `column ${i} has the wrong cards face up`);
    });
    const all = [...g.stock, ...g.tableau.flat()].map(c => `${c.suit}${c.rank}`);
    assert(new Set(all).size === 52, 'the deck is not 52 different cards');
    const again = new Solitaire(makeRng('deal').next);
    assert(JSON.stringify(again.tableau) === JSON.stringify(g.tableau), 'the same seed dealt a different game');
  }],
  ['solitaire draws one card at a time and goes round the stock without limit, in the same order', () => {
    const g = new Solitaire(makeRng('draw').next);
    const first = [];
    for (let i = 0; i < 24; i++) { assert(g.draw() === 'drew', 'expected to draw'); assert(g.waste.length === i + 1, 'more than one card was drawn'); first.push(g.waste[i]); }
    assert(g.stock.length === 0, 'the stock should be empty');
    for (let round = 0; round < 5; round++) {
      assert(g.draw() === 'turned' && g.stock.length === 24 && g.waste.length === 0, 'the waste was not turned back over');
      assert(g.stock.every(c => !c.up), 'turned cards should be face down');
      for (let i = 0; i < 24; i++) { g.draw(); assert(g.waste[i].rank === first[i].rank && g.waste[i].suit === first[i].suit, 'the order changed on a later pass'); }
    }
    assert(g.passes === 5, `expected 5 passes, counted ${g.passes}`);
  }],
  ['solitaire allows only legal moves, moves runs together, and turns over the card beneath', () => {
    const g = emptyTable();
    g.tableau[0] = [card(9, 'club', false), card(8, 'heart'), card(7, 'spade')];
    g.tableau[1] = [card(9, 'spade')];
    g.tableau[2] = [card(9, 'diamond')];
    g.waste = [card(13, 'heart'), card(1, 'club')];
    const col = i => ({ pile: 'tableau', index: i });
    assert(!g.canMove(col(0), 1, col(2)), 'a red eight went on a red nine');
    assert(!g.canMove(col(0), 0, col(1)), 'a face-down card moved');
    assert(!g.canMove({ pile: 'waste' }, 0, col(3)), 'a buried waste card moved');
    assert(!g.canMove(col(1), 0, col(3)), 'a nine went on an empty column');
    assert(g.move(col(0), 1, col(1)), 'the red eight and black seven should go on the black nine');
    assert(g.tableau[1].length === 3 && g.tableau[0].length === 1 && g.tableau[0][0].up, 'the run did not move together, or the card beneath stayed face down');
    assert(!g.canMove({ pile: 'waste' }, 1, { pile: 'foundation', index: 0 }) === false, 'an ace should start a foundation');
    assert(g.autoMove({ pile: 'waste' }, 1)?.pile === 'foundation', 'the ace did not go to a foundation');
    assert(!g.canMove(col(1), 2, { pile: 'foundation', index: 0 }), 'a seven went on an ace');
    assert(g.autoMove({ pile: 'waste' }, 0)?.pile === 'tableau' && g.tableau[3][0].rank === 13, 'the king did not go to an empty column');
    assert(g.bestTarget(col(3), 0) === null, 'a king alone in a column should not hop to another empty one');
    assert(g.undo() && g.waste.length === 1 && g.tableau[3].length === 0, 'undo did not take the king back');
  }],
  ['solitaire is won when all four suits are built from ace to king', () => {
    const g = emptyTable();
    const suits = ['heart', 'diamond', 'spade', 'club'];
    suits.forEach((suit, i) => { for (let rank = 1; rank <= 12; rank++) g.foundations[i].push(card(rank, suit)); });
    suits.forEach((suit, i) => { g.tableau[i] = [card(13, suit)]; });
    assert(!g.won && g.canFinish, 'four kings from the end should be finishable but not yet won');
    let steps = 0;
    while (g.finishStep()) steps++;
    assert(steps === 4 && g.won && !g.canFinish, `expected 4 finishing moves and a win, got ${steps}`);
  }],
  ['winning a mini-game gives a reward that shrinks with each win, raises maximum health for good, and the object can be used again', () => {
    const deck = fakeObject({ use: 'interact', behaviour: 'minigame', game: 'solitaire', built: true, reward: { maxHp: 10 } }, true);
    const level = mapLevel(['............', '............', 'S...........', '############']);
    level.doc.entities = [{ type: 'object', id: 'deck', col: 2, row: 2 }];
    const world = new World(level, fighter(), QUIET, { 'object/deck': deck });
    walkTo(world, 2);
    let opened = null;
    runWorld(world, i => ({ interact: i % 5 === 0 }), 140, w => { opened ??= w.events.find(e => e.type === 'minigame'); w.events.length = 0; });
    assert(opened?.built && opened.game === 'solitaire', 'the solitaire object did not open its game');
    // While the object's interaction plays, the hero stays put.
    const stay = new World(level, fighter(), QUIET, { 'object/deck': deck });
    walkTo(stay, 2);
    runWorld(stay, { interact: true, right: true }, 1);
    const seated = stay.hero.body.x;
    runWorld(stay, { right: true }, 20);
    assert(stay.objects[0].state === 'using' && stay.hero.body.x === seated, 'the hero walked off while sitting down to the game');
    const object = world.objects[0], hero = world.hero;
    hero.hp = 50;
    world.openMinigame(object);
    const x = hero.body.x;
    runWorld(world, { right: true }, 30);
    assert(hero.body.x === x, 'the world did not wait while the mini-game was open');
    world.winMinigame(); world.winMinigame();
    assert(hero.maxHp === 115 && hero.hp === 65, `expected 115 maximum and 65 HP (10, then 5), got ${hero.maxHp} and ${hero.hp}`);
    assert(hero.bonus.maxHp === 15 && hero.wins.solitaire === 2, 'the gain or the number of wins was not recorded to be kept');
    for (let i = 0; i < 6; i++) world.winMinigame();
    assert(world.minigameReward(object).maxHp === 1, 'the reward should settle at its floor, not vanish');
    assert(world.minigameReward(object, 0).maxHp === 10 && world.minigameReward(object, 1).maxHp === 5, 'the reward for a given number of wins is wrong');
    // A hero knocked away while sitting down does not get the game, and the object is ready again.
    const hit = new World(level, fighter(), QUIET, { 'object/deck': deck });
    walkTo(hit, 2);
    runWorld(hit, { interact: true }, 1);
    hit.hero.body.x += 400;
    let offered = false;
    runWorld(hit, {}, 120, w => { offered ||= w.events.some(e => e.type === 'minigame'); w.events.length = 0; });
    assert(!offered && hit.objects[0].state === 'idle', 'the game was offered to a hero who was no longer there, or the object was left unusable');
    const steady = { ...QUIET, rules: { ...QUIET.rules, minigameRewardDecay: 1 } };
    const same = new World(mapLevel(['....', '....', 'S...', '####']), fighter(), steady, { 'object/deck': deck });
    same.hero.wins.solitaire = 5;
    assert(same.minigameReward({ g: deck.gameplay }).maxHp === 10, 'a decay of 1 should give the same reward every time');
    world.closeMinigame();
    assert(world.minigame === null && object.state === 'idle', 'the object cannot be used again');
  }]);

tests.push(
  ['health comes back over time, but only after a pause since the last injury', () => {
    const world = arena([], { hero: fighter({ stats: { hp: 100, mp: 100, mpRegen: 0, hpRegen: 2, hpRegenDelay: 3 } }), config: QUIET });
    world.hurtHero(40, { x: 0 });
    const hurt = world.hero.hp;
    assert(hurt === 60, `expected 60 HP after the hit, got ${hurt}`);
    runWorld(world, {}, 170);                                 // just under 3 seconds
    assert(world.hero.hp === 60, `healed during the pause: ${world.hero.hp}`);
    runWorld(world, {}, 130);                                 // 5 seconds in all: 2 seconds of healing
    assert(near(world.hero.hp, 64, 0.3), `expected about 64 HP, got ${world.hero.hp}`);
    runWorld(world, {}, 60 * 30);
    assert(world.hero.hp === 100, 'healing went past, or stopped short of, full health');
    const plain = arena([], { config: QUIET });
    plain.hurtHero(40, { x: 0 });
    runWorld(plain, {}, 600);
    assert(plain.hero.hp === 60, 'a hero with no hpRegen healed');
  }]);

tests.push(
  ['a MIDI file becomes notes timed in seconds, following tempo changes', () => {
    // One track, 96 ticks to the beat: 120 beats a minute, then 60 from the second beat on.
    const track = [
      0x00, 0xff, 0x03, 0x04, 0x74, 0x65, 0x73, 0x74,          // name "test"
      0x00, 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20,                // tempo: 500000 us a beat
      0x00, 0x90, 60, 100,                                     // middle C on at beat 0
      0x60, 0x80, 60, 0,                                       // off one beat later
      0x00, 0xff, 0x51, 0x03, 0x0f, 0x42, 0x40,                // tempo: 1000000 us a beat
      0x00, 0x90, 64, 127,                                     // E on at beat 1
      0x60, 64, 0,                                             // running status, loudness 0 = off, one beat later
      0x00, 0xff, 0x2f, 0x00];
    const bytes = new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96,
      0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, track.length, ...track]);
    const song = parseMidi(bytes);
    assert(song.notes.length === 2, `expected 2 notes, got ${song.notes.length}`);
    const [c, e] = song.notes;
    assert(c.n === 60 && near(c.t, 0, 0.001) && near(c.d, 0.5, 0.001), `first note wrong: ${JSON.stringify(c)}`);
    assert(e.n === 64 && near(e.t, 0.5, 0.001) && near(e.d, 1, 0.001) && e.v === 1, `second note wrong: ${JSON.stringify(e)}`);
    assert(near(song.duration, 1.5, 0.001) && song.names[0] === 'test', 'length or name wrong');
  }]);

const speaker = (lines, extra = {}) => ({ g: { lines }, hp: 100, maxHp: 100, dead: false, ...extra });

tests.push(
  ['an enemy that spots the hero raises an alert once', () => {
    const world = arena([4], { config: QUIET });
    let alerts = 0;
    runWorld(world, {}, 200, w => { alerts += w.events.filter(e => e.type === 'alert').length; w.events.length = 0; });
    assert(alerts === 1, `expected one alert, got ${alerts}`);
  }],
  ['the hero speaks at the start of a level, after a short pause', () => {
    const lines = new LineDirector(() => 0);
    const world = { hero: speaker({ start: ['Here we go.'] }) };
    assert(lines.update([{ type: 'levelStart' }], world, 0.1).length === 0, 'the line came at once');
    const said = lines.update([], world, 1);
    assert(said.length === 1 && said[0].text === 'Here we go.' && said[0].actor === world.hero, 'the opening line was not spoken');
  }],
  ['enemies do not all talk at once', () => {
    const lines = new LineDirector(() => 0);
    const world = { hero: speaker({}) };
    const a = speaker({ alert: ['Halt.'] }), b = speaker({ alert: ['Halt.'] });
    const first = lines.update([{ type: 'alert', actor: a }, { type: 'alert', actor: b }], world, 0.1);
    assert(first.length === 1, `expected one enemy to speak, ${first.length} did`);
    assert(lines.update([{ type: 'alert', actor: b }], world, 4).length === 1, 'an enemy stayed silent after the pause');
  }],
  ['a low-health line is said once per life', () => {
    const lines = new LineDirector(() => 0);
    const hero = speaker({ lowHp: ['Ouch.'] }, { hp: 20 });
    const world = { hero };
    assert(lines.update([{ type: 'damage', team: 'hero' }], world, 0.1).length === 1, 'no line at low health');
    assert(lines.update([{ type: 'damage', team: 'hero' }], world, 0.1).length === 0, 'the line was repeated');
    lines.update([{ type: 'respawn' }], world, 0.1);
    assert(lines.update([{ type: 'damage', team: 'hero' }], world, 0.1).length === 1, 'no line after coming back');
  }],
  ['a boss announces the fight and each phase, and the hero answers', () => {
    const lines = new LineDirector(() => 0);
    const boss = speaker({ fight: ['Kneel.'], phase2: ['Insolence.'], phase3: ['Enough!'], death: ['My crown…'] }, { boss: true });
    const world = { hero: speaker({ bossFight: ['No.'] }) };
    lines.update([{ type: 'bossFight', actor: boss }], world, 0.1);
    const opening = lines.update([], world, 0.5).map(l => l.text);
    assert(opening.join() === 'Kneel.', `expected the boss to speak first, got "${opening}"`);
    assert(lines.update([], world, 2.5).map(l => l.text).join() === 'No.', 'the hero did not answer');
    assert(lines.update([{ type: 'bossPhase', actor: boss, phase: 2 }], world, 0.1)[0].text === 'Insolence.', 'no phase 2 line');
    assert(lines.update([{ type: 'bossPhase', actor: boss, phase: 3 }], world, 0.1)[0].text === 'Enough!', 'no phase 3 line');
    assert(lines.update([{ type: 'kill', actor: boss }], world, 0.1)[0].text === 'My crown…', 'no last words');
  }],
  ['a character with no lines stays silent', () => {
    const lines = new LineDirector(() => 0);
    const world = { hero: speaker(undefined) };
    assert(lines.update([{ type: 'levelStart' }, { type: 'heroDied' }], world, 2).length === 0, 'a line appeared from nowhere');
  }],
);

// ------------------------------------------------------------------- boosts

tests.push(
  ['boosts change attack speed, movement, mana and toughness for a while', () => {
    const world = arena([], { config: QUIET });
    const hero = world.hero;
    hero.addBoost({ stat: 'attackSpeed', factor: 2, duration: 5 });
    let fired = -1;
    runWorld(world, i => ({ attack2: i === 0 }), 40, (w, i) => { if (fired < 0 && w.projectiles.length) fired = i; });
    assert(fired >= 5 && fired <= 7, `a doubled attack speed fired after ${fired} ticks, expected about 6`);

    const plain = arena([], { config: QUIET }), quick = arena([], { config: QUIET });
    quick.hero.addBoost({ stat: 'moveSpeed', factor: 1.5, duration: 5 });
    runWorld(plain, { dir: 1 }, 90); runWorld(quick, { dir: 1 }, 90);
    const ratio = (quick.hero.body.x - 48) / (plain.hero.body.x - 48);
    assert(ratio > 1.4 && ratio < 1.6, `expected to cover about 1.5 times the ground, got ${ratio.toFixed(2)}`);

    const tough = arena([], { config: QUIET });
    tough.hero.addBoost({ stat: 'toughness', factor: 2, duration: 5 });
    tough.hurtHero(20, { x: 0 });
    assert(tough.hero.hp === 90, `expected a halved hit to leave 90 HP, got ${tough.hero.hp}`);

    const focus = arena([], { config: QUIET });
    focus.hero.mp = 0; focus.hero.addBoost({ stat: 'mpRegen', factor: 5, duration: 5 });
    runWorld(focus, {}, 60);
    assert(near(focus.hero.mp, 20, 1), `expected about 20 MP after a second, got ${focus.hero.mp.toFixed(1)}`);
  }],
  ['a boost wears off, restarts when taken again, and is lost on dying', () => {
    const world = arena([], { config: QUIET });
    const hero = world.hero;
    hero.addBoost({ stat: 'damage', factor: 2, duration: 2 });
    runWorld(world, {}, 60);
    hero.addBoost({ stat: 'damage', factor: 2, duration: 2 });
    assert(hero.boosts.length === 1 && hero.boosts[0].time > 1.9, 'taking the boost again did not restart it');
    runWorld(world, {}, 130);
    assert(hero.boost('damage') === 1 && hero.boosts.length === 0, 'the boost did not wear off');
    hero.addBoost({ stat: 'damage', factor: 2, duration: 60 });
    world.hurtHero(999, { x: 0 });
    runWorld(world, {}, 150);
    assert(!hero.dead && hero.boosts.length === 0, 'the boost survived dying');
  }],
  ['a scroll can give one boost chosen from a list', () => {
    const scroll = fakeObject({ use: 'touch', behaviour: 'pickup', gives: { boostOneOf: [
      { stat: 'attackSpeed', factor: 1.6, duration: 15 }, { stat: 'moveSpeed', factor: 1.35, duration: 15 }] } });
    const seen = new Set();
    for (let i = 0; i < 12; i++) {
      const level = mapLevel(['............', '............', 'S...........', '############']);
      level.id = `scroll-${i}`;
      level.doc.entities = [{ type: 'object', id: 'scroll', col: 1, row: 2 }];
      const world = new World(level, fighter(), QUIET, { 'object/scroll': scroll });
      runWorld(world, { dir: 1 }, 60);
      assert(world.hero.boosts.length === 1, `expected one boost, got ${world.hero.boosts.length}`);
      seen.add(world.hero.boosts[0].stat);
    }
    assert(seen.size === 2, `expected both boosts to turn up over 12 tries, saw ${[...seen].join(', ')}`);
  }],
);

// -------------------------------------------------------------------- shops

const GOODS = {
  power: { kind: 'upgrade', stat: 'damage', perLevel: 0.5, maxLevel: 2, price: 10, priceGrowth: 2 },
  vitality: { kind: 'upgrade', stat: 'maxHp', perLevel: 20, maxLevel: 3, price: 10, priceGrowth: 1.5 },
  haste: { kind: 'upgrade', stat: 'attackSpeed', perLevel: 1, maxLevel: 1, price: 5 },
  draught: { kind: 'item', gives: { hpFraction: 1 }, price: 4 },
};
function fakeNpc(role = 'merchant', stock = ['power', 'vitality', 'haste', 'draught']) {
  const animations = Object.fromEntries(['idle', 'walk', 'wave', 'talk', 'sell'].map(s => [s, clip(s, ['idle', 'walk', 'talk'].includes(s))]));
  return { id: 'trader', kind: 'npc', animations, gameplay: { role, stock, box: { x: -24, y: -52, w: 48, h: 52 }, lines: { greet: ['Hello.'], talk: ['Nice day.'] } } };
}
/** A flat room with a merchant at column 3 and the hero carrying some gold. */
function market(gold, npc = fakeNpc()) {
  const level = mapLevel(['............', '............', 'S...........', '############']);
  level.doc.entities = [{ type: 'npc', id: 'trader', col: 3, row: 2 }, { type: 'enemy', id: 'dummy', col: 8, row: 2 }];
  const world = new World(level, fighter(), QUIET, { 'npc/trader': npc, 'enemy/dummy': dummy(), ...OBJECTS }, GOODS);
  world.hero.gold = gold;
  runWorld(world, {}, 5);
  return world;
}

tests.push(
  ['coins and gems give gold as well as score', () => {
    const rich = { 'object/coin': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { score: 1, gold: 1 } }),
      'object/gem': fakeObject({ use: 'touch', behaviour: 'pickup', gives: { score: 10, gold: 10 } }) };
    const level = mapLevel(['............', '............', 'S...........', '############']);
    level.doc.entities = [{ type: 'object', id: 'coin', col: 2, row: 2 }, { type: 'object', id: 'gem', col: 3, row: 2 }];
    const world = new World(level, fighter(), QUIET, rich);
    walkTo(world, 4);
    assert(world.hero.gold === 11 && world.hero.score === 11, `expected 11 gold and 11 points, got ${world.hero.gold} and ${world.hero.score}`);
  }],
  ['a merchant greets a hero who comes near and offers a shop', () => {
    const world = market(0);
    let greeted = 0, shop = 0;
    const watch = w => { greeted += w.events.filter(e => e.type === 'npcGreet').length; shop += w.events.filter(e => e.type === 'shop').length; w.events.length = 0; };
    for (let i = 0; i < 200 && world.hero.body.x < 3.4 * TILE; i++) runWorld(world, { dir: 1 }, 1, watch);
    assert(greeted === 1, `expected one greeting, got ${greeted}`);
    assert(world.prompt?.isNpc, 'no prompt was offered at the merchant');
    runWorld(world, i => ({ interact: i === 0 }), 3, watch);
    assert(shop === 1, 'the interact key did not open the shop');
  }],
  ['an upgrade costs gold, grows dearer, stops at its limit and strengthens the hero', () => {
    const world = market(100), npc = world.npcs[0], hero = world.hero;
    assert(world.priceOf('power').price === 10, 'wrong first price');
    assert(world.buy(npc, 'power') === 'bought' && hero.gold === 90 && hero.upgrades.power === 1, 'the first purchase failed');
    assert(world.priceOf('power').price === 20, `expected the second level to cost 20, got ${world.priceOf('power').price}`);
    assert(world.buy(npc, 'power') === 'bought' && hero.gold === 70, 'the second purchase failed');
    assert(world.buy(npc, 'power') === 'maxed' && hero.gold === 70, 'bought past the limit');
    assert(hero.boost('damage') === 2, `expected doubled damage, got ${hero.boost('damage')}`);
    faceUp(world, world.enemies[0]);
    runWorld(world, i => ({ attack1: i === 0 }), 50);
    assert(world.enemies[0].hp === 10, `expected a 20-damage swing, enemy at ${world.enemies[0].hp}`);
  }],
  ['maximum health upgrades raise the maximum and arrive filled', () => {
    const world = market(100), hero = world.hero;
    hero.hp = 50;
    world.buy(world.npcs[0], 'vitality');
    assert(hero.maxHp === 120 && hero.hp === 70, `expected 70 of 120 HP, got ${hero.hp} of ${hero.maxHp}`);
    world.hurtHero(999, { x: 0 });
    runWorld(world, {}, 150);
    assert(hero.hp === 120 && hero.upgrades.vitality === 1, 'the upgrade was lost on dying');
  }],
  ['a hero without enough gold cannot buy, and items can be bought again', () => {
    const world = market(9), npc = world.npcs[0], hero = world.hero;
    assert(world.buy(npc, 'power') === 'poor' && hero.gold === 9 && !hero.upgrades.power, 'bought without enough gold');
    hero.hp = 10;
    assert(world.buy(npc, 'draught') === 'bought' && hero.hp === 100 && hero.gold === 5, 'the draught did not heal');
    hero.hp = 10;
    assert(world.buy(npc, 'draught') === 'bought' && hero.hp === 100 && hero.gold === 1, 'the draught could not be bought twice');
    assert(world.buy(npc, 'nonsense') === 'unavailable', 'bought something the merchant does not sell');
  }],
  ['the world waits while a shop is open', () => {
    const world = market(0);
    const enemy = world.enemies[0];
    world.hurtEnemy(enemy, 5, world.hero);
    world.openShop(world.npcs[0]);
    const x = world.hero.body.x, ex = enemy.body.x, tick = world.tick;
    runWorld(world, { dir: 1 }, 60);
    assert(world.hero.body.x === x && enemy.body.x === ex && world.tick === tick, 'the world kept moving during shopping');
    world.closeShop();
    runWorld(world, { dir: 1 }, 30);
    assert(world.hero.body.x > x, 'the world did not resume');
  }],
  ['someone who does not trade just talks', () => {
    const world = market(0, fakeNpc('talker', []));
    let talked = 0, shop = 0;
    const watch = w => { talked += w.events.filter(e => e.type === 'npcTalk').length; shop += w.events.filter(e => e.type === 'shop').length; w.events.length = 0; };
    for (let i = 0; i < 200 && world.hero.body.x < 3.4 * TILE; i++) runWorld(world, { dir: 1 }, 1, watch);
    runWorld(world, i => ({ interact: i === 0 }), 3, watch);
    assert(talked === 1 && shop === 0, 'a talker opened a shop or stayed silent');
  }],
  ['upgrades carried into a level take effect at once', () => {
    const level = mapLevel(['............', '............', 'S...........', '############']);
    const world = new World(level, fighter(), QUIET, {}, GOODS);
    world.hero.upgrades = { vitality: 2, haste: 1 };
    world.hero.applyUpgrades(GOODS);
    assert(world.hero.maxHp === 140 && world.hero.hp === 140, 'carried health upgrades were not applied');
    runWorld(world, {}, 5);                 // let the hero settle on the floor first
    let fired = -1;
    runWorld(world, i => ({ attack2: i === 0 }), 40, (w, i) => { if (fired < 0 && w.projectiles.length) fired = i; });
    assert(fired >= 5 && fired <= 7, `a carried haste upgrade fired after ${fired} ticks, expected about 6`);
  }],
);

// --------------------------------------------------------- mini-game objects

tests.push(
  ['a mini-game object opens its game once and stays in its held pose', () => {
    const table = fakeObject({ use: 'interact', behaviour: 'minigame', game: 'dice' }, true);
    const level = mapLevel(['............', '............', 'S...........', '############']);
    level.doc.entities = [{ type: 'object', id: 'table', col: 2, row: 2 }];
    const world = new World(level, fighter(), QUIET, { 'object/table': table });
    walkTo(world, 2);
    let opened = [];
    const watch = w => { opened.push(...w.events.filter(e => e.type === 'minigame')); w.events.length = 0; };
    runWorld(world, i => ({ interact: i === 0 }), 20, watch);
    assert(opened.length === 0, 'the mini-game opened before the interaction finished');
    runWorld(world, i => ({ interact: i % 5 === 0 }), 120, watch);
    assert(opened.length === 1 && opened[0].game === 'dice', `expected one "dice" mini-game to open, got ${opened.length}`);
    const object = world.objects[0];
    assert(object && object.state === 'used' && object.pose.slot === 'interact' && object.pose.frame === 5, 'the object did not hold its last frame');
  }],
);

// ------------------------------------------------------------------ physics

import { PhysicsBridge, terrainBodies, PX_PER_M } from '../sim/physicsBridge.js';

/** A room with real physics: things are [id, col, row, extra]; a level only has physics if it asks for it. */
function physicsRoom(map, things, physics = {}) {
  const level = mapLevel(map);
  level.doc.physics = physics;
  level.doc.entities = things.map(([id, col, row, extra]) => ({ type: 'object', id, col, row, physical: true, ...extra }));
  return new World(level, fighter(), QUIET, { ...OBJECTS, 'enemy/dummy': dummy() });
}
const FLAT_ROOM = ['S...........', '............', '............', '############'];
const crateOf = (world, i = 0) => world.objects.filter(o => o.thing)[i];

tests.push(
  ['a level that does not ask for physics has none, and its crates stand still as before', () => {
    const world = room([['object', 'crate', 5]]);
    assert(world.physics === null, 'a plain level was given physics');
    assert(world.objects[0].solid && !world.objects[0].thing, 'the crate is not the plain solid kind');
  }],
  ['the tiles become fixed bodies: a row of blocks is one body, a slope a wedge, and the sides are walled', () => {
    const level = mapLevel(['....', '.>#.', '####']);
    const bodies = terrainBodies(level);
    const boxes = bodies.filter(b => b.shapes[0].type === 'box'), wedges = bodies.filter(b => b.shapes[0].type === 'polygon');
    assert(wedges.length === 1 && wedges[0].shapes[0].points.length === 3, 'the slope is not one three-cornered body');
    // The floor of four blocks is a single body four tiles long.
    const floor = boxes.find(b => near(b.shapes[0].hw, 2 * TILE / PX_PER_M, 0.001));
    assert(floor && near(floor.pose.y, -2.5 * TILE / PX_PER_M, 0.001), 'the floor is not one long body where it should be');
    assert(boxes.length === 4, `expected the floor, one block and two side walls, got ${boxes.length} boxes`);
    assert(bodies.every(b => b.kind === 'fixed'), 'a tile was not fixed');
  }],
  ['a crate left in mid-air falls and comes to rest on the floor', () => {
    const world = physicsRoom(FLAT_ROOM, [['crate', 6, 0]]);
    const crate = crateOf(world), startY = crate.y;
    runWorld(world, {}, 20);
    assert(crate.y > startY + 20, `the crate did not fall (y ${startY} → ${crate.y})`);
    runWorld(world, {}, 160);
    assert(near(crate.y, 3 * TILE, 1.5), `expected the crate to rest on the floor at y=288, got ${crate.y.toFixed(1)}`);
    assert(Math.abs(crate.angle) < 0.05, `the crate did not come to rest upright (${crate.angle})`);
  }],
  ['a crate rests on stairs and on a one-way platform, not inside them', () => {
    const world = physicsRoom(['S.....', '......', '..=...', '....//', '######'], [['crate', 2, 0]]);
    runWorld(world, {}, 200);
    assert(near(crateOf(world).y, 2 * TILE, 1.5), `expected the crate on the platform at y=192, got ${crateOf(world).y.toFixed(1)}`);
  }],
  ['walking into a crate shoves it along, more slowly than walking', () => {
    const world = physicsRoom(FLAT_ROOM, [['crate', 3, 2]]);
    runWorld(world, {}, 30);
    const crate = crateOf(world), hero = world.hero, startX = crate.x;
    runWorld(world, { dir: 1 }, 240);
    assert(crate.x > startX + 150, `the crate was not pushed far (moved ${(crate.x - startX).toFixed(0)})`);
    assert(crate.x - 14 >= hero.body.x + 10 - 6, `the hero is inside the crate (hero ${hero.body.x.toFixed(0)}, crate ${crate.x.toFixed(0)})`);
    // Four seconds of walking would cover 640; shoving covers much less.
    assert(hero.body.x < 0.5 * TILE + 640 * 0.85, `shoving did not slow the hero (x ${hero.body.x.toFixed(0)})`);
    assert(hero.pushing, 'the hero does not know it is pushing');
    // Let go: the crate stops, and so does the hero's pushing.
    runWorld(world, {}, 60);
    const rest = crate.x;
    runWorld(world, {}, 30);
    assert(near(crate.x, rest, 1) && !hero.pushing, 'the crate kept moving after the hero let go');
  }],
  ['a crate pushed off a ledge falls to the floor below', () => {
    const world = physicsRoom(['S.......', '........', '####....', '####....', '########'], [['crate', 2, 1]]);
    runWorld(world, {}, 30);
    const crate = crateOf(world);
    assert(near(crate.y, 2 * TILE, 1.5), 'the crate did not start on the ledge');
    runWorld(world, { dir: 1 }, 260);
    runWorld(world, {}, 120);
    assert(crate.x > 4 * TILE, `the crate did not go over the edge (x ${crate.x.toFixed(0)})`);
    assert(crate.y > 3.6 * TILE, `the crate did not fall to the lower floor (y ${crate.y.toFixed(0)})`);
  }],
  ['a stone block is slower to shove than a wooden crate', () => {
    const moved = material => {
      const world = physicsRoom(FLAT_ROOM, [['crate', 3, 2, { material }]]);
      runWorld(world, {}, 30);
      const start = crateOf(world).x;
      runWorld(world, { dir: 1 }, 200);
      return crateOf(world).x - start;
    };
    const wood = moved('wood'), stone = moved('stone');
    assert(stone > 5, `the stone block could not be moved at all (${stone.toFixed(1)})`);
    assert(stone < wood * 0.75, `stone (${stone.toFixed(0)}) was not much slower than wood (${wood.toFixed(0)})`);
  }],
  ['a crate against a wall stops the hero: neither goes through', () => {
    const world = physicsRoom(['S.....#', '......#', '......#', '#######'], [['crate', 5, 2]]);
    runWorld(world, { dir: 1 }, 600);
    const crate = crateOf(world), hero = world.hero;
    assert(crate.x + 14 <= 6 * TILE + 2, `the crate went into the wall (right edge ${(crate.x + 14).toFixed(1)})`);
    assert(hero.body.x + 10 <= crate.x - 14 + 6, `the hero went through the crate (hero ${hero.body.x.toFixed(1)}, crate ${crate.x.toFixed(1)})`);
    assert(Math.abs(crate.angle) < 0.2 && near(crate.y, 3 * TILE, 3), 'the crate was squeezed out of place');
  }],
  ['the hero can land on a crate and stand on it, and jump off again', () => {
    const world = physicsRoom(FLAT_ROOM, [['crate', 2, 2]]);
    runWorld(world, {}, 30);
    const crate = crateOf(world), hero = world.hero, top = crate.rect().t;
    hero.placeAt(crate.x, top - 60);
    runWorld(world, {}, 60);
    assert(hero.body.grounded && near(hero.body.y, top, 2), `expected to stand on the crate at y=${top.toFixed(0)}, got ${hero.body.y.toFixed(1)} (grounded ${hero.body.grounded})`);
    assert(world.physics.standingOn === crate.thing, 'the physics does not know the hero is on the crate');
    runWorld(world, {}, 60);
    assert(hero.body.grounded && near(hero.body.y, crate.rect().t, 2), 'the hero did not stay on the crate');
    assert(near(crate.y, 3 * TILE, 1.5) && Math.abs(crate.angle) < 0.05, 'the crate did not stay put under the hero');
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 12);
    assert(!hero.body.grounded && hero.body.y < top - 20, 'the hero could not jump from the crate');
    assert(world.physics.standingOn === null, 'the physics still thinks the hero is on the crate');
  }],
  ['a wooden crate floats in a pool and a stone block sinks to the bottom', () => {
    const pool = { pools: [{ col: 2, row: 3, cols: 6, rows: 2 }] };
    const map = ['S.........', '..........', '..........', '##......##', '##......##', '##########'];
    const world = physicsRoom(map, [['crate', 3, 1], ['crate', 6, 1, { material: 'stone' }]], pool);
    let splashes = 0;
    runWorld(world, {}, 600, w => { splashes += w.events.filter(e => e.type === 'splash').length; w.events.length = 0; });
    const wood = crateOf(world, 0), stone = crateOf(world, 1), surface = 3 * TILE, bed = 5 * TILE;
    assert(wood.rect().t < surface && wood.y > surface, `the wooden crate is not floating at the surface (top ${wood.rect().t.toFixed(0)}, foot ${wood.y.toFixed(0)}, surface ${surface})`);
    // Wood is six tenths as dense as water: about that much of it is under.
    const under = (wood.y - surface) / 30;
    assert(under > 0.45 && under < 0.75, `expected about 0.6 of the crate under water, got ${under.toFixed(2)}`);
    assert(near(stone.y, bed, 2), `the stone block is not on the bottom (y ${stone.y.toFixed(0)})`);
    assert(splashes === 2, `expected two splashes, got ${splashes}`);
  }],
  ['standing on a floating crate pushes it down, and stepping off lets it rise', () => {
    const pool = { pools: [{ col: 2, row: 3, cols: 6, rows: 2 }] };
    const map = ['..........', '....S.....', '..........', '##......##', '##......##', '##########'];
    const world = physicsRoom(map, [['crate', 4, 1]], pool);
    const crate = crateOf(world), hero = world.hero;
    hero.placeAt(9 * TILE, 3 * TILE);
    runWorld(world, {}, 400);
    // Measured at its middle, which is the same whichever way up it has turned.
    const mid = () => crate.thing.last.y, alone = mid();
    // Set the hero down on it.
    hero.placeAt(crate.x, crate.rect().t - 4);
    // It is in the water here, so it has to duck down onto the crate; once on, it stays on.
    runWorld(world, i => ({ down: i < 15 }), 30);
    assert(world.physics.standingOn === crate.thing, `the hero did not land on the crate (hero y ${hero.body.y.toFixed(0)}, crate top ${crate.rect().t.toFixed(0)})`);
    runWorld(world, {}, 240);
    assert(mid() > alone + 3, `the hero's weight did not push the crate down (${mid().toFixed(1)} against ${alone.toFixed(1)} alone)`);
    if (world.physics.standingOn === crate.thing) assert(near(hero.body.y, crate.rect().t, 3), 'the hero is not riding on the crate');
    // Off it again: it comes back up.
    hero.placeAt(9 * TILE, 3 * TILE);
    runWorld(world, {}, 600);
    assert(near(mid(), alone, 3), `the crate did not rise again (${mid().toFixed(1)} against ${alone.toFixed(1)})`);
  }],
  ['breaking a crate takes it out of the physics, drops its loot and leaves nothing to stand on', () => {
    const world = physicsRoom(FLAT_ROOM, [['crate', 3, 2]]);
    runWorld(world, {}, 30);
    const crate = crateOf(world);
    assert(world.level.dynamic.includes(crate.thing.top), 'the crate offered no top to stand on');
    // Walk up to it and strike, as with any crate.
    for (let i = 0; i < 300 && world.hero.body.x < crate.x - 36; i++) runWorld(world, { dir: 1 }, 1);
    runWorld(world, i => ({ attack1: i === 0 }), 150);
    assert(!world.objects.includes(crate), 'the crate was not broken');
    assert(world.physics.things.size === 0 && world.level.dynamic.length === 0, 'the broken crate is still in the physics or still a platform');
    assert(world.objects.some(o => o.typeId === 'coin'), 'no loot dropped');
  }],
  ['a saved game puts things back where they had been pushed to', () => {
    const world = physicsRoom(FLAT_ROOM, [['crate', 3, 2]]);
    runWorld(world, { dir: 1 }, 200);
    runWorld(world, {}, 60);
    const snap = JSON.parse(JSON.stringify(world.snapshot())), where = crateOf(world).x;
    const again = physicsRoom(FLAT_ROOM, [['crate', 3, 2]]);
    again.restore(snap);
    runWorld(again, {}, 30);
    assert(near(crateOf(again).x, where, 1.5), `expected the crate back at x=${where.toFixed(0)}, got ${crateOf(again).x.toFixed(0)}`);
    assert(near(crateOf(again).y, 3 * TILE, 1.5), 'the restored crate is not resting on the floor');
  }],
  ['a gate holds a crate back until it is opened', () => {
    const level = mapLevel(['S........', '.........', '.........', '#########']);
    level.doc.physics = {};
    level.doc.entities = [{ type: 'object', id: 'crate', col: 2, row: 2, physical: true }, { type: 'gate', id: 'g', col: 5, row: 1, height: 2 }];
    const world = new World(level, fighter(), QUIET, { ...OBJECTS });
    runWorld(world, { dir: 1 }, 500);
    const crate = crateOf(world), gate = world.gates[0];
    assert(crate.x + 14 <= gate.rect.l + 2, `the crate went through the shut gate (${(crate.x + 14).toFixed(0)} past ${gate.rect.l})`);
    world.openGate(gate);
    runWorld(world, { dir: 1 }, 400);
    assert(crate.x > gate.rect.r, `the crate did not go through the open gate (x ${crate.x.toFixed(0)})`);
  }],
  ['a level with physics plays out the same way every time', () => {
    const play = () => {
      const world = physicsRoom(['S.......', '........', '####....', '####....', '########'], [['crate', 2, 1], ['crate', 3, 1]]);
      runWorld(world, i => ({ dir: i < 200 ? 1 : 0, jumpPressed: i === 120 }), 400);
      return world.objects.filter(o => o.thing).map(o => `${o.x.toFixed(3)},${o.y.toFixed(3)},${o.angle.toFixed(4)}`).join(' ') + ` ${world.hero.body.x.toFixed(3)}`;
    };
    const a = play(), b = play();
    assert(a === b, `two runs differed:\n${a}\n${b}`);
  }],
);

// ------------------------------------------------------------ the hero in water

const DEEP = ['S.........', '..........', '..........', '##......##', '##......##', '##......##', '##########'];
const DEEP_POOL = { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] };
/** A hero dropped into the middle of a pool three tiles deep, and left for a while. */
function swimmer(ticks = 240, intents = {}) {
  const world = physicsRoom(DEEP, [], DEEP_POOL);
  world.hero.placeAt(5 * TILE, 2.5 * TILE);
  runWorld(world, intents, ticks);
  return world;
}

tests.push(
  ['a hero dropped into deep water floats with its head out, and does not sink to the bottom', () => {
    const world = physicsRoom(DEEP, [], DEEP_POOL), hero = world.hero, surface = 3 * TILE;
    hero.placeAt(5 * TILE, 1 * TILE);
    let splashes = 0, deepest = 0;
    runWorld(world, {}, 300, w => { splashes += w.events.filter(e => e.type === 'splash').length; w.events.length = 0; deepest = Math.max(deepest, hero.body.y); });
    assert(splashes === 1, `expected one splash, got ${splashes}`);
    assert(deepest > surface + 50, 'the hero did not go under at all on the way in');
    assert(deepest < 6 * TILE - 20, `the hero went nearly to the bottom (${deepest.toFixed(0)})`);
    const under = (hero.body.y - surface) / hero.body.h;
    assert(hero.swimming && !hero.body.grounded, 'the hero is not swimming');
    assert(under > 0.6 && under < 0.85, `expected the hero to float about 0.72 under, got ${under.toFixed(2)}`);
    assert(Math.abs(hero.body.vy) < 12, `the hero is still bobbing hard (vy ${hero.body.vy.toFixed(0)})`);
  }],
  ['swimming is slower than walking, and wading slower than walking on dry ground', () => {
    const speedIn = (map, pools, x, y) => {
      const world = physicsRoom(map, [], { pools });
      world.hero.placeAt(x, y);
      runWorld(world, {}, 200);
      const from = world.hero.body.x;
      runWorld(world, { dir: 1 }, 60);
      return world.hero.body.x - from;
    };
    const flat = ['S.........', '..........', '..........', '##########'];
    const dry = speedIn(flat, [], 3 * TILE, 3 * TILE);
    // Water a quarter of a tile deep comes halfway up a hero: wading.
    const wade = speedIn(flat, [{ col: 0, row: 2, cols: 10, rows: 1, inset: 72 }], 3 * TILE, 3 * TILE);
    const swim = speedIn(DEEP, DEEP_POOL.pools, 3 * TILE, 3.5 * TILE);
    assert(near(dry, 160, 12), `expected about 160 px in a second on dry ground, got ${dry.toFixed(0)}`);
    assert(wade < dry * 0.9 && wade > dry * 0.7, `wading (${wade.toFixed(0)}) should be about 0.8 of walking (${dry.toFixed(0)})`);
    assert(swim < dry * 0.7 && swim > dry * 0.45, `swimming (${swim.toFixed(0)}) should be about 0.6 of walking (${dry.toFixed(0)})`);
  }],
  ['holding down dives to the bottom; letting go floats back up', () => {
    const world = swimmer();
    const hero = world.hero, floating = hero.body.y;
    runWorld(world, { down: true }, 240);
    assert(hero.body.y > 6 * TILE - 4, `the hero did not reach the bottom (y ${hero.body.y.toFixed(0)})`);
    assert(!hero.crouching, 'the hero crouched under water');
    runWorld(world, {}, 400);
    assert(near(hero.body.y, floating, 6), `the hero did not float back up (y ${hero.body.y.toFixed(0)} against ${floating.toFixed(0)})`);
  }],
  ['under water, jump is a stroke upwards', () => {
    const world = swimmer(), hero = world.hero;
    runWorld(world, { down: true }, 240);
    const bottom = hero.body.y;
    runWorld(world, i => ({ jumpPressed: i === 0 }), 20);
    assert(hero.body.y < bottom - 20, `a stroke did not lift the hero (${bottom.toFixed(0)} → ${hero.body.y.toFixed(0)})`);
    assert(hero.body.y > 3 * TILE, 'one stroke from the bottom threw the hero out of the water');
  }],
  ['a jump from the surface leaps out onto the bank', () => {
    const world = swimmer(), hero = world.hero;
    // Swim to the right-hand bank, then jump and keep heading right.
    runWorld(world, { dir: 1 }, 400);
    assert(hero.body.x < 8 * TILE - 5 && hero.swimming, `the hero is not at the bank in the water (x ${hero.body.x.toFixed(0)})`);
    runWorld(world, i => ({ dir: 1, jumpPressed: i === 0, jumpHeld: true }), 120);
    assert(hero.body.grounded && near(hero.body.y, 3 * TILE, 1) && hero.body.x > 8 * TILE, `the hero did not get out onto the bank (x ${hero.body.x.toFixed(0)}, y ${hero.body.y.toFixed(0)})`);
    assert(!hero.swimming && hero.inWater === 0, 'the hero still thinks it is in the water');
  }],
  ['water that only comes up to the knees is walked through, and jumped in, as on dry ground', () => {
    const world = physicsRoom(['S.........', '..........', '..........', '##########'], [], { pools: [{ col: 0, row: 2, cols: 10, rows: 1, inset: 80 }] });
    const hero = world.hero;
    runWorld(world, {}, 30);
    assert(hero.body.grounded && !hero.swimming && hero.inWater > 0.2 && hero.inWater < 0.5, `expected to be standing knee-deep, got ${hero.inWater.toFixed(2)}`);
    const floor = hero.body.y;
    runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 20);
    assert(hero.body.y < floor - 100, `the hero could not jump properly in shallow water (rose ${(floor - hero.body.y).toFixed(0)})`);
  }],
  ['a level without physics has no water, and nothing about the hero changes', () => {
    const world = room([]);
    runWorld(world, { dir: 1 }, 60);
    assert(!world.hero.swimming && !world.hero.inWater, 'a hero in a plain level is in water');
  }],
);

tests.push(
  ['a floating crate against the bank does not trap a swimmer: a leap carries the hero over it', () => {
    const world = physicsRoom(DEEP, [['crate', 7, 2]], DEEP_POOL), hero = world.hero, crate = crateOf(world);
    hero.placeAt(3.5 * TILE, 3.5 * TILE);
    runWorld(world, {}, 300);
    runWorld(world, { dir: 1 }, 500);
    assert(hero.swimming && hero.body.x < crate.x && crate.x < 8 * TILE, `the crate is not between the hero and the bank (hero ${hero.body.x.toFixed(0)}, crate ${crate.x.toFixed(0)})`);
    const held = hero.body.x;
    runWorld(world, { dir: 1 }, 60);
    assert(hero.body.x < held + 4, 'the swimmer pushed a crate through the bank');
    // Two leaps at most.
    runWorld(world, i => ({ dir: 1, jumpPressed: i === 0 || i === 90, jumpHeld: true }), 200);
    assert(hero.body.x > 8 * TILE && hero.body.grounded && near(hero.body.y, 3 * TILE, 1), `the hero did not get out (x ${hero.body.x.toFixed(0)}, y ${hero.body.y.toFixed(0)})`);
  }],
);

// ------------------------------------------- enemies and shots meet physical things
import { Projectile, Eruption } from '../sim/projectile.js';

/** A flat room with physics, physical crates by [col, row, extra] and stand-in enemies by column. */
function yard(crates, enemyCols = [], ai = {}) {
  const level = mapLevel(['S...............', '................', '................', '................', '################']);
  level.doc.physics = {};
  level.doc.entities = [
    ...crates.map(([col, row, extra]) => ({ type: 'object', id: 'crate', col, row, physical: true, ...extra })),
    ...enemyCols.map(col => ({ type: 'enemy', id: 'dummy', col, row: 3 })),
  ];
  const world = new World(level, fighter(), QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy(ai) });
  world.hero.placeAt(1 * TILE, 4 * TILE);
  runWorld(world, {}, 40);
  return world;
}
const shot = (world, team, x, y, vx, extra = {}) => { const p = new Projectile({ team, x, y, vx, vy: 0, range: 2000, damage: 10, ...extra }); world.projectiles.push(p); return p; };

tests.push(
  ['an enemy shot stops at a crate, knocks it along, and does not reach the hero behind it', () => {
    const world = yard([[4, 3]]), crate = crateOf(world), hero = world.hero, from = crate.x, hp = hero.hp;
    const p = shot(world, 'enemy', 10 * TILE, 4 * TILE - 30, -500);
    let impacts = 0;
    runWorld(world, {}, 90, w => { impacts += w.events.filter(e => e.type === 'impact').length; w.events.length = 0; });
    assert(p.gone && p.x > crate.x, `the shot was not stopped at the crate (x ${p.x.toFixed(0)}, crate ${crate.x.toFixed(0)})`);
    assert(impacts === 1, `expected one impact, got ${impacts}`);
    assert(hero.hp === hp, 'the hero behind the crate was hurt');
    assert(crate.x < from - 2, `the crate was not knocked along (${from.toFixed(1)} → ${crate.x.toFixed(1)})`);
    assert(!crate.gone && crate.state !== 'vanishing', 'an enemy shot broke the crate');
  }],
  ['a shot that goes over a crate is not stopped by it', () => {
    const world = yard([[4, 3]]), hero = world.hero;
    hero.placeAt(2 * TILE, 4 * TILE);
    const top = crateOf(world).rect().t;
    const p = shot(world, 'enemy', 10 * TILE, top - 8, -500);
    runWorld(world, {}, 130);
    assert(top - 8 > 4 * TILE - hero.body.h + 6, 'the test is wrong: the shot goes over the hero too');
    assert(p.gone && p.x < crateOf(world).rect().l - 40, `the shot over the crate did not carry on past it (ended at x ${p.x.toFixed(0)})`);
  }],
  ['a hero shot breaks a physical crate and stops there', () => {
    const world = yard([[4, 3]], [8]), crate = crateOf(world), enemy = world.enemies[0];
    const p = shot(world, 'hero', 2 * TILE, 4 * TILE - 15, 500);
    runWorld(world, {}, 60);
    assert(p.gone && crate.state !== 'idle', `the crate was not broken (shot at x ${p.x.toFixed(0)}, crate ${crate.x.toFixed(0)}, ${crate.state})`);
    assert(enemy.hp === 30, 'the shot went through the crate to the enemy');
    assert(world.physics.things.size === 0, 'the broken crate is still in the physics');
  }],
  ['a patrolling enemy turns round at a crate, and does not walk through it or shove it', () => {
    const world = yard([[7, 3]], [10]), crate = crateOf(world), enemy = world.enemies[0], from = crate.x;
    world.hero.placeAt(1 * TILE, 1 * TILE);       // out of the way, in the air above the start
    let least = Infinity, turned = false, facing = enemy.facing;
    runWorld(world, {}, 900, () => { least = Math.min(least, enemy.body.x); if (enemy.facing !== facing) { turned = true; facing = enemy.facing; } world.hero.placeAt(1 * TILE, 1 * TILE); });
    assert(least > crate.rect().r - 2, `the enemy got into or past the crate (as far as x ${least.toFixed(0)}, crate's side ${crate.rect().r.toFixed(0)})`);
    assert(least < crate.rect().r + 30, `the enemy never reached the crate (${least.toFixed(0)})`);
    assert(turned, 'the enemy never turned round');
    assert(near(crate.x, from, 1), `the enemy shoved the crate (${from.toFixed(1)} → ${crate.x.toFixed(1)})`);
  }],
  ['an enemy cannot see a hero who is behind a crate', () => {
    // The stand-in crate is only 30 px high, so it has to be close to the enemy's eye to hide anything.
    const world = yard([[7, 3]], [8]), enemy = world.enemies[0], hero = world.hero;
    hero.placeAt(4 * TILE, 4 * TILE);
    const crate = crateOf(world);
    enemy.body.x = crate.rect().r + 20; enemy.body.h = 36;
    assert(crate.rect().t < 4 * TILE - enemy.body.h * 0.7 - 2, 'the test is wrong: the crate is too low to hide behind');
    assert(!enemy.canSee(world.level, hero, world.physics), 'the enemy saw through the crate');
    assert(enemy.canSee(world.level, hero, null), 'the test is wrong: the enemy cannot see the hero even without the crate');
    world.physics.remove(crate);
    assert(enemy.canSee(world.level, hero, world.physics), 'the enemy cannot see once the crate is gone');
  }],
  ['a crate dropped on an enemy hurts it, once; one set down gently does not', () => {
    const build = (row) => {
      const level = mapLevel(['S...............', '................', '................', '................', '################']);
      level.doc.physics = {};
      level.doc.entities = [{ type: 'object', id: 'crate', col: 8, row, physical: true }, { type: 'enemy', id: 'dummy', col: 8, row: 3 }];
      // An enemy that stands where it is put.
      const world = new World(level, fighter(), QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy({}, { stats: { hp: 30, speed: 0, touchDamage: 4, score: 10 } }) });
      let crushes = 0;
      runWorld(world, {}, 120, w => { crushes += w.events.filter(e => e.type === 'crush').length; w.events.length = 0; w.hero.placeAt(1 * TILE, 1 * TILE); });
      return { enemy: world.enemies[0], crushes };
    };
    const high = build(0);
    assert(high.crushes === 1, `expected one crush from a crate dropped three tiles, got ${high.crushes}`);
    assert(high.enemy.hp < 30 && high.enemy.hp > 0, `expected the enemy hurt but alive, hp ${high.enemy.hp}`);
    const low = build(3);
    assert(low.crushes === 0 && low.enemy.hp === 30, `a crate set down on an enemy hurt it (hp ${low.enemy.hp})`);
  }],
  ['a burst from the ground throws a crate into the air', () => {
    const world = yard([[6, 3]]), crate = crateOf(world), rest = crate.y;
    world.projectiles.push(new Eruption({ team: 'enemy', x: crate.x + 10, y: 4 * TILE, damage: 10, delay: 0.1 }));
    let highest = rest;
    runWorld(world, {}, 90, () => { highest = Math.min(highest, crate.y); });
    assert(highest < rest - 20, `the crate was not thrown up (rose ${(rest - highest).toFixed(0)} px)`);
  }],
);

// ------------------------------------- things hurt and move the hero; enemies cope with things
const STILL = { stats: { hp: 30, speed: 0, touchDamage: 0, score: 10 } };
/** A level with physics from a map, raw entities and a stand-in enemy. */
function scene(map, entities, { physics = {}, enemy = fakeEnemy(), objects = {} } = {}) {
  const level = mapLevel(map);
  level.doc.physics = physics;
  level.doc.entities = entities;
  return new World(level, fighter(), QUIET, { ...OBJECTS, ...objects, 'enemy/dummy': enemy });
}
const OPEN = ['S...............', '................', '................', '................', '################'];
const count = (world, type, ticks, intents = {}, each = () => {}) => { let n = 0; runWorld(world, intents, ticks, (w, i) => { n += w.events.filter(e => e.type === type).length; w.events.length = 0; each(w, i); }); return n; };

tests.push(
  ['a crate that falls on the hero hurts it, once', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 4, row: 0, physical: true }]), hero = world.hero;
    hero.placeAt(crateOf(world).x, 4 * TILE);
    const hp = hero.hp, crushes = count(world, 'crush', 150);
    assert(crushes === 1, `expected one crush, got ${crushes}`);
    assert(hero.hp < hp && hero.hp > hp - 30, `expected the hero hurt a little, ${hp} → ${hero.hp}`);
  }],
  ['a crate the hero is shoving, or standing on, does not hurt it', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 3, row: 3, physical: true }]), hero = world.hero;
    hero.placeAt(2 * TILE, 4 * TILE);
    const hp = hero.hp;
    const crushes = count(world, 'crush', 300, { dir: 1 });
    assert(crushes === 0 && hero.hp === hp, `shoving a crate hurt the hero (${crushes} crushes, hp ${hero.hp})`);
  }],
  ['a crate knocked into the hero\'s side moves the hero along', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 5, row: 3, physical: true }]), hero = world.hero, crate = crateOf(world);
    hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 40);
    hero.placeAt(crate.rect().l - hero.body.w / 2 - 15, 4 * TILE);
    runWorld(world, {}, 5);
    const from = hero.body.x;
    // Knocked towards the hero, at under the speed that would hurt.
    world.physics.knock(crate.thing, crate.thing.last.x, crate.thing.last.y, -1, 0, 14);
    const hp = hero.hp;
    runWorld(world, {}, 40);
    assert(hero.body.x < from - 3, `the hero was not moved (${from.toFixed(1)} → ${hero.body.x.toFixed(1)})`);
    assert(hero.hp === hp, 'a slow crate hurt the hero');
    assert(crate.rect().l >= hero.body.x + hero.body.w / 2 - 6, 'the crate went into the hero instead of moving it');
  }],
  ['crushing goes by weight: stone hurts more than wood, and nothing more than the most', () => {
    const fall = (material) => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 8, row: 0, physical: true, material }, { type: 'enemy', id: 'dummy', col: 8, row: 3 }],
        { enemy: fakeEnemy({}, { stats: { hp: 500, speed: 0, touchDamage: 0, score: 1 } }) });
      runWorld(world, {}, 120, w => w.hero.placeAt(1 * TILE, 1 * TILE));
      return 500 - world.enemies[0].hp;
    };
    const wood = fall('wood'), stone = fall('stone'), steel = fall('steel');
    assert(wood >= 3 && stone > wood * 1.6, `expected stone to hurt well over wood, got wood ${wood}, stone ${stone}`);
    assert(steel > stone && steel <= 80, `expected steel over stone and no more than 80, got ${steel}`);
  }],
  ['a crate moving away from an enemy does not hurt it', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 8, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 8, row: 3 }], { enemy: fakeEnemy({}, STILL) });
    const crate = crateOf(world), enemy = world.enemies[0];
    world.hero.placeAt(1 * TILE, 1 * TILE);
    runWorld(world, {}, 30, w => w.hero.placeAt(1 * TILE, 1 * TILE));
    enemy.body.x = crate.rect().l - 6;       // just behind the crate, overlapping its back edge
    world.physics.knock(crate.thing, crate.thing.last.x, crate.thing.last.y, 1, -0.3, 30);
    const crushes = count(world, 'crush', 40, {}, w => w.hero.placeAt(1 * TILE, 1 * TILE));
    assert(crushes === 0 && enemy.hp === 30, `a crate flying away hurt the enemy behind it (hp ${enemy.hp})`);
  }],
  ['a chasing enemy hops over a crate to reach the hero', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 7, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 9, row: 3 }]);
    const enemy = world.enemies[0], crate = crateOf(world), hero = world.hero;
    hero.placeAt(4 * TILE, 4 * TILE);
    let highest = 4 * TILE, least = Infinity;
    runWorld(world, {}, 400, () => { highest = Math.min(highest, enemy.body.y); least = Math.min(least, enemy.body.x); });
    assert(highest < 4 * TILE - 25, `the enemy never left the ground (highest ${(4 * TILE - highest).toFixed(0)} px)`);
    assert(least < crate.rect().l, `the enemy did not get past the crate (as far as x ${least.toFixed(0)}, crate ${crate.rect().l.toFixed(0)})`);
  }],
  ['an enemy\'s swing breaks a crate in front of it', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 7, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 7, row: 3 }], { enemy: fakeEnemy({}, STILL) });
    const enemy = world.enemies[0], crate = crateOf(world), hero = world.hero;
    hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 30);
    enemy.body.x = crate.rect().l - enemy.body.w / 2 - 4; enemy.facing = 1;
    enemy.startAttack('attack1', { body: { x: enemy.body.x + 50 } });
    runWorld(world, {}, 120);
    assert(crate.state !== 'idle', 'the swing did not break the crate');
    assert(world.physics.things.size === 0, 'the broken crate is still in the physics');
  }],
  ['an enemy standing on a floating crate is carried, and weighs it down', () => {
    const pool = { pools: [{ col: 2, row: 3, cols: 6, rows: 2 }] };
    const map = ['..........', '....S.....', '..........', '##......##', '##......##', '##########'];
    const world = scene(map, [{ type: 'object', id: 'crate', col: 4, row: 1, physical: true }, { type: 'enemy', id: 'dummy', col: 9, row: 2 }], { physics: pool, enemy: fakeEnemy({}, STILL) });
    const crate = crateOf(world), enemy = world.enemies[0];
    world.hero.placeAt(9 * TILE, 3 * TILE);
    runWorld(world, {}, 400);
    const alone = crate.thing.last.y;
    if (!crate.thing.top) return assert(false, 'the test is wrong: the crate is not floating square');
    enemy.body.x = crate.x; enemy.body.y = crate.thing.top.t; enemy.body.vy = 0; enemy.body.grounded = true;
    runWorld(world, {}, 240);
    assert(crate.thing.last.y > alone + 3, `the enemy's weight did not push the crate down (${crate.thing.last.y.toFixed(1)} against ${alone.toFixed(1)})`);
  }],
  ['an enemy in deep water sinks and walks along the bottom, slowly', () => {
    const map = ['S.........', '..........', '..........', '##......##', '##......##', '##......##', '##########'];
    const world = scene(map, [{ type: 'enemy', id: 'dummy', col: 6, row: 2 }], { physics: { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] }, enemy: fakeEnemy({ leavesPlatform: true, dropsOffLedges: true }) });
    const enemy = world.enemies[0], hero = world.hero;
    hero.placeAt(1 * TILE, 3 * TILE);
    let fastest = 0, fall = 0;
    runWorld(world, {}, 500, () => { hero.placeAt(1 * TILE, 3 * TILE); if (enemy.inWater >= 0.55) { fastest = Math.max(fastest, Math.abs(enemy.body.vx)); fall = Math.max(fall, enemy.body.vy); } });
    assert(near(enemy.body.y, 6 * TILE, 2) && enemy.body.grounded, `the enemy is not on the bottom (y ${enemy.body.y.toFixed(0)})`);
    assert(fastest > 20 && fastest <= 61, `expected it to walk at no more than 0.6 of its speed, fastest ${fastest.toFixed(0)}`);
    assert(fall <= 201, `it fell through the water at ${fall.toFixed(0)} px/s`);
  }],
);

tests.push(
  ['a hero that falls off a ledge beside the crate it pushed is not hurt by it', () => {
    const map = ['S...........', '............', '#####.......', '#####.......', '............', '............', '############'];
    const world = scene(map, [{ type: 'object', id: 'crate', col: 3, row: 1, physical: true }]), hero = world.hero;
    hero.placeAt(2 * TILE, 2 * TILE);
    const hp = hero.hp, crushes = count(world, 'crush', 420, { dir: 1 });
    assert(hero.body.y > 5 * TILE && crateOf(world).y > 5 * TILE, 'the test is wrong: the hero and the crate did not both go over the edge');
    assert(crushes === 0 && hero.hp === hp, `the hero was hurt by its own crate (${crushes} crushes, hp ${hp} → ${hero.hp})`);
  }],
);

// ------------------------------------------ shoving enemies, swimmers and drowners, and being pinned
/** A block too tall to hop (100 px) that does not break. */
const PILLAR = { 'object/pillar': { ...fakeObject({}), gameplay: { box: { x: -14, y: -100, w: 28, h: 100 } } } };
const POOL3 = ['S.........', '..........', '..........', '##......##', '##......##', '##......##', '##########'];

tests.push(
  ['a chasing enemy shoves a block too tall to hop; a weak one cannot shift a stone one', () => {
    const run = (material, hp) => {
      const world = scene(OPEN, [{ type: 'object', id: 'pillar', col: 8, row: 3, physical: true, material }, { type: 'enemy', id: 'dummy', col: 10, row: 3 }],
        { objects: PILLAR, enemy: fakeEnemy({}, { stats: { hp, speed: 100, touchDamage: 0, score: 1 } }) });
      const pillar = crateOf(world), enemy = world.enemies[0], hero = world.hero;
      hero.placeAt(4 * TILE, 4 * TILE);
      runWorld(world, {}, 20);
      const from = pillar.x;
      let fastest = 0, highest = 4 * TILE;
      // The block hides the hero, so the enemy is kept alert by hand: it has been told where the hero is.
      runWorld(world, i => { enemy.alert = 5; return {}; }, 240, () => { fastest = Math.max(fastest, Math.abs(enemy.body.vx)); highest = Math.min(highest, enemy.body.y); hero.placeAt(4 * TILE, 4 * TILE); });
      return { moved: from - pillar.x, gap: enemy.body.x - enemy.body.w / 2 - pillar.rect().r, hopped: highest < 4 * TILE - 10, mass: pillar.thing.mass, fastest };
    };
    const wood = run('wood', 30);
    assert(!wood.hopped, 'the enemy hopped at a block too tall to hop');
    assert(wood.moved > 40, `the enemy did not shove the wooden block along (moved ${wood.moved.toFixed(0)} px)`);
    assert(wood.gap > -4, `the enemy walked into the block (${wood.gap.toFixed(1)})`);
    const stone = run('stone', 30), strong = run('stone', 300);
    assert(stone.moved < 6, `a 30-health enemy shifted a ${stone.mass.toFixed(1)} kg stone block ${stone.moved.toFixed(0)} px`);
    assert(strong.moved > 40, `a 300-health enemy could not shift the stone block (moved ${strong.moved.toFixed(0)} px)`);
  }],
  ['an enemy does not shove a block that is against a wall', () => {
    const map = ['S...............', '................', '................', '.......#........', '################'];
    const world = scene(map, [{ type: 'object', id: 'pillar', col: 8, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 10, row: 3 }], { objects: PILLAR });
    const pillar = crateOf(world), enemy = world.enemies[0];
    world.hero.placeAt(2 * TILE, 4 * TILE);
    runWorld(world, i => { enemy.alert = 5; return {}; }, 300, () => world.hero.placeAt(2 * TILE, 4 * TILE));
    assert(pillar.rect().l >= 8 * TILE - 1, 'the block was pushed into the wall');
    assert(enemy.body.x - enemy.body.w / 2 >= pillar.rect().r - 4, `the enemy walked into the block (enemy ${enemy.body.x.toFixed(0)}, block ${JSON.stringify(pillar.thing.box)}, tilt ${pillar.thing.angle.toFixed(2)})`);
  }],
  ['an enemy that floats swims at the surface; one that walks sinks and never drowns; one that drowns dies', () => {
    const dunk = (ai, ticks) => {
      const world = scene(POOL3, [{ type: 'enemy', id: 'dummy', col: 5, row: 2 }], { physics: { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] }, enemy: fakeEnemy(ai, STILL) });
      const enemy = world.enemies[0];
      world.hero.placeAt(1 * TILE, 3 * TILE);
      enemy.body.y = 4 * TILE; enemy.body.grounded = false;
      runWorld(world, {}, ticks, () => world.hero.placeAt(1 * TILE, 3 * TILE));
      return enemy;
    };
    const floater = dunk({ water: 'floats' }, 400);
    const under = (floater.body.y - 3 * TILE) / floater.body.h;
    assert(under > 0.6 && under < 0.85 && !floater.body.grounded, `expected the floater about 0.72 under, got ${under.toFixed(2)}`);
    const walker = dunk({}, 900);
    assert(near(walker.body.y, 6 * TILE, 2) && walker.hp === 30, `the walker should be on the bottom, unhurt (y ${walker.body.y.toFixed(0)}, hp ${walker.hp})`);
    const early = dunk({ water: 'drowns', breath: 3 }, 200);
    assert(early.hp === 30, `the drowner was hurt before its breath ran out (hp ${early.hp})`);
    const drowner = dunk({ water: 'drowns', breath: 3 }, 500);
    assert(drowner.dead, `the drowner did not drown (hp ${drowner.hp})`);
  }],
  ['a heavy block resting on the hero pins it and hurts it; a light crate does neither', () => {
    const under = (material) => {
      const world = scene(OPEN, [{ type: 'object', id: 'pillar', col: 4, row: 3, physical: true, material }], { objects: PILLAR }), hero = world.hero;
      hero.placeAt(1 * TILE, 4 * TILE);
      runWorld(world, {}, 30);
      const block = crateOf(world);
      // Set the block down on the hero's head.
      hero.placeAt(8 * TILE, 4 * TILE);
      runWorld(world, {}, 2);
      world.physics.place(block, { x: 8 * TILE, y: 4 * TILE - hero.body.h - 52, angle: 0 }, material);
      runWorld(world, {}, 60);
      const hp = hero.hp, y = hero.body.y;
      let highest = y;
      runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 90, () => { highest = Math.min(highest, hero.body.y); });
      return { burden: world.physics.burden, lost: hp - hero.hp, jumped: y - highest, pinned: hero.pinned };
    };
    const stone = under('stone');
    assert(stone.burden >= 1 && stone.pinned, `the stone block is not on the hero's head (burden ${stone.burden.toFixed(2)})`);
    assert(stone.jumped < 2, `the pinned hero jumped ${stone.jumped.toFixed(0)} px`);
    assert(stone.lost > 0, 'being pinned did not hurt');
    const foam = under('foam');
    assert(!foam.pinned && foam.lost === 0, `a foam block pinned or hurt the hero (lost ${foam.lost})`);
    assert(foam.jumped > 40, `the hero could not jump with a foam block on its head (${foam.jumped.toFixed(0)} px)`);
  }],
  ['a pinned hero can still walk out from under the block', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'pillar', col: 4, row: 3, physical: true, material: 'stone' }], { objects: PILLAR }), hero = world.hero;
    hero.placeAt(8 * TILE, 4 * TILE);
    runWorld(world, {}, 30);
    const block = crateOf(world);
    world.physics.place(block, { x: 8 * TILE, y: 4 * TILE - hero.body.h - 52, angle: 0 }, 'stone');
    runWorld(world, {}, 40);
    assert(hero.pinned, 'the test is wrong: the hero is not pinned');
    runWorld(world, { dir: 1 }, 200);
    assert(!hero.pinned && world.physics.burden === 0 && hero.body.x > 8 * TILE + 40, `the hero did not get out (x ${hero.body.x.toFixed(0)}, burden ${world.physics.burden.toFixed(2)})`);
  }],
);

// ------------------------------------------------------- wind, fire, loose water and drowning
const TALL = ['S...............', '................', '................', '................', '................', '................', '################'];

tests.push(
  ['a level with no wind and no fans has still air', () => {
    const world = scene(OPEN, []);
    const a = world.physics.air(300, 200);
    assert(a.x === 0 && a.y === 0, 'the air is moving in a level with no wind');
  }],
  ['wind blows a light thing along, carries a jumping hero, and bends a shot', () => {
    const run = (wind) => {
      const world = scene(TALL, [{ type: 'object', id: 'crate', col: 6, row: 5, physical: true, material: 'foam' }], { physics: { wind } }), hero = world.hero;
      hero.placeAt(3 * TILE, 6 * TILE);
      runWorld(world, {}, 30);
      const crate = crateOf(world), from = crate.x;
      const p = shot(world, 'enemy', 12 * TILE, 2 * TILE, 0, { vy: 0, gravity: 0, range: 5000 });
      runWorld(world, i => ({ jumpPressed: i === 0, jumpHeld: true }), 40);
      const jumped = hero.body.x - 3 * TILE;
      runWorld(world, {}, 200);
      return { crate: crate.x - from, jumped, shot: p.x - 12 * TILE, air: world.physics.air(500, 100).x };
    };
    const still = run(0), windy = run(4);
    assert(near(windy.air, 4 * 1.5 * PX_PER_M, 1), `expected the air at 288 px/s, got ${windy.air.toFixed(0)}`);
    assert(Math.abs(still.crate) < 2 && windy.crate > 40, `expected the foam crate blown along, got ${windy.crate.toFixed(0)} px (${still.crate.toFixed(0)} in still air)`);
    assert(Math.abs(still.jumped) < 1 && windy.jumped > 15, `expected the jumping hero carried along, got ${windy.jumped.toFixed(0)} px`);
    assert(still.shot === 0 && windy.shot > 20, `expected the shot bent downwind, got ${windy.shot.toFixed(0)} px`);
  }],
  ['a fan blows in front of itself only, and an up-draught makes a jump higher', () => {
    const fans = [{ col: 2, row: 5, dir: 'right' }, { col: 10, row: 5, dir: 'up' }];
    const world = scene(TALL, [], { physics: { fans } }), ph = world.physics;
    runWorld(world, {}, 5);
    const front = ph.air(3.5 * TILE, 5.5 * TILE), behind = ph.air(1.5 * TILE, 5.5 * TILE), beside = ph.air(3.5 * TILE, 2 * TILE), over = ph.air(10.5 * TILE, 4 * TILE);
    assert(front.x > 200 && Math.abs(front.y) < 1, `expected a strong draught in front of the fan, got ${front.x.toFixed(0)}`);
    assert(behind.x === 0 && beside.x === 0, 'the fan blows behind or beside itself');
    assert(over.y < -200 && Math.abs(over.x) < 1, `expected the up-draught to go up, got ${over.y.toFixed(0)}`);
    // Standing over the fan is enough: it lifts the hero and holds it there.
    const w = scene(TALL, [], { physics: { fans } }), hero = w.hero;
    hero.placeAt(10.5 * TILE, 6 * TILE);
    let top = 6 * TILE;
    runWorld(w, {}, 300, () => { top = Math.min(top, hero.body.y); });
    const held = 6 * TILE - hero.body.y;
    assert(!hero.body.grounded && held > 120 && held < 260, `expected the hero held about two tiles up, got ${held.toFixed(0)} px`);
    assert(6 * TILE - top < 330, `the fan threw the hero ${(6 * TILE - top).toFixed(0)} px up`);
    assert(Math.abs(hero.body.vy) < 60, `the hero is still bouncing in the draught (vy ${hero.body.vy.toFixed(0)})`);
    runWorld(w, { dir: -1 }, 120);
    assert(hero.body.grounded && hero.body.x < 10 * TILE, 'the hero did not come down after stepping out of the draught');
  }],
  ['fire burns a hero and an enemy standing in it, and not one standing clear', () => {
    const world = scene(OPEN, [{ type: 'enemy', id: 'dummy', col: 8, row: 3 }, { type: 'enemy', id: 'dummy', col: 12, row: 3 }],
      { physics: { fires: [{ col: 3, row: 3 }, { col: 8, row: 3 }] }, enemy: fakeEnemy({}, STILL) }), hero = world.hero;
    hero.placeAt(3.5 * TILE, 4 * TILE);
    const hp = hero.hp;
    const scorched = count(world, 'scorch', 120);
    assert(hero.hp < hp, 'the hero in the fire was not burnt');
    assert(world.enemies[0].hp < 30 && world.enemies[1].hp === 30, `expected only the enemy in the fire burnt, got ${world.enemies[0].hp} and ${world.enemies[1].hp}`);
    assert(scorched >= 2, `expected scorch events, got ${scorched}`);
    hero.placeAt(1 * TILE, 4 * TILE); hero.invulnerable = 0;
    const clear = hero.hp;
    runWorld(world, {}, 120);
    assert(hero.hp === clear, 'the hero was burnt standing clear of the fire');
  }],
  ['a wooden crate beside a fire catches, burns whoever touches it, and burns away; a stone one does not', () => {
    const burn = (material) => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 4, row: 3, physical: true, material }], { physics: { fires: [{ col: 3, row: 3 }] } });
      world.hero.placeAt(12 * TILE, 4 * TILE);
      const crate = crateOf(world);
      // Close enough to catch: a flame's heat falls off quickly, and wood needs to be within about 13 px.
      runWorld(world, {}, 20);
      world.physics.place(crate, { x: 4 * TILE + 14 + 5, y: 4 * TILE - 15, angle: 0 }, material);
      let caught = -1, gone = -1, flamesAtCrate = false;
      runWorld(world, {}, 60 * 150, (w, i) => {
        if (caught < 0 && crate.burning) caught = i;
        if (crate.burning && w.physics.flames.length > 1) flamesAtCrate = true;
        if (gone < 0 && crate.gone) gone = i;
        w.events.length = 0;
      });
      return { caught, gone, flamesAtCrate, left: world.physics.things.size };
    };
    const wood = burn('wood');
    assert(wood.caught > 0, 'the wooden crate never caught');
    assert(wood.flamesAtCrate, 'a burning crate is not a flame');
    assert(wood.gone > wood.caught && wood.left === 0, `the wooden crate did not burn away (caught at tick ${wood.caught}, gone ${wood.gone})`);
    const stone = burn('stone');
    assert(stone.caught < 0 && stone.gone < 0, 'a stone crate caught fire');
  }],
  ['loose water pours down, settles in a pit, and keeps its amount', () => {
    const map = ['S.........', '..........', '..........', '##......##', '##......##', '##########'];
    const world = scene(map, [], { physics: { water: [{ col: 4, row: 0, cols: 2, rows: 2 }] } }), ph = world.physics;
    world.hero.placeAt(0.5 * TILE, 3 * TILE);
    const n = ph.loose.count;
    assert(n > 200, `expected a few hundred drops, got ${n}`);
    runWorld(world, {}, 600);
    let inPit = 0, lowest = 0, highest = Infinity;
    ph.eachDrop((x, y) => { if (x > 2 * TILE && x < 8 * TILE && y > 3 * TILE && y < 5 * TILE + 2) inPit++; lowest = Math.max(lowest, y); highest = Math.min(highest, y); });
    assert(ph.loose.count === n, `drops were lost or made: ${n} → ${ph.loose.count}`);
    assert(inPit > n * 0.95, `expected the water in the pit, got ${inPit} of ${n}`);
    assert(highest > 3 * TILE + 20, `the water did not spread out flat (highest drop at ${highest.toFixed(0)})`);
  }],
  ['loose water puts a fire out', () => {
    const map = ['S.........', '..........', '..........', '##......##', '##......##', '##########'];
    const world = scene(map, [], { physics: { water: [{ col: 4, row: 0, cols: 2, rows: 2 }], fires: [{ col: 4, row: 4, cols: 2 }] } }), ph = world.physics;
    world.hero.placeAt(0.5 * TILE, 3 * TILE);
    assert(ph.flames.length === 1, 'the fire is not alight at the start');
    const doused = count(world, 'douse', 400);
    assert(doused === 1 && ph.fires[0].out && ph.flames.length === 0, `the water did not put the fire out (${doused} douse events)`);
  }],
  ['a hero in deep loose water swims in it, and a wooden crate floats on it', () => {
    // A narrow pit: a level holds about 11 m² of loose water, which is under three tiles of it.
    const map = ['S.....', '......', '......', '##..##', '##..##', '##..##', '######'];
    const world = scene(map, [{ type: 'object', id: 'crate', col: 3, row: 0, physical: true }], { physics: { water: [{ col: 2, row: 3, cols: 2, rows: 3 }] } }), hero = world.hero;
    hero.placeAt(0.5 * TILE, 3 * TILE);
    runWorld(world, {}, 500, () => hero.placeAt(0.5 * TILE, 3 * TILE));
    let top = Infinity;
    world.physics.eachDrop((x, y) => { if (x > 2 * TILE && x < 4 * TILE) top = Math.min(top, y); });
    const crate = crateOf(world);
    assert(top < 5 * TILE - 20, `the test is wrong: the water is too shallow (surface at ${top.toFixed(0)})`);
    assert(crate.y < 6 * TILE - 20 && Math.abs(crate.rect().t + 15 - top) < 40, `the crate is not floating at the surface (crate ${crate.y.toFixed(0)}, surface ${top.toFixed(0)})`);
    hero.placeAt(2.6 * TILE, top + 30);
    let swam = 0;
    runWorld(world, {}, 240, () => { if (hero.swimming) swam++; });
    assert(swam > 200, `the hero was swimming for only ${swam} of 240 steps`);
    assert(hero.body.y < 6 * TILE - 20 && !hero.body.grounded, `the hero sank to the bottom (y ${hero.body.y.toFixed(0)})`);
  }],
  ['a hero held under water runs out of breath, then loses health slowly, and gets its breath back in air', () => {
    const world = scene(POOL3, [], { physics: { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] } }), hero = world.hero;
    hero.placeAt(5 * TILE, 5 * TILE);
    const hp = hero.hp;
    runWorld(world, { down: true }, 7 * 60);
    assert(hero.hp === hp && hero.breath > 0 && hero.breath < 2, `after 7 s under: hp ${hero.hp}, breath ${hero.breath.toFixed(1)}`);
    const drowns = count(world, 'drown', 6 * 60, { down: true });
    assert(hero.breath === 0 && drowns >= 4 && drowns <= 6, `expected about five losses in the next 6 s, got ${drowns}`);
    assert(hp - hero.hp === drowns * 4, `expected 4 health a time, lost ${hp - hero.hp} in ${drowns}`);
    assert(!hero.action, 'drowning stopped the hero as a hit does');
    const low = hero.hp;
    runWorld(world, {}, 5 * 60);
    assert(hero.breath === 8 && hero.hp >= low - 8, `after 5 s at the surface: breath ${hero.breath.toFixed(1)}, hp ${low} → ${hero.hp}`);
  }],
  ['a hero left under water long enough drowns', () => {
    const world = scene(POOL3, [], { physics: { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] } }), hero = world.hero;
    hero.placeAt(5 * TILE, 5 * TILE);
    let died = 0;
    runWorld(world, { down: true }, 40 * 60, w => { died += w.events.filter(e => e.type === 'heroDied').length; w.events.length = 0; });
    assert(died === 1, `expected the hero to drown once in 40 s, got ${died}`);
  }],
);

// ------------------------------------------------------------- the mages' elements
const BURNING = (world) => world.objects.filter(o => o.burning).length;

tests.push(
  ['a fire shot sets a wooden crate alight and does not break it; a plain shot breaks it', () => {
    const fire = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true }]), crate = crateOf(fire);
    fire.hero.placeAt(1 * TILE, 4 * TILE);
    const p = shot(fire, 'hero', 3 * TILE, 4 * TILE - 15, 500, { element: 'fire' });
    runWorld(fire, {}, 60);
    assert(p.gone && crate.state === 'idle' && crate.burning, `expected the crate alight and whole, got ${crate.state}, burning ${crate.burning}`);
    const plain = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true }]);
    plain.hero.placeAt(1 * TILE, 4 * TILE);
    shot(plain, 'hero', 3 * TILE, 4 * TILE - 15, 500);
    runWorld(plain, {}, 60);
    assert(crateOf(plain) === undefined || crateOf(plain).state !== 'idle', 'a plain shot did not break the crate');
  }],
  ['a fire shot does not light a stone crate, and goes out in water', () => {
    const world = scene(POOL3, [{ type: 'object', id: 'crate', col: 9, row: 2, physical: true, material: 'stone' }], { physics: { pools: [{ col: 2, row: 3, cols: 6, rows: 3 }] } });
    world.hero.placeAt(0.5 * TILE, 3 * TILE);
    runWorld(world, {}, 20);
    shot(world, 'hero', 8 * TILE, 3 * TILE - 15, 400, { element: 'fire' });
    runWorld(world, {}, 40);
    assert(BURNING(world) === 0, 'a stone crate caught fire');
    const p = shot(world, 'hero', 2.5 * TILE, 3 * TILE + 40, 400, { element: 'fire' });
    const doused = count(world, 'douse', 10);
    assert(p.gone && doused === 1 && p.x < 3.5 * TILE, `the fire shot did not go out in the water (x ${p.x.toFixed(0)}, ${doused} douse events)`);
  }],
  ['a water shot leaves loose water where it lands, and puts out a fire and a burning crate', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 10, row: 3, physical: true }], { physics: { fires: [{ col: 6, row: 3, inset: 40 }] } }), ph = world.physics;
    world.hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 20);
    assert(ph.loose.count === 0 && ph.flames.length === 1, 'the test is wrong at the start');
    const p = shot(world, 'hero', 3 * TILE, 4 * TILE - 20, 500, { element: 'water' });
    const doused = count(world, 'douse', 120);
    assert(p.gone && p.x < 7 * TILE, `the water shot flew on through the fire (x ${p.x.toFixed(0)})`);
    assert(ph.loose.count === 6, `expected 6 drops, got ${ph.loose.count}`);
    assert(doused === 1 && ph.fires[0].out, 'the water shot did not put the fire out');
    // The crate, set alight, then put out the same way.
    const crate = crateOf(world);
    assert(ph.kindle(crate.thing), 'the test is wrong: the crate would not light');
    runWorld(world, {}, 5);
    assert(crate.burning, 'the crate is not burning');
    shot(world, 'hero', 8 * TILE, 4 * TILE - 15, 500, { element: 'water' });
    runWorld(world, {}, 120);
    assert(!crate.burning && crate.state === 'idle' && !crate.gone, `the water shot did not put the crate out (burning ${crate.burning}, ${crate.state})`);
  }],
  ['a wind shot knocks a crate much further than a plain enemy shot of the same strength, and an earth shot further too', () => {
    const push = (element) => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true }]), crate = crateOf(world);
      world.hero.placeAt(1 * TILE, 4 * TILE);
      runWorld(world, {}, 20);
      const from = crate.x;
      shot(world, element ? 'hero' : 'enemy', 3 * TILE, 4 * TILE - 15, 500, { element });
      runWorld(world, {}, 180);
      return { moved: crate.x - from, whole: crate.state === 'idle' };
    };
    const plain = push(null), wind = push('wind'), earth = push('earth');
    assert(wind.whole && earth.whole, 'a wind or earth shot broke the crate');
    assert(plain.moved > 1 && wind.moved > plain.moved * 2 && earth.moved > plain.moved * 1.5, `expected wind and earth to knock further than ${plain.moved.toFixed(0)} px, got ${wind.moved.toFixed(0)} and ${earth.moved.toFixed(0)}`);
  }],
  ['area abilities: fire lights what is in the area, water throws a wave, wind blows things away, earth throws them up', () => {
    const make = () => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true }, { type: 'object', id: 'crate', col: 12, row: 3, physical: true }]);
      world.hero.placeAt(5 * TILE, 4 * TILE);
      runWorld(world, {}, 20);
      const near = crateOf(world, 0), far = crateOf(world, 1);
      return { world, near, far, area: { l: near.x - 60, t: 4 * TILE - 60, r: near.x + 40, b: 4 * TILE } };
    };
    const f = make();
    f.world.castElement('fire', f.area, 1, 20);
    runWorld(f.world, {}, 5);
    assert(f.near.burning && !f.far.burning, 'fire did not light the crate in the area, or lit one outside it');
    const w = make();
    w.world.castElement('water', w.area, 1, 14);
    assert(w.world.physics.loose.count === 12, `expected a wave of 12 drops, got ${w.world.physics.loose.count}`);
    runWorld(w.world, {}, 30);
    let ahead = 0; w.world.physics.eachDrop(x => { if (x > w.area.l + 30) ahead++; });
    assert(ahead >= 8, `the wave did not go forwards (${ahead} of 12 drops ahead)`);
    const g = make(), from = g.near.x;
    g.world.castElement('wind', g.area, 1, 10);
    runWorld(g.world, {}, 120);
    assert(g.near.x > from + 40 && Math.abs(g.far.x - (12 * TILE + 48)) < 20, `wind did not blow the crate away (${(g.near.x - from).toFixed(0)} px)`);
    const e = make(), rest = e.near.y;
    let top = rest;
    e.world.castElement('earth', e.area, 1, 20);
    runWorld(e.world, {}, 90, () => { top = Math.min(top, e.near.y); });
    assert(rest - top > 30, `earth did not throw the crate up (${(rest - top).toFixed(0)} px)`);
  }],
  ['a hero whose abilities are of an element uses it: a cast fire shot lights a crate', () => {
    const hero = fighter();
    hero.gameplay.abilities.attack2.element = 'fire';
    const level = mapLevel(OPEN);
    level.doc.physics = {};
    level.doc.entities = [{ type: 'object', id: 'crate', col: 4, row: 3, physical: true }];
    const world = new World(level, hero, QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy() });
    world.hero.placeAt(1.5 * TILE, 4 * TILE);
    runWorld(world, {}, 20);
    runWorld(world, i => ({ attack2: i === 0 }), 120);
    const crate = crateOf(world);
    assert(crate && crate.burning && crate.state === 'idle', `the cast shot did not light the crate (${crate ? `${crate.state}, burning ${crate.burning}` : 'no crate'})`);
  }],
  ['in a level without physics an element does nothing new: a fire shot breaks a crate as before', () => {
    const world = room([['object', 'crate', 5]]);
    shot(world, 'hero', 2 * TILE, 3 * TILE - 15, 500, { element: 'fire' });
    runWorld(world, {}, 60);
    assert(world.objects.every(o => o.entity !== OBJECTS['object/crate'] || o.state !== 'idle'), 'the crate was not broken');
  }],
);

tests.push(
  ['a level that asks for more water than there is leaves room for spells, and a water shot still puts a fire out there', () => {
    const map = ['S.........', '..........', '..........', '##....####', '##....####', '##########'];
    const world = scene(map, [], { physics: { water: [{ col: 2, row: 1, cols: 4, rows: 4 }], fires: [{ col: 8, row: 2, inset: 40 }] } }), ph = world.physics;
    world.hero.placeAt(0.5 * TILE, 3 * TILE);
    assert(ph.loose.count > 600 && ph.loose.count <= 760, `expected the level's water held to about 720 drops, got ${ph.loose.count}`);
    runWorld(world, {}, 200);
    const before = ph.loose.count;
    shot(world, 'hero', 6.5 * TILE, 3 * TILE - 20, 400, { element: 'water' });
    const doused = count(world, 'douse', 120);
    assert(doused === 1 && ph.fires[0].out, 'the water shot did not put the fire out in a level full of water');
    assert(ph.loose.count === before + 6, `expected 6 more drops, got ${ph.loose.count - before}`);
    // Spell water dries up; the level's own water stays.
    runWorld(world, {}, 16 * 60);
    assert(ph.loose.count === before, `expected the spell's water gone after 15 s and the rest kept, got ${ph.loose.count} against ${before}`);
  }],
  ['spell water gives way to newer spell water when there is no more room', () => {
    const world = scene(OPEN, []), ph = world.physics;
    for (let i = 0; i < 200; i++) ph.spray(2 * TILE + (i % 40) * 20, 2 * TILE, 0, 0, 6);
    assert(ph.loose.count === 900, `expected the level full at 900, got ${ph.loose.count}`);
    assert(ph.spray(10 * TILE, 1 * TILE, 0, 0, 6) === 6 && ph.loose.count === 900, 'a new splash found no room among old spell water');
  }],
);

// --------------------------------------- relighting, wind and fire and water, enemies' elements
tests.push(
  ['fire lights again a fire that water put out, once it has dried', () => {
    const world = scene(OPEN, [], { physics: { fires: [{ col: 6, row: 3, inset: 40 }] } }), ph = world.physics;
    world.hero.placeAt(1 * TILE, 4 * TILE);
    shot(world, 'hero', 3 * TILE, 4 * TILE - 20, 500, { element: 'water' });
    runWorld(world, {}, 60);
    assert(ph.fires[0].out, 'the test is wrong: the fire is not out');
    runWorld(world, {}, 16 * 60);
    assert(ph.loose.count === 0, 'the test is wrong: the water has not dried up');
    shot(world, 'hero', 3 * TILE, 4 * TILE - 20, 500, { element: 'fire' });
    runWorld(world, {}, 60);
    assert(!ph.fires[0].out && ph.flames.length === 1, 'a fire shot did not light the dry fire again');
    // And the area spell does the same.
    shot(world, 'hero', 3 * TILE, 4 * TILE - 20, 500, { element: 'water' });
    runWorld(world, {}, 17 * 60);
    assert(ph.fires[0].out, 'the test is wrong: the fire is not out the second time');
    world.castElement('fire', { l: 6 * TILE - 30, t: 4 * TILE - 60, r: 6 * TILE + 30, b: 4 * TILE }, 1, 20);
    runWorld(world, {}, 5);
    assert(!ph.fires[0].out, 'the fire area spell did not light it again');
  }],
  ['a wind shot that passes through flames carries fire to a crate; one that does not, does not', () => {
    const run = (fires) => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 12, row: 3, physical: true }], { physics: { fires } });
      world.hero.placeAt(1 * TILE, 4 * TILE);
      runWorld(world, {}, 20);
      const crate = crateOf(world);
      shot(world, 'hero', 3 * TILE, 4 * TILE - 15, 500, { element: 'wind', pierce: false });
      runWorld(world, {}, 120);
      return crate.burning;
    };
    assert(run([{ col: 6, row: 3, inset: 40 }]) === true, 'wind through flames did not carry fire to the crate');
    assert(run([]) === false, 'wind with no fire lit the crate');
  }],
  ['a gust over a fire fans it onto what is in the gust, and sends loose water flying', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 7, row: 3, physical: true }], { physics: { fires: [{ col: 6, row: 3, inset: 40 }] } }), ph = world.physics;
    world.hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 20);
    const crate = crateOf(world);
    assert(!crate.burning, 'the test is wrong: the crate caught by itself');
    world.castElement('wind', { l: 6 * TILE, t: 4 * TILE - 70, r: 8 * TILE, b: 4 * TILE }, 1, 10);
    runWorld(world, {}, 5);
    assert(crate.burning, 'the gust did not fan the fire onto the crate');
    // Water: a puddle of spell water, blown along.
    const wet = scene(OPEN, []), w = wet.physics;
    w.spray(6 * TILE, 4 * TILE - 20, 0, 0, 12);
    runWorld(wet, {}, 60);
    let before = 0; w.eachDrop(x => { before += x / 12; });
    wet.castElement('wind', { l: 5 * TILE, t: 4 * TILE - 70, r: 7 * TILE, b: 4 * TILE }, 1, 10);
    runWorld(wet, {}, 40);
    let after = 0; w.eachDrop(x => { after += x / w.loose.count; });
    assert(after > before + 40, `the gust did not move the water (${before.toFixed(0)} → ${after.toFixed(0)})`);
  }],
  ['enemies\' attacks with an element use it: a fire bolt lights a crate, a fire swing and a fire burst do too', () => {
    const bolt = scene(OPEN, [{ type: 'object', id: 'crate', col: 4, row: 3, physical: true }]);
    bolt.hero.placeAt(1 * TILE, 4 * TILE);
    shot(bolt, 'enemy', 10 * TILE, 4 * TILE - 15, -500, { element: 'fire' });
    runWorld(bolt, {}, 90);
    assert(crateOf(bolt).burning, 'an enemy fire bolt did not light the crate');
    const fiery = fakeEnemy({}, { ...STILL, attacks: { attack1: { type: 'melee', element: 'fire', damage: 8, cooldown: 1, weight: 1, box: { x: 8, y: -40, w: 30, h: 30 } } } });
    const swing = scene(OPEN, [{ type: 'object', id: 'crate', col: 7, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 7, row: 3 }], { enemy: fiery });
    const enemy = swing.enemies[0], crate = crateOf(swing);
    swing.hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(swing, {}, 30);
    enemy.body.x = crate.rect().l - enemy.body.w / 2 - 4; enemy.facing = 1;
    enemy.startAttack('attack1', { body: { x: enemy.body.x + 50 } });
    runWorld(swing, {}, 120);
    assert(crate.burning && crate.state === 'idle', `an enemy's fire swing did not light the crate (${crate.state}, burning ${crate.burning})`);
    const burst = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true }]);
    burst.hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(burst, {}, 20);
    burst.projectiles.push(new Eruption({ team: 'enemy', x: crateOf(burst).x, y: 4 * TILE, damage: 4, delay: 0.1, element: 'fire' }));
    runWorld(burst, {}, 30);
    assert(crateOf(burst).burning, 'a burst of fire did not light the crate');
  }],
);

// ------------------------------- barrels that roll, and the engine's other parts in a level
const ROUND = { 'object/barrel': fakeObject({ physics: { shape: 'round' } }) };
const steelCrate = (col, row) => ({ type: 'object', id: 'crate', col, row, physical: true, material: 'steel' });

tests.push(
  ['a round thing rolls on when knocked where a box stops, has no top to stand on, and still stops a shot', () => {
    const go = (id) => {
      const world = scene(OPEN, [{ type: 'object', id, col: 5, row: 3, physical: true }], { objects: ROUND }), thing = crateOf(world);
      world.hero.placeAt(1 * TILE, 4 * TILE);
      runWorld(world, {}, 30);
      const from = thing.x;
      world.physics.knock(thing.thing, thing.thing.last.x, thing.thing.last.y, 1, 0, 14);
      runWorld(world, {}, 240);
      return { world, thing, moved: thing.x - from };
    };
    const box = go('crate'), barrel = go('barrel');
    assert(barrel.thing.thing.round && !box.thing.thing.round, 'the barrel is not round');
    assert(barrel.moved > box.moved * 2 && barrel.moved > 60, `expected the barrel to roll well past where the box slid to, got ${barrel.moved.toFixed(0)} against ${box.moved.toFixed(0)} px`);
    assert(Math.abs(barrel.thing.angle) > 1, `the barrel slid without turning (angle ${barrel.thing.angle.toFixed(2)})`);
    assert(barrel.thing.thing.top === null && box.thing.thing.top !== null, 'a round thing offers a top to stand on');
    const p = shot(barrel.world, 'enemy', barrel.thing.x + 300, 4 * TILE - 14, -500);
    runWorld(barrel.world, {}, 60);
    assert(p.gone && p.x > barrel.thing.x, 'a shot went through the barrel');
  }],
  ['a crate hung by a rope stays up and swings; one hung by a spring bounces and settles lower', () => {
    const hang = (by) => {
      const map = ['S...............', '....########....', '................', '................', '................', '################'];
      const world = scene(map, [{ type: 'object', id: 'crate', col: 8, row: 2, physical: true, material: 'stone', hang: { by, col: 8, row: 1 } }]), crate = crateOf(world);
      world.hero.placeAt(1 * TILE, 5 * TILE);
      const start = crate.y;
      let lowest = start;
      runWorld(world, {}, 300, () => { lowest = Math.max(lowest, crate.y); });
      return { world, crate, start, lowest, rest: crate.y };
    };
    const rope = hang('rope');
    assert(rope.crate.thing.hung?.by === 'rope', 'the crate is not hung');
    assert(rope.rest < 5 * TILE - 60 && Math.abs(rope.rest - rope.start) < 12, `the roped crate did not stay where it hangs (${rope.start.toFixed(0)} → ${rope.rest.toFixed(0)})`);
    const x0 = rope.crate.x;
    rope.world.physics.knock(rope.crate.thing, rope.crate.thing.last.x, rope.crate.thing.last.y, 1, 0, 30);
    let right = x0, left = x0;
    runWorld(rope.world, {}, 240, () => { right = Math.max(right, rope.crate.x); left = Math.min(left, rope.crate.x); });
    assert(right > x0 + 15 && left < x0 - 5, `the roped crate did not swing both ways (${(right - x0).toFixed(0)} right, ${(x0 - left).toFixed(0)} left)`);
    assert(rope.crate.y < 5 * TILE - 40, 'the roped crate came off its rope');
    const spring = hang('spring');
    assert(spring.lowest > spring.start + 2.5 && spring.lowest > spring.rest + 0.5, `the sprung crate did not drop and bounce (lowest ${(spring.lowest - spring.start).toFixed(1)} px down, at rest ${(spring.rest - spring.start).toFixed(1)})`);
    assert(spring.rest > spring.start + 1 && spring.rest < 5 * TILE - 40, `the sprung crate did not settle a little lower, still hanging (${spring.start.toFixed(0)} → ${spring.rest.toFixed(0)})`);
  }],
  ['a plate turns its signal on for good; a hold plate only while something is on it; a crate and an enemy press one too', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 10, row: 3, physical: true }, { type: 'enemy', id: 'dummy', col: 13, row: 3 }],
      { physics: { plates: [{ col: 3, row: 3, signal: 0 }, { col: 6, row: 3, signal: 1, hold: true }, { col: 10, row: 3, signal: 2, hold: true }, { col: 13, row: 3, signal: 3, hold: true }] }, enemy: fakeEnemy({}, STILL) });
    const ph = world.physics, hero = world.hero;
    hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 30);
    assert(!ph.signals[0] && !ph.signals[1] && ph.signals[2] && ph.signals[3], `at the start expected only the crate's and the enemy's plates down, got ${ph.signals}`);
    hero.placeAt(3.5 * TILE, 4 * TILE);
    world.events.length = 0;
    const presses = count(world, 'plate', 10);
    assert(ph.signals[0] && presses === 1, `the hero did not press the plate (signals ${ph.signals}, ${presses} presses, grounded ${hero.body.grounded}, y ${hero.body.y})`);
    hero.placeAt(6.5 * TILE, 4 * TILE);
    runWorld(world, {}, 10);
    assert(ph.signals[0] && ph.signals[1], 'the first plate did not stay on, or the hold plate did not come on');
    hero.placeAt(1 * TILE, 4 * TILE);
    runWorld(world, {}, 10);
    assert(ph.signals[0] && !ph.signals[1], 'the hold plate stayed on with nobody on it');
    world.physics.remove(crateOf(world));
    world.enemies[0].body.x = 15 * TILE;
    runWorld(world, {}, 10);
    assert(!ph.signals[2] && !ph.signals[3], 'a plate stayed down after the crate and the enemy left it');
  }],
  ['a signal starts a fan, a tap and a magnet, and they stop when it goes off', () => {
    const map = ['S...............', '................', '................', '................', '################'];
    const world = scene(map, [steelCrate(10, 3), { type: 'object', id: 'crate', col: 12, row: 3, physical: true }],
      { physics: { plates: [{ col: 1, row: 3, signal: 0, hold: true }], fans: [{ col: 3, row: 3, dir: 'right', signal: 0 }], taps: [{ col: 6, row: 1, signal: 0 }], magnets: [{ col: 9, row: 3, signal: 0 }] } });
    const ph = world.physics, hero = world.hero;
    hero.placeAt(14 * TILE, 4 * TILE);
    runWorld(world, {}, 60);
    const steel = crateOf(world, 0), wood = crateOf(world, 1), at = steel.x, woodAt = wood.x;
    assert(ph.air(4.5 * TILE, 3.5 * TILE).x === 0 && ph.loose.count === 0 && Math.abs(steel.x - (10 * TILE + 48)) < 6, 'something was working before its signal came on');
    hero.placeAt(1.5 * TILE, 4 * TILE);
    runWorld(world, {}, 120);
    assert(ph.signals[0], 'the test is wrong: the plate is not down');
    assert(ph.air(4.5 * TILE, 3.5 * TILE).x > 100, 'the fan did not start');
    assert(ph.loose.count > 40, `the tap did not pour (${ph.loose.count} drops)`);
    assert(steel.x < at - 20, `the magnet did not pull the steel crate (${at.toFixed(0)} → ${steel.x.toFixed(0)})`);
    assert(Math.abs(wood.x - woodAt) < 25, `the magnet pulled the wooden crate (${woodAt.toFixed(0)} → ${wood.x.toFixed(0)})`);
    hero.placeAt(14 * TILE, 4 * TILE);
    runWorld(world, {}, 10);
    const poured = ph.loose.count;
    runWorld(world, {}, 60);
    assert(!ph.signals[0] && ph.air(4.5 * TILE, 3.5 * TILE).x === 0 && ph.loose.count === poured, 'the fan or the tap kept going with the signal off');
  }],
  ['a tap left running stops while there is still room for spell water', () => {
    const map = ['S....', '.....', '#...#', '#...#', '#####'];
    const world = scene(map, [], { physics: { taps: [{ col: 2, row: 0 }] } }), ph = world.physics;
    world.hero.placeAt(0.5 * TILE, 2 * TILE);
    runWorld(world, {}, 60 * 40, () => world.hero.placeAt(0.5 * TILE, 2 * TILE));
    assert(ph.loose.count >= 740 && ph.loose.count <= 750, `expected the tap to stop at 750 drops, got ${ph.loose.count}`);
    assert(ph.spray(2.5 * TILE, 1 * TILE, 0, 0, 6) === 6, 'there was no room for a spell');
  }],
  ['a lever with a signal turns it on, and a gate that waits for that signal opens', () => {
    const level = mapLevel(['............', '............', 'S...........', '############']);
    level.doc.physics = {};
    level.doc.entities = [{ type: 'object', id: 'lever', col: 2, row: 2, signal: 3 }, { type: 'gate', id: 'g1', col: 8, row: 1, height: 2, signal: 3 }];
    const world = new World(level, fighter(), QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy() });
    runWorld(world, {}, 5);
    assert(!world.gates[0].open && !world.physics.signals[3], 'the gate was open or the signal on at the start');
    walkTo(world, 2);
    runWorld(world, i => ({ interact: i === 0 }), 120);
    assert(world.physics.signals[3], 'the lever did not turn the signal on');
    assert(world.gates[0].open, 'the gate did not open on the signal');
    // A saved game keeps the signal.
    const again = new World(level, fighter(), QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy() });
    again.restore(JSON.parse(JSON.stringify(world.snapshot())));
    runWorld(again, {}, 5);
    assert(again.physics.signals[3] && again.gates[0].open, 'the loaded game lost the signal or the open gate');
  }],
  ['a driven gear turns, turns a gear it touches the other way, and one that waits for a signal waits', () => {
    const world = scene(TALL, [], { physics: { gears: [{ col: 6, row: 3, radius: 50, speed: 2 }, { col: 7, row: 3, radius: 46 }, { col: 12, row: 3, radius: 50, speed: 2, signal: 2 }] } }), ph = world.physics;
    world.hero.placeAt(1 * TILE, 6 * TILE);
    runWorld(world, {}, 120);
    const [a, b, c] = ph.gears;
    assert(a.angle > 1, `the driven gear did not turn clockwise (angle ${a.angle.toFixed(2)})`);
    assert(b.angle < -0.5, `the gear it touches did not turn the other way (angle ${b.angle.toFixed(2)})`);
    assert(Math.abs(c.angle) < 0.05, 'the waiting gear turned before its signal');
    ph.setSignal(2);
    runWorld(world, {}, 120);
    assert(c.angle > 1, 'the waiting gear did not start on its signal');
  }],
);

// ------------------------- gear tops, ropes to climb, saved hung things, and the rest of the engine's parts
tests.push(
  ['a hero can stand on a turning gear, and it carries the hero the way its top is going', () => {
    const world = scene(TALL, [], { physics: { gears: [{ col: 6, row: 4, radius: 60, speed: 1.5 }] } }), hero = world.hero, gear = world.physics.gears[0];
    hero.placeAt(gear.x - 10, gear.top.t - 30);
    runWorld(world, {}, 12);
    assert(hero.body.grounded && near(hero.body.y, gear.top.t, 2), `the hero did not land on the gear (y ${hero.body.y.toFixed(0)}, top ${gear.top.t.toFixed(0)})`);
    const from = hero.body.x;
    runWorld(world, {}, 12);
    assert(hero.body.x > from + 5, `the gear did not carry the hero clockwise, to the right (${(hero.body.x - from).toFixed(1)} px)`);
    runWorld(world, {}, 200);
    assert(hero.body.y > gear.y, 'the hero was not carried off the edge of the gear');
  }],
  ['a hero takes hold of a rope with up, climbs it, weighs on what it holds, and lets go with jump', () => {
    const map = ['S...............', '....########....', '................', '................', '................', '................', '################'];
    const world = scene(map, [{ type: 'object', id: 'crate', col: 8, row: 4, physical: true, material: 'stone', hang: { by: 'rope', col: 8, row: 1 } }]), hero = world.hero, crate = crateOf(world);
    hero.placeAt(1 * TILE, 6 * TILE);
    runWorld(world, {}, 60);
    const rest = crate.y, hookY = 2 * TILE, topOfCrate = crate.rect().t;
    // Jump up beside the rope with up held.
    hero.placeAt(crate.x, topOfCrate - 20 + hero.body.h);
    hero.body.vy = 0;
    runWorld(world, { vertical: -1 }, 3);
    assert(hero.rope, 'the hero did not take hold of the rope');
    const y0 = hero.body.y;
    runWorld(world, { vertical: -1 }, 30);
    assert(hero.body.y < y0 - 30 && !hero.body.grounded, `the hero did not climb (${(y0 - hero.body.y).toFixed(0)} px)`);
    runWorld(world, { vertical: -1 }, 400);
    assert(hero.rope && hero.body.y - hero.body.h * 0.7 > hookY - 2, 'the hero climbed past the hook');
    assert(crate.y > 3 * TILE && crate.y < 6 * TILE - 40, `the crate did not stay on its rope with the hero on it (y ${crate.y.toFixed(0)}, was ${rest.toFixed(0)})`);
    runWorld(world, { vertical: 1 }, 30);
    const low = hero.body.y;
    runWorld(world, i => ({ jumpPressed: i === 0, dir: -1 }), 90);
    assert(!hero.rope && hero.body.grounded && hero.body.x < crate.x - 30, `the hero did not let go and land to the left (rope ${Boolean(hero.rope)}, x ${hero.body.x.toFixed(0)}, was at y ${low.toFixed(0)})`);
  }],
  ['a saved game puts a hung thing back where it had swung to, still on its rope', () => {
    const map = ['S...............', '....########....', '................', '................', '................', '################'];
    const things = [{ type: 'object', id: 'crate', col: 8, row: 2, physical: true, material: 'stone', hang: { by: 'rope', col: 8, row: 1 } }];
    const world = scene(map, things), crate = crateOf(world);
    world.hero.placeAt(1 * TILE, 5 * TILE);
    runWorld(world, {}, 30);
    world.physics.knock(crate.thing, crate.thing.last.x, crate.thing.last.y, 1, 0, 30);
    runWorld(world, {}, 14);
    const snap = JSON.parse(JSON.stringify(world.snapshot())), where = { x: crate.x, y: crate.y };
    assert(Math.abs(where.x - (8 * TILE + 48)) > 8, 'the test is wrong: the crate has not swung');
    const again = scene(map, things);
    again.restore(snap);
    const back = crateOf(again);
    assert(near(back.x, where.x, 1.5) && near(back.y, where.y, 1.5), `the hung crate was not put back (${back.x.toFixed(1)}, ${back.y.toFixed(1)} against ${where.x.toFixed(1)}, ${where.y.toFixed(1)})`);
    runWorld(again, {}, 400);
    assert(back.y < 5 * TILE - 40, 'the loaded crate fell off its rope');
  }],
  ['a conveyor carries the hero, an enemy and a crate along; a trampoline throws the hero higher than a jump', () => {
    const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 5, row: 2, physical: true }, { type: 'enemy', id: 'dummy', col: 6, row: 2 }],
      { physics: { conveyors: [{ col: 3, row: 3, cols: 6, dir: 'right' }], trampolines: [{ col: 12, row: 3 }] }, enemy: fakeEnemy({}, STILL) });
    const hero = world.hero, crate = crateOf(world), enemy = world.enemies[0];
    hero.placeAt(3.5 * TILE, 3 * TILE);
    runWorld(world, {}, 30);
    const top = 4 * TILE - 14;
    assert(near(hero.body.y, top, 1) && hero.body.grounded, `the hero is not standing on the belt (y ${hero.body.y.toFixed(0)}, belt top ${top})`);
    const h0 = hero.body.x, c0 = crate.x, e0 = enemy.body.x;
    runWorld(world, {}, 30);
    assert(near(hero.body.x - h0, 72, 8), `expected the hero carried about 72 px in half a second, got ${(hero.body.x - h0).toFixed(0)}`);
    assert(enemy.body.x > e0 + 40, `the enemy was not carried (${(enemy.body.x - e0).toFixed(0)} px)`);
    assert(crate.x > c0 + 20, `the crate was not carried (${(crate.x - c0).toFixed(0)} px)`);
    // Trampoline.
    hero.placeAt(12.5 * TILE, top - 4);
    let highest = top;
    runWorld(world, {}, 120, () => { highest = Math.min(highest, hero.body.y); });
    assert(top - highest > 200, `the trampoline threw the hero only ${(top - highest).toFixed(0)} px up`);
  }],
  ['a trapdoor is a floor until its signal comes on, then it and whoever is on it fall', () => {
    const map = ['S........', '.........', '.........', '###...###', '.........', '.........', '#########'];
    const world = scene(map, [{ type: 'object', id: 'crate', col: 4, row: 2, physical: true }], { physics: { trapdoors: [{ col: 3, row: 3, cols: 3, signal: 1 }] } }), hero = world.hero, crate = crateOf(world);
    hero.placeAt(3.5 * TILE, 3 * TILE);
    runWorld(world, {}, 60);
    assert(hero.body.grounded && near(hero.body.y, 3 * TILE, 1) && crate.y < 3 * TILE + 2, 'the trapdoor did not hold the hero and the crate up');
    world.physics.setSignal(1);
    const fell = count(world, 'trapdoor', 120);
    assert(fell === 1 && world.physics.trapdoors[0].open, 'the trapdoor did not open on its signal');
    assert(near(hero.body.y, 6 * TILE, 1) && crate.y > 5 * TILE, `the hero and the crate did not fall through (hero y ${hero.body.y.toFixed(0)}, crate ${crate.y.toFixed(0)})`);
    assert(world.physics.trapdoors[0].at.y > 3 * TILE + 60, `the trapdoor itself did not fall (it is at y ${world.physics.trapdoors[0].at.y.toFixed(0)})`);
  }],
  ['a lift goes there and back and carries the hero up; one that waits for a signal waits', () => {
    const map = ['S........', '.........', '.........', '.........', '.........', '.........', '#########'];
    const world = scene(map, [], { physics: { lifts: [{ col: 3, row: 5, to: { col: 3, row: 2 }, speed: 120 }, { col: 6, row: 5, to: { col: 6, row: 2 }, signal: 3 }] } }), hero = world.hero;
    const [lift, waiting] = world.physics.lifts;
    hero.placeAt(3.5 * TILE, lift.top.t);
    let highest = hero.body.y, onIt = 0, lowestAfter = 0, reached = false;
    runWorld(world, {}, 420, () => {
      highest = Math.min(highest, hero.body.y);
      if (near(hero.body.y, lift.top.t, 2)) onIt++;
      if (hero.body.y < 2 * TILE + 30) reached = true;
      if (reached) lowestAfter = Math.max(lowestAfter, hero.body.y);
    });
    assert(reached, `the lift did not carry the hero up three tiles (highest ${(5 * TILE - highest).toFixed(0)} px up)`);
    assert(onIt > 400, `the hero did not stay on the lift (${onIt} of 420 steps)`);
    assert(lowestAfter > 2 * TILE + 120, 'the lift did not come back down');
    assert(near(waiting.top.t, 5 * TILE, 3), 'the waiting lift moved before its signal');
    world.physics.setSignal(3);
    runWorld(world, {}, 120);
    assert(waiting.top.t < 5 * TILE - 40, 'the waiting lift did not start on its signal');
  }],
  ['a timer turns its signal on after its time; fog hides the hero from an enemy; a heater melts ice and a cold level keeps it', () => {
    const timed = scene(OPEN, [], { physics: { timers: [{ seconds: 2, signal: 1 }] } });
    runWorld(timed, {}, 100);
    assert(!timed.physics.signals[1], 'the timer went off early');
    runWorld(timed, {}, 30);
    assert(timed.physics.signals[1], 'the timer did not go off');
    const foggy = scene(OPEN, [{ type: 'enemy', id: 'dummy', col: 8, row: 3 }], { physics: { fog: [{ col: 5, row: 2, cols: 2, rows: 2 }] }, enemy: fakeEnemy({}, STILL) });
    foggy.hero.placeAt(4.6 * TILE, 4 * TILE);
    const enemy = foggy.enemies[0];
    assert(!enemy.canSee(foggy.level, foggy.hero, foggy.physics) && enemy.canSee(foggy.level, foggy.hero, null), 'the enemy saw through the fog');
    foggy.hero.placeAt(7.5 * TILE, 4 * TILE);
    assert(enemy.canSee(foggy.level, foggy.hero, foggy.physics), 'the enemy cannot see a hero on its own side of the fog');
    const ice = (physics) => {
      const world = scene(OPEN, [{ type: 'object', id: 'crate', col: 6, row: 3, physical: true, material: 'ice' }], { physics });
      world.hero.placeAt(1 * TILE, 4 * TILE);
      const crate = crateOf(world), h0 = crate.thing.hh;
      runWorld(world, {}, 60 * 20, w => { w.events.length = 0; });
      return crate.gone ? 0 : crate.thing.hh / h0;
    };
    const room = ice({}), heated = ice({ heaters: [{ col: 7, row: 3 }] }), cold = ice({ temperature: 20 });
    assert(cold === 1, `ice melted in a freezing level (${cold.toFixed(2)} left)`);
    assert(room < 1 && heated < room, `expected ice to melt at room warmth and faster by a heater, got ${room.toFixed(2)} and ${heated.toFixed(2)} left`);
  }],
);

// ------------------------ launchers, pulleys, drifting fog, and more on ropes and trampolines
const HOOKED = ['S...............', '....########....', '................', '................', '................', '................', '################'];

tests.push(
  ['a launcher throws the hero up, or up and across; a trampoline throws an enemy too', () => {
    const world = scene(TALL, [{ type: 'enemy', id: 'dummy', col: 12, row: 5 }], { physics: { launchers: [{ col: 3, row: 5 }, { col: 6, row: 5, dir: 'right' }], trampolines: [{ col: 12, row: 5 }] }, enemy: fakeEnemy({}, STILL) });
    const hero = world.hero, top = 6 * TILE - 14, enemy = world.enemies[0];
    enemy.body.y = top - 6; enemy.body.grounded = false;
    let enemyTop = top;
    runWorld(world, {}, 60, () => { enemyTop = Math.min(enemyTop, enemy.body.y); });
    assert(top - enemyTop > 100, `the trampoline threw the enemy only ${(top - enemyTop).toFixed(0)} px up`);
    hero.placeAt(3.5 * TILE, top - 4);
    let highest = top;
    runWorld(world, {}, 120, () => { highest = Math.min(highest, hero.body.y); });
    assert(top - highest > 280 && Math.abs(hero.body.x - 3.5 * TILE) < 6, `the launcher threw the hero ${(top - highest).toFixed(0)} px up, ${(hero.body.x - 3.5 * TILE).toFixed(0)} across`);
    hero.placeAt(6.5 * TILE, top - 4);
    highest = top;
    let furthest = hero.body.x, landed = -1;
    runWorld(world, {}, 150, (w, i) => { highest = Math.min(highest, hero.body.y); furthest = Math.max(furthest, hero.body.x); if (landed < 0 && i > 20 && hero.body.grounded) landed = hero.body.x; });
    assert(top - highest > 150 && landed > 8.5 * TILE, `the sideways launcher threw the hero ${(top - highest).toFixed(0)} px up and it landed at x ${landed.toFixed(0)} (from ${(6.5 * TILE).toFixed(0)})`);
  }],
  ['over a pulley, the heavier of two crates goes down and the lighter goes up', () => {
    const map = ['S...............', '................', '................', '................', '................', '................', '################'];
    const things = [
      { type: 'object', id: 'crate', col: 6, row: 3, physical: true, material: 'stone', name: 'weight', pulley: { with: 'load', wheel: { col: 7, row: 0 } } },
      { type: 'object', id: 'crate', col: 8, row: 3, physical: true, name: 'load' },
    ];
    const world = scene(map, things), stone = crateOf(world, 0), wood = crateOf(world, 1);
    world.hero.placeAt(1 * TILE, 6 * TILE);
    const s0 = stone.y, w0 = wood.y;
    assert(stone.thing.hung?.by === 'pulley' && wood.thing.hung?.by === 'pulley', 'the crates are not joined over the pulley');
    runWorld(world, {}, 240);
    assert(stone.y > s0 + 60, `the stone crate did not go down (${(stone.y - s0).toFixed(0)} px)`);
    assert(wood.y < w0 - 60, `the wooden crate did not go up (${(w0 - wood.y).toFixed(0)} px)`);
    // (The ropes slant to the wheel, so the two do not move by exactly the same amount.)
    assert(near((stone.y - s0) + (wood.y - w0), 0, 40), `the rope changed length (${(stone.y - s0).toFixed(0)} down, ${(w0 - wood.y).toFixed(0)} up)`);
  }],
  ['fog drifts with the wind, and stays put in still air', () => {
    const drift = (wind) => {
      const world = scene(OPEN, [], { physics: { wind, fog: [{ col: 5, row: 2, cols: 2, rows: 2 }] } });
      runWorld(world, {}, 120);
      return world.physics.clouds[0].rect.l - 5 * TILE;
    };
    assert(drift(0) === 0, 'fog moved in still air');
    const blown = drift(4);
    assert(near(blown, 4 * 72 * 0.2 * 2, 4), `expected the fog blown about 115 px in two seconds, got ${blown.toFixed(0)}`);
  }],
  ['a hero on a rope can attack, and can climb a spring as it does a rope', () => {
    const hero0 = fighter();
    const level = mapLevel(HOOKED);
    level.doc.physics = {};
    level.doc.entities = [{ type: 'object', id: 'crate', col: 8, row: 4, physical: true, material: 'stone', hang: { by: 'rope', col: 8, row: 1 } }, { type: 'object', id: 'crate', col: 12, row: 4, physical: true, material: 'stone', hang: { by: 'spring', col: 11, row: 1 } }];
    const world = new World(level, hero0, QUIET, { ...OBJECTS, 'enemy/dummy': fakeEnemy() }), hero = world.hero;
    hero.placeAt(1 * TILE, 6 * TILE);
    runWorld(world, {}, 60);
    const crate = crateOf(world, 0);
    hero.placeAt(crate.x, crate.rect().t - 20 + hero.body.h);
    runWorld(world, { vertical: -1 }, 20);
    assert(hero.rope, 'the hero is not on the rope');
    // attack1 is a melee swing that normally needs the ground; attack2 is a shot.
    runWorld(world, i => ({ attack1: i === 0 }), 5);
    assert(hero.action?.slot === 'attack1' && hero.rope, `the hero could not swing from the rope (${hero.action?.slot})`);
    runWorld(world, {}, 90);
    const shots = world.projectiles.length;
    runWorld(world, i => ({ attack2: i === 0 }), 40);
    assert(world.projectiles.length > shots || hero.mp < hero.maxMp, 'the hero could not shoot from the rope');
    assert(hero.rope, 'attacking made the hero let go');
    // The spring.
    runWorld(world, i => ({ jumpPressed: i === 0, dir: -1 }), 90);
    const sprung = crateOf(world, 1), end = world.physics.ropeEnd(sprung.thing), hook = sprung.thing.hung;
    hero.placeAt((end.x + hook.x) / 2, (end.y + hook.y) / 2 + hero.body.h * 0.7);
    hero.ropeRest = 0;
    runWorld(world, { vertical: -1 }, 5);
    assert(hero.rope?.thing === sprung.thing, 'the hero did not take hold of the spring');
  }],
  ['a chasing enemy climbs a rope after a hero who is up it, and lets go when the hero is gone', () => {
    const world = scene(HOOKED, [{ type: 'object', id: 'crate', col: 8, row: 5, physical: true, material: 'stone', hang: { by: 'rope', col: 8, row: 1 } }, { type: 'enemy', id: 'dummy', col: 10, row: 5 }]);
    const hero = world.hero, enemy = world.enemies[0], crate = crateOf(world);
    hero.placeAt(1 * TILE, 6 * TILE);
    runWorld(world, {}, 30);
    // The hero, high up the rope.
    hero.placeAt(crate.x, 2 * TILE + 60 + hero.body.h * 0.7);
    runWorld(world, { vertical: -1 }, 5);
    assert(hero.rope, 'the test is wrong: the hero is not on the rope');
    let climbed = false, highest = enemy.body.y;
    runWorld(world, i => { enemy.alert = 5; return { vertical: -1 }; }, 420, () => { if (enemy.climb) climbed = true; highest = Math.min(highest, enemy.body.y); hero.hp = hero.maxHp; hero.invulnerable = 1; });
    assert(climbed, `the enemy did not take hold of the rope (it got to x ${enemy.body.x.toFixed(0)}, the rope is at ${crate.x.toFixed(0)}; rope bottom y ${crate.rect().t.toFixed(0)}, its head ${(enemy.body.y - enemy.body.h).toFixed(0)})`);
    assert(highest < 6 * TILE - 60, `the enemy did not climb (${(6 * TILE - highest).toFixed(0)} px up)`);
    // The hero drops off to the side and walks away: the enemy lets go and lands.
    runWorld(world, i => ({ jumpPressed: i === 0, dir: -1 }), 40);
    runWorld(world, { dir: -1 }, 200);
    assert(!enemy.climb && enemy.body.grounded, 'the enemy stayed on the rope with nobody up it');
  }],
);
