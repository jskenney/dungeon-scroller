// The simulation: one level, the hero, enemies and projectiles, advanced in
// fixed steps. Nothing here draws or reads the keyboard.

import { Hero } from './hero.js';
import { Enemy } from './enemy.js';
import { Boss } from './boss.js';
import { WorldObject } from './object.js';
import { Npc } from './npc.js';
import { overlap } from './actor.js';
import { makeRng } from '../level/random.js';
import { TILE } from '../level/level.js';
import { clipLength } from '../assets/animation.js';
import { WATER_WAVE } from './projectile.js';
import { PhysicsBridge, materialOf, PIN_WEIGHT } from './physicsBridge.js';

export const NO_INTENTS = Object.freeze({
  dir: 0, vertical: 0, run: false, jumpHeld: false, jumpPressed: false, down: false,
  attack1: false, attack2: false, attack3: false, teleport: false, fly: false, interact: false,
});

/** What drowning takes off the hero each second once its breath has gone, and what fire takes off anyone in it every half second. */
const DROWN_LOSS = 4;
const BURN = 6;
const WAKE_DISTANCE = 1500;      // enemies farther than this from the hero stand still
const RESPAWN_DELAY = 1.6;       // seconds the death pose shows before the hero returns

export class World {
  /**
   * @param {import('../level/level.js').Level} level
   * @param {object} heroEntity  sheet entity with `gameplay`
   * @param {object} config      site configuration
   * @param {Record<string, object>} [entities]  sheet entities by "kind/id", for things the level places
   */
  constructor(level, heroEntity, config, entities = {}, goods = {}) {
    this.level = level;
    this.config = config;
    this.step = 1 / (config.physics?.tickRate ?? 60);
    this.accumulator = 0;
    this.tick = 0;
    // Enemy choices use their own seeded source, so a level plays the same way each time.
    const rng = makeRng(`${level.id}:${level.doc.generator?.seed ?? ''}`);
    this.random = rng.next;
    this.hero = new Hero(heroEntity, config);
    this.checkpoint = { ...level.spawn };
    this.hero.placeAt(this.checkpoint.x, this.checkpoint.y);
    /** @type {Enemy[]} */
    this.enemies = [];
    this.projectiles = [];
    this.events = [];
    this.over = false;             // true when the last life is lost
    this.entities = entities;
    /** @type {WorldObject[]} */
    this.objects = [];
    /** Gates: solid until opened by a lever or a key. {id, rect, open, locked, col, row, height} */
    this.gates = [];
    /** @type {Npc[]} */
    this.npcs = [];
    /** What merchants sell, from data/npcs.json. */
    this.goods = goods;
    this.shop = null;              // the merchant whose shop is open; the world waits while it is
    this.minigame = null;          // the object whose mini-game is open; the world waits while it is
    this.prompt = null;            // the object or NPC the interact key would use right now
    this.complete = false;         // true once the goal has been reached
    this.deaths = 0;
    /** Real physics for the things in the level, where the level asks for it (`"physics": {…}`); otherwise null. */
    this.physics = level.doc.physics ? new PhysicsBridge(level, level.doc.physics === true ? {} : level.doc.physics) : null;
    // Each thing a level places remembers its position in the level's list, so a saved game can name it.
    for (const [slot, placed] of (level.doc.entities ?? []).entries()) {
      const x = (placed.col + 0.5) * TILE, y = (placed.row + 1) * TILE;
      if (placed.type === 'enemy') {
        const entity = entities[`enemy/${placed.id}`];
        if (entity?.gameplay) this.enemies.push(Object.assign(new Enemy(entity, config, x, y), { slot }));
      } else if (placed.type === 'boss') {
        const entity = entities[`boss/${placed.id}`];
        if (entity?.gameplay) this.enemies.push(Object.assign(new Boss(entity, config, x, y), { slot }));
      } else if (placed.type === 'npc') {
        const entity = entities[`npc/${placed.id}`];
        if (entity?.gameplay) this.npcs.push(new Npc(entity, x, y));
      } else if (placed.type === 'object') {
        const object = this.addObject(placed.id, x, y, placed);
        if (object) object.slot = slot;
      } else if (placed.type === 'gate') {
        const height = placed.height ?? 2;
        const rect = { l: placed.col * TILE + 32, t: placed.row * TILE, r: (placed.col + 1) * TILE - 32, b: (placed.row + height) * TILE, kind: 'solid' };
        this.gates.push({ id: placed.id, rect, open: false, locked: Boolean(placed.locked), col: placed.col, row: placed.row, height,
          block: this.physics?.addBlock(rect) ?? null });
        level.dynamic.push(rect);
        // A gate may wait for a signal instead of a lever or a key.
        if (Number.isInteger(placed.signal)) this.gates[this.gates.length - 1].signal = placed.signal;
      }
    }
    // Everything the level starts with is in: the engine can be made.
    this.physics?.start();
  }

  /**
   * Where the level has got to, as plain data that can be stored: the hero,
   * which enemies are left and their health, what has been opened, taken or
   * broken, and loot lying about. Things in mid-air or mid-swing are not kept:
   * shots vanish and everyone is found standing where they were.
   */
  snapshot() {
    const hero = this.hero, b = hero.body, round = v => Math.round(v * 100) / 100;
    return {
      tick: this.tick, deaths: this.deaths, checkpoint: { ...this.checkpoint },
      hero: { x: round(b.x), y: round(b.y), facing: hero.facing, hp: round(hero.hp), mp: round(hero.mp), gold: hero.gold, keys: hero.keys,
        score: hero.score, lives: hero.lives, upgrades: { ...hero.upgrades }, bonus: { ...hero.bonus }, wins: { ...hero.wins },
        boosts: hero.boosts.map(boost => ({ ...boost })) },
      enemies: this.enemies.filter(e => !e.dead && !e.gone && e.slot != null).map(e => ({ slot: e.slot, x: round(e.body.x), y: round(e.body.y),
        hp: round(e.hp), facing: e.facing, ...(e.boss && { phase: e.phase }) })),
      objects: this.objects.filter(o => o.slot != null && !o.gone && o.state !== 'vanishing').map(o => ({ slot: o.slot,
        used: o.state === 'used', locked: o.locked, cooldown: round(o.cooldown), ...(o.thing && { at: this.physics.placeOf(o) }) })),
      loose: this.objects.filter(o => o.slot == null && !o.gone && o.state === 'idle').map(o => ({ id: o.typeId, x: round(o.x), y: round(o.y) })),
      gates: this.gates.map(gate => gate.open),
      signals: this.physics ? [...this.physics.latched] : undefined,
    };
  }

  /** Put a freshly built world of the same level back to how snapshot() found it. */
  restore(snap) {
    const hero = this.hero, h = snap.hero;
    Object.assign(hero, { gold: h.gold, keys: h.keys, score: h.score, lives: h.lives, upgrades: { ...h.upgrades }, bonus: { ...h.bonus },
      wins: h.wins ? { ...h.wins } : hero.wins, facing: h.facing });   // (a save from before wins were counted keeps the hero's own)
    hero.applyUpgrades(this.goods);
    hero.hp = Math.min(hero.maxHp, h.hp); hero.mp = Math.min(hero.maxMp, h.mp);
    hero.boosts = (h.boosts ?? []).map(boost => ({ ...boost }));
    hero.placeAt(h.x, h.y);
    hero.invulnerable = 1.5;                 // a moment to take stock before anything can hurt
    this.checkpoint = { ...snap.checkpoint };
    this.tick = snap.tick; this.deaths = snap.deaths;
    const left = new Map(snap.enemies.map(e => [e.slot, e]));
    this.enemies = this.enemies.filter(e => left.has(e.slot));
    for (const enemy of this.enemies) {
      const e = left.get(enemy.slot);
      Object.assign(enemy.body, { x: e.x, y: e.y, vx: 0, vy: 0 });
      enemy.prev = { ...enemy.prev, x: e.x, y: e.y };
      enemy.hp = Math.min(enemy.maxHp, e.hp); enemy.facing = e.facing;
      if (enemy.boss) enemy.phase = e.phase ?? 0;
    }
    const kept = new Map(snap.objects.map(o => [o.slot, o]));
    for (const object of this.objects) {
      const o = kept.get(object.slot);
      if (!o) { if (object.solid) this.unblock(object.solid); if (object.thing) this.physics.remove(object); continue; }
      object.locked = o.locked; object.cooldown = o.cooldown ?? 0;
      if (o.at && object.thing) this.physics.place(object, o.at, object.material);
      if (o.used) { object.state = 'used'; object.t = 0; }
    }
    this.objects = this.objects.filter(object => kept.has(object.slot));
    for (const item of snap.loose ?? []) this.addObject(item.id, item.x, item.y);
    this.gates.forEach((gate, i) => {
      if (!snap.gates?.[i] || gate.open) return;
      gate.open = true; this.unblock(gate.rect);
      if (gate.block) { this.physics.removeBlock(gate.block); gate.block = null; }
    });
    for (const [i, on] of (snap.signals ?? []).entries()) if (on) this.physics?.setSignal(i);
    this.projectiles = []; this.events = [];
  }

  /** The living boss, if the level has one. */
  get boss() { return this.enemies.find(e => e.boss && !e.dead) ?? null; }

  /**
   * The boss arena: entering it wakes the boss and shuts the way back;
   * it opens again when the boss falls or the hero has to start over.
   */
  updateArena() {
    const region = (this.level.doc.regions ?? []).find(r => r.type === 'boss_arena');
    const boss = this.boss;
    if (!region) { if (boss) boss.awake = true; return; }
    this.arena ??= { left: region.col * TILE, right: (region.col + region.cols) * TILE, locked: false, wall: null };
    const arena = this.arena, hero = this.hero;
    if (!arena.locked && boss && !hero.dead && hero.body.x > arena.left + 72 && hero.body.x < arena.right) {
      arena.locked = true;
      arena.wall = { l: arena.left - 24, t: -2000, r: arena.left, b: this.level.height + 400, kind: 'solid' };
      this.level.dynamic.push(arena.wall);
      boss.awake = true;
      this.events.push({ type: 'bossFight', actor: boss, id: boss.entity.id });
    } else if (arena.locked && !boss) {
      this.openArena();
      this.events.push({ type: 'bossDefeated' });
    }
  }

  openArena() {
    const arena = this.arena;
    if (!arena?.locked) return;
    arena.locked = false;
    this.unblock(arena.wall);
    arena.wall = null;
  }

  /** Seconds played. */
  get time() { return this.tick * this.step; }

  addObject(id, x, y, placed = {}) {
    const entity = this.entities[`object/${id}`];
    if (!entity?.gameplay) return null;
    const object = new WorldObject(entity, x, y, placed);
    object.typeId = id;                      // the name it was made from, for saved games
    if (this.physics && placed.physical) {
      // The physics moves it: it falls, can be pushed and stood on, and floats if it is light enough.
      object.material = materialOf(object, placed);
      object.name = placed.name ?? null;     // for another thing to be joined to it over a pulley
      this.physics.add(object, object.material, placed.hang ?? null, placed.pulley ?? null);
    } else if (object.g.solid) {
      object.solid = { ...object.rect(), kind: 'solid' };
      this.level.dynamic.push(object.solid);
    }
    this.objects.push(object);
    return object;
  }

  /** Stop an object or gate from blocking movement. */
  unblock(rect) {
    const i = this.level.dynamic.indexOf(rect);
    if (i >= 0) this.level.dynamic.splice(i, 1);
  }

  openGate(gate) {
    if (gate.open) return;
    gate.open = true;
    this.unblock(gate.rect);
    if (gate.block) { this.physics.removeBlock(gate.block); gate.block = null; }
    this.events.push({ type: 'gateOpened', x: (gate.rect.l + gate.rect.r) / 2, y: gate.rect.t });
  }

  /** Drop loot at a spot: [{object, chance, count}] with count a number or [min, max]. */
  dropLoot(loot, x, y) {
    const more = this.config.difficulty?.loot ?? 1;
    let n = 0;
    for (const item of loot ?? []) {
      if (this.random() > (item.chance ?? 1) * more) continue;
      const [min, max] = Array.isArray(item.count) ? item.count : [item.count ?? 1, item.count ?? 1];
      const count = min + Math.floor(this.random() * (max - min + 1));
      for (let i = 0; i < count; i++) {
        this.addObject(item.object, x + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 18, y, { wait: 0.35 });
        n++;
      }
    }
  }

  /** Give the hero what a pickup, flag or shrine offers. */
  give(gives = {}, at) {
    const hero = this.hero;
    if (gives.hp) hero.hp = Math.min(hero.maxHp, hero.hp + gives.hp);
    if (gives.hpFraction) hero.hp = Math.min(hero.maxHp, Math.max(hero.hp, hero.maxHp * gives.hpFraction));
    if (gives.mp) hero.mp = Math.min(hero.maxMp, hero.mp + gives.mp);
    if (gives.mpFraction) hero.mp = Math.min(hero.maxMp, Math.max(hero.mp, hero.maxMp * gives.mpFraction));
    if (gives.gold) hero.gold += gives.gold;
    if (gives.score) hero.score += gives.score;
    if (gives.keys) hero.keys += gives.keys;
    // A lasting rise in the most health or MP the hero can have; the extra arrives filled.
    if (gives.maxHp || gives.maxMp) {
      hero.bonus.maxHp = (hero.bonus.maxHp ?? 0) + (gives.maxHp ?? 0);
      hero.bonus.maxMp = (hero.bonus.maxMp ?? 0) + (gives.maxMp ?? 0);
      hero.applyUpgrades(this.goods);
    }
    // A boost: one fixed, or one chosen by chance from a list.
    let boost = gives.boost ?? null;
    if (gives.boostOneOf?.length) boost = gives.boostOneOf[Math.floor(this.random() * gives.boostOneOf.length)];
    if (gives.buff) boost = { stat: 'damage', factor: gives.buff.damage ?? 1, duration: gives.buff.duration };   // older spelling
    if (boost) hero.addBoost(boost);
    this.events.push({ type: 'gave', gives, boost, x: at.x, y: at.rect().t });
  }

  /** What one of a merchant's goods costs this hero now, and whether it can still be bought. */
  priceOf(goodId) {
    const good = this.goods[goodId];
    if (!good) return null;
    if (good.kind !== 'upgrade') return { price: good.price, level: 0, maxed: false };
    const level = this.hero.upgrades[goodId] ?? 0;
    return { price: Math.round(good.price * (good.priceGrowth ?? 1) ** level), level, maxed: level >= (good.maxLevel ?? 1) };
  }

  /**
   * Buy one of a merchant's goods.
   * @returns {'bought'|'poor'|'maxed'|'unavailable'}
   */
  buy(npc, goodId) {
    const hero = this.hero, good = this.goods[goodId];
    if (!good || !npc.g.stock?.includes(goodId)) return 'unavailable';
    const { price, maxed } = this.priceOf(goodId);
    if (maxed) return 'maxed';
    if (hero.gold < price) { this.events.push({ type: 'cannotAfford', actor: npc, x: npc.x, y: npc.y }); return 'poor'; }
    hero.gold -= price;
    if (good.kind === 'upgrade') {
      hero.upgrades[goodId] = (hero.upgrades[goodId] ?? 0) + 1;
      hero.applyUpgrades(this.goods);
    } else {
      this.give(good.gives, npc);
    }
    npc.gesture('sell');
    this.events.push({ type: 'bought', actor: npc, good: goodId, x: npc.x, y: npc.y });
    return 'bought';
  }

  /** Open or close a merchant's shop. Everything but the NPCs waits while it is open. */
  openShop(npc) { this.shop = npc; }
  closeShop() { this.shop = null; }

  /** Sit down at a mini-game object. Everything but the NPCs waits while it is open. */
  openMinigame(object) { this.minigame = object; }
  /** Leave it. The object goes back to how it was, so it can be played again. */
  closeMinigame() {
    const object = this.minigame;
    this.minigame = null;
    if (object && object.state === 'used') { object.state = 'idle'; object.t = 0; }
  }
  /**
   * What the next win at a mini-game object is worth to this hero. Each win of
   * the same game is worth less than the one before: the amounts in the
   * object's `reward` are multiplied by `rewardDecay` once for every earlier
   * win, and never fall below `rewardFloor`. Boosts and keys are not scaled.
   * @param {number} [wins]  how many earlier wins to reckon with; the hero's own count unless given
   * @returns {object | null} in the same words as an object's `gives`
   */
  minigameReward(object, wins = this.hero.wins[object?.g.game] ?? 0) {
    const reward = object?.g.reward;
    if (!reward) return null;
    const rules = this.config.rules ?? {};
    const decay = object.g.rewardDecay ?? rules.minigameRewardDecay ?? 0.5, floor = object.g.rewardFloor ?? rules.minigameRewardFloor ?? 1;
    const scaled = { ...reward };
    for (const key of ['maxHp', 'maxMp', 'hp', 'mp', 'gold', 'score']) {
      if (reward[key] > 0) scaled[key] = Math.max(Math.min(floor, reward[key]), Math.round(reward[key] * decay ** wins));
    }
    return scaled;
  }
  /** A game at the open mini-game object was won: hand over what it is worth now, and count the win. */
  winMinigame() {
    const object = this.minigame, reward = this.minigameReward(object);
    if (!object) return null;
    this.hero.wins[object.g.game] = (this.hero.wins[object.g.game] ?? 0) + 1;
    if (reward) this.give(reward, object);
    return reward;
  }

  /** Start using an object: pick it up, open it, pull it, light it. */
  useObject(object) {
    const hero = this.hero, kind = object.g.behaviour;
    if (kind === 'container' && object.locked) {
      if (hero.keys < 1) { this.events.push({ type: 'locked', x: object.x, y: object.rect().t }); return; }
      hero.keys--; object.locked = false;
    }
    object.begin();
    // Sitting down to a mini-game takes a moment; the hero stays put for it, so the game does not open after they have walked off.
    if (kind === 'minigame') { hero.busy = clipLength(object.entity.animations.interact) / 1000 + 0.05; hero.body.vx = 0; }
    this.events.push({ type: 'used', behaviour: kind, id: object.entity.id, x: object.x, y: object.y });
    if (kind === 'pickup') this.give(object.g.gives, object);
    else if (kind === 'checkpoint') {
      this.checkpoint = { x: object.x, y: object.y };
      this.give(object.g.gives, object);
      this.events.push({ type: 'checkpoint', x: object.x, y: object.rect().t });
    } else if (kind === 'shrine') {
      this.give(object.g.gives, object);
      object.cooldown = object.g.cooldown ?? 30;
    } else if (kind === 'goal') {
      this.give(object.g.gives, object);
      this.complete = true;
      this.events.push({ type: 'levelComplete' });
    } else if (kind === 'breakable' && object.solid) {
      // (a mini-game object needs nothing here: it opens when its interaction finishes)
      this.unblock(object.solid);
      object.solid = null;
    }
  }

  /** Called by an object when its use animation ends. */
  objectFinished(object) {
    const kind = object.g.behaviour;
    if (kind === 'container' || kind === 'breakable') {
      this.dropLoot(object.loot, object.x, object.y);
    } else if (kind === 'switch') {
      for (const gate of this.gates) if (gate.id === object.link) this.openGate(gate);
      // A lever may turn a signal on as well, for the fans, taps, magnets, gears and gates that wait for it.
      if (object.signal !== null) this.physics?.setSignal(object.signal);
    } else if (kind === 'minigame') {
      // A hero who was knocked away or struck down while sitting down does not get the game; the object is ready again.
      if (this.hero.dead || !overlap(this.hero.bodyRect(), object.rect(24))) { object.abandoned = true; return; }
      // The object now holds its last pose; the game opens the mini-game it names.
      this.events.push({ type: 'minigame', game: object.g.game, built: Boolean(object.g.built), object, x: object.x, y: object.rect().t });
    }
  }

  /**
   * What an area ability of an element does to a level with physics, on top of its damage.
   * fire: sets alight everything in the area that can burn. water: throws a wave of loose water
   * forwards through it. wind: blows everything in it away. earth: throws everything in it into the air.
   */
  castElement(element, area, facing, damage) {
    const physics = this.physics, things = physics.thingsIn(area);
    if (element === 'fire') {
      physics.relight(area);
      for (const thing of things) physics.kindle(thing);
    } else if (element === 'water') {
      const x = facing > 0 ? area.l + 10 : area.r - 10;
      physics.spray(x, (area.t + area.b) / 2, facing * 260, -60, WATER_WAVE);
    } else if (element === 'wind') {
      // Wind fans flames: if there is fire in the area, everything in it that can burn catches. It also sends loose water flying.
      const fanned = physics.inFlames(area);
      for (const thing of things) { if (fanned) physics.kindle(thing); physics.knock(thing, thing.last.x, thing.last.y, facing, -0.25, damage * 3); }
      physics.gust((area.l + area.r) / 2, (area.t + area.b) / 2, Math.max(area.r - area.l, area.b - area.t) * 0.75, facing * 420, -120);
    } else if (element === 'earth') {
      for (const thing of things) physics.knock(thing, thing.last.x, thing.last.y, facing * 0.3, -1, damage * 2.5);
    }
    this.events.push({ type: 'element', element, x: (area.l + area.r) / 2, y: (area.t + area.b) / 2 });
  }

  /** Break anything breakable inside an attack's area. `struck` remembers what one attack already hit. */
  hitObjects(area, struck, source = null, element = null) {
    // Fire, wind and earth work on a physical thing by burning, blowing or throwing it, and do not break it open.
    const spares = element === 'fire' || element === 'wind' || element === 'earth';
    for (const object of this.objects) {
      if (struck.has(object) || !overlap(area, object.rect())) continue;
      if (spares && object.thing) continue;
      if (!object.ready('attack')) {
        // A swing at a physical thing that does not break knocks it, forwards and a little up.
        if (object.thing && source && object.state === 'idle') { struck.add(object); this.physics.knock(object.thing, object.thing.last.x, object.thing.last.y, source.facing ?? 1, -0.4, source.damage ?? 0); }
        continue;
      }
      struck.add(object);
      this.useObject(object);
    }
  }

  /**
   * Advance by real time, in whole fixed steps.
   * @param {number} seconds  time since the last call
   * @param {(firstStep: boolean) => object} readIntents  called once per step; presses
   *        should be reported only when firstStep is true so they are not counted twice
   * @returns {number} how many steps ran
   */
  advance(seconds, readIntents) {
    this.accumulator = Math.min(this.accumulator + seconds, this.step * 5);   // never spiral after a stall
    let steps = 0;
    while (this.accumulator >= this.step) {
      this.stepOnce(readIntents(steps === 0));
      this.accumulator -= this.step;
      steps++;
    }
    return steps;
  }

  /** Fraction of a step that has elapsed since the last one; used to draw smoothly. */
  get alpha() { return this.accumulator / this.step; }

  stepOnce(intents) {
    const hero = this.hero, dt = this.step;
    if (this.shop || this.minigame) {     // shopping or playing a mini-game: the world holds still
      for (const npc of this.npcs) npc.update(this, dt);
      return;
    }
    hero.update(intents, this, dt);
    this.events.push(...hero.events.splice(0));
    if (this.physics) {
      // A thing that is breaking up or has gone is no longer the physics' to move.
      // Enemies' feet, for the pressure plates; and gates that wait for a signal open when it comes on.
      for (const enemy of this.enemies) if (!enemy.dead && !enemy.hover && enemy.body.grounded) this.physics.standers.push({ x: enemy.body.x, y: enemy.body.y });
      for (const gate of this.gates) if (!gate.open && gate.signal !== undefined && this.physics.signals[gate.signal]) this.openGate(gate);
      for (const object of this.objects) if (object.thing && (object.gone || object.state === 'vanishing' || (object.state === 'using' && object.g.behaviour === 'breakable'))) this.physics.remove(object);
      this.physics.step(hero, dt);
      this.events.push(...this.physics.events);
      // Enemies standing on things are carried by them and weigh on them.
      for (const enemy of this.enemies) enemy.onThing = !enemy.dead && !enemy.hover && this.physics.ride(enemy.body) !== null;
    }

    this.updateArena();
    for (const enemy of this.enemies) {
      if (Math.abs(enemy.body.x - hero.body.x) > WAKE_DISTANCE && !enemy.dead && !enemy.boss) continue;
      enemy.update(this, dt);
    }
    if (this.physics) {
      // Out of breath under water: health goes slowly, with no knock, so that the hero can still swim up.
      if (!hero.dead && hero.breath <= 0 && this.tick % 60 === 0) {
        const lost = hero.drain(DROWN_LOSS);
        if (lost) this.events.push({ type: 'damage', team: 'hero', x: hero.body.x, y: hero.body.y - hero.body.h, amount: lost }, { type: 'drown', x: hero.body.x, y: hero.body.y - hero.body.h });
        if (hero.dead) this.events.push({ type: 'heroDied' });
      }
      // Fire burns whoever is in it, twice a second: a fire in the level, or a thing that has caught.
      if (this.physics.flames.length && this.tick % 30 === 0) {
        if (!hero.dead && this.physics.inFlames(hero.bodyRect())) { this.hurtHero(BURN, { x: hero.body.x }, {}, 0, 0); this.events.push({ type: 'scorch', x: hero.body.x, y: hero.body.y }); }
        for (const enemy of this.enemies) if (!enemy.dead && this.physics.inFlames(enemy.bodyRect())) { this.hurtEnemy(enemy, BURN, { x: enemy.body.x }); this.events.push({ type: 'scorch', x: enemy.body.x, y: enemy.body.y }); }
      }
    }
    // Pinned under something heavy: it hurts, twice a second, by the weight.
    if (this.physics && !hero.dead && this.physics.burden >= PIN_WEIGHT && this.tick % 30 === 0) {
      this.hurtHero(Math.round(this.physics.burden * 3), { x: hero.body.x }, {}, 0, 0);
      this.events.push({ type: 'crush', x: hero.body.x, y: hero.body.y - hero.body.h });
    }
    // A thing that lands on an enemy, or is flung into one, hurts it: the heavier and faster, the more.
    if (this.physics) {
      for (const c of this.physics.crushers()) {
        const hit = c.thing.hit ??= new Map();
        // The hero too, unless it is the one shoving the thing or standing on it.
        const onHero = !hero.dead && (c.thing.sinceShove ?? 99) > 2 && this.physics.standingOn !== c.thing && (hit.get(hero) ?? -1e9) <= this.tick - 36
            && overlap({ l: c.box.l - 4, t: c.box.t - 4, r: c.box.r + 4, b: c.box.b + 4 }, hero.bodyRect()) ? this.physics.impact(c, hero.body) : 0;
        if (onHero) {
          hit.set(hero, this.tick);
          this.hurtHero(onHero, { x: c.thing.last.x - Math.sign(c.vx || 1) }, {}, Math.min(320, 120 + Math.abs(c.vx)), c.vy > Math.abs(c.vx) ? 0 : 260);
          this.events.push({ type: 'crush', x: hero.body.x, y: hero.body.y - hero.body.h });
        }
        for (const enemy of this.enemies) {
          if (enemy.dead || (hit.get(enemy) ?? -1e9) > this.tick - 36 || !overlap(c.box, enemy.bodyRect()) ) continue;
          const damage = this.physics.impact(c, enemy.body);
          if (!damage) continue;
          hit.set(enemy, this.tick);
          this.hurtEnemy(enemy, damage, { x: c.thing.last.x - Math.sign(c.vx || 1) });
          this.events.push({ type: 'crush', x: enemy.body.x, y: enemy.body.y - enemy.body.h });
        }
      }
    }
    for (const p of this.projectiles) p.update(this, dt);

    // Objects: touch to take, the interact key to open or pull, a key to unlock a gate.
    this.prompt = null;
    if (!hero.dead) {
      const body = hero.bodyRect();
      for (const object of this.objects) {
        if (object.ready('touch') && overlap(body, object.rect())) this.useObject(object);
        else if (!this.prompt && object.ready('interact') && overlap(body, object.rect())) this.prompt = object;
      }
      for (const npc of this.npcs) {
        if (!this.prompt && overlap(body, npc.rect())) this.prompt = npc;
      }
      if (intents.interact && this.prompt?.isNpc) {
        const npc = this.prompt;
        if (npc.g.role === 'merchant') this.events.push({ type: 'shop', actor: npc });
        else { npc.gesture('wave'); this.events.push({ type: 'npcTalk', actor: npc, x: npc.x, y: npc.y }); }
      } else if (intents.interact && this.prompt) this.useObject(this.prompt);
      for (const gate of this.gates) {
        if (gate.open || !gate.locked) continue;
        const near = { l: gate.rect.l - 10, t: gate.rect.t, r: gate.rect.r + 10, b: gate.rect.b };
        if (!overlap(body, near)) continue;
        if (hero.keys > 0) { hero.keys--; this.openGate(gate); }
        else if (this.tick % 60 === 0) this.events.push({ type: 'locked', x: (gate.rect.l + gate.rect.r) / 2, y: gate.rect.t + 40 });
      }
    }
    for (const object of this.objects) object.update(this, dt);
    for (const npc of this.npcs) npc.update(this, dt);
    // The relic appears once no boss is left.
    if (!this.enemies.some(e => e.boss && !e.dead)) for (const object of this.objects) object.hidden = false;

    // Touching an enemy hurts a little and pushes the hero away.
    if (this.config.rules?.touchDamage !== false && !hero.dead && hero.invulnerable <= 0) {
      const body = hero.bodyRect();
      for (const enemy of this.enemies) {
        if (enemy.dead || !overlap(body, enemy.bodyRect())) continue;
        if (enemy.boss && !enemy.awake) continue;
        const amount = (enemy.g.stats.touchDamage ?? 0) * enemy.touchScale * (this.config.difficulty?.touchDamage ?? 1);
        if (amount > 0) { this.hurtHero(amount, enemy, {}, this.config.rules?.touchKnockback ?? 220); break; }
      }
    }

    this.enemies = this.enemies.filter(e => !e.gone);
    this.objects = this.objects.filter(o => !o.gone);
    this.projectiles = this.projectiles.filter(p => !p.gone);

    // Falling out of the bottom of the level, or dying, costs a life.
    if (this.complete) { /* the level is won; nothing more can go wrong */ }
    else if (!hero.dead && hero.body.y - hero.body.h > this.level.height + 200) this.respawn();
    else if (hero.dead && hero.deadTime > RESPAWN_DELAY && !this.over) this.respawn();
    this.tick++;
  }

  /** Damage whatever a projectile or burst touches on the other team. */
  strike(source, area, struck) {
    if (source.team === 'hero') {
      for (const enemy of this.enemies) {
        if (enemy.dead || struck.has(enemy) || !overlap(area, enemy.bodyRect())) continue;
        struck.add(enemy);
        this.hurtEnemy(enemy, source.damage, source, source.effect ?? {});
        if (!source.pierce) break;
      }
      if (!struck.size || source.pierce) this.hitObjects(area, struck, null, this.physics ? source.element : null);
    } else if (!this.hero.dead && !struck.has(this.hero) && overlap(area, this.hero.bodyRect())) {
      struck.add(this.hero);
      this.hurtHero(source.damage, source, source.effect ?? {});
    }
  }

  hurtEnemy(enemy, amount, source, effect = {}) {
    const from = source.body?.x ?? source.x ?? enemy.body.x;
    const direction = enemy.body.x >= from ? 1 : -1;
    const dealt = enemy.takeHit(amount, direction, effect ?? {});
    if (!dealt) return;
    this.events.push({ type: 'damage', team: 'enemy', actor: enemy, x: enemy.body.x, y: enemy.body.y - enemy.body.h, amount: dealt });
    if (enemy.dead) {
      this.hero.score += enemy.g.stats.score ?? 0;
      this.events.push({ type: 'kill', actor: enemy, id: enemy.entity.id, x: enemy.body.x, y: enemy.body.y });
      this.dropLoot(enemy.g.drops, enemy.body.x, enemy.body.y);
    }
  }

  hurtHero(amount, source, effect = {}, knockback = 220, lift = 260) {
    const hero = this.hero;
    const from = source.body?.x ?? source.x ?? hero.body.x;
    const direction = hero.body.x >= from ? 1 : -1;
    const dealt = hero.takeHit(amount, direction, effect ?? {}, knockback, lift);
    if (!dealt) return;
    this.events.push({ type: 'damage', team: 'hero', x: hero.body.x, y: hero.body.y - hero.body.h, amount: dealt });
    if (hero.dead) this.events.push({ type: 'heroDied' });
  }

  respawn() {
    const hero = this.hero;
    this.deaths++;
    hero.lives = Math.max(0, hero.lives - 1);
    if (hero.lives <= 0) {
      this.over = true;
      if (!hero.dead) { hero.dead = true; hero.hp = 0; hero.action = { slot: 'death', t: 0, frame: -1 }; }
      this.events.push({ type: 'gameOver' });
      return;
    }
    hero.revive(this.checkpoint.x, this.checkpoint.y);
    // The boss fight starts again from the beginning.
    this.openArena();
    for (const enemy of this.enemies) if (enemy.boss && !enemy.dead) enemy.reset();
    this.projectiles = this.projectiles.filter(p => p.team === 'hero');
    this.events.push({ type: 'respawn' });
  }
}
