// The playable hero: movement rules, abilities and animation choice.
// Pure simulation — it reads intents and a level, and changes its own state.
//
// Intents (from a keyboard, an AI or the network) are:
//   { dir: -1|0|1, vertical: -1|0|1, run, jumpHeld, jumpPressed, down,
//     attack1, attack2, attack3, teleport, fly }      (the last six are presses)

import { PIN_WEIGHT } from './physicsBridge.js';
import { Actor, overlap } from './actor.js';
import { moveBody, isFree } from './physics.js';
import { Projectile } from './projectile.js';
import { sampleClip, clipLength, eventsOnFrame, locomotion } from '../assets/animation.js';

const COYOTE = 0.1;            // seconds after leaving a ledge when a jump still works
const JUMP_BUFFER = 0.1;       // seconds a jump press is remembered before landing
const LAND_POSE = 0.09;        // seconds the landing frame shows
const DROP_TIME = 0.22;        // seconds platforms are ignored after dropping through
const GROUND_ACCEL = 2400;     // px/s²
const HIT_EVENTS = new Set(['melee', 'area']);
// In water (levels with physics, §7.1 of DESIGN.md).
const SWIM_DEPTH = 0.55;       // share of the hero under water at which walking gives way to swimming
const FLOAT_DEPTH = 0.72;      // share under water at which a hero left alone floats
const WADE_SPEED = 0.8;        // walking speed in water up to the waist, as a share of on land
const SWIM_SPEED = 0.6;        // swimming speed, as a share of walking speed
const SWIM_STROKE = 250;       // px/s upwards from one stroke under water
const SINK_SPEED = 170;        // px/s, the fastest a hero sinks, or dives
const WATER_DRAG = 3.5;        // per second: how quickly water takes the speed off a rise or a fall
const LEAP_SHARE = 0.85;
/** How long a hero can stay right under water before it starts to drown (s), and how fast breath comes back in air. */
export const BREATH = 8;
const BREATH_BACK = 4;
/** How fast a hero climbs a rope (px/s). */
const CLIMB = 110;
/** How much of the wind's speed a hero is carried at, on the ground and in the air, and how strongly an up- or down-draught takes hold of one in the air (per second). */
const WIND_GROUND = 0.2, WIND_AIR = 0.5, DRAUGHT = 12;       // a jump from the surface is this share of a jump from the ground

const NOTHING = Object.freeze({ dir: 0, vertical: 0, run: false, jumpHeld: false, jumpPressed: false, down: false,
  attack1: false, attack2: false, attack3: false, teleport: false, fly: false, interact: false });

export class Hero extends Actor {
  /**
   * @param {object} entity  sheet entity (animations) with its `gameplay` catalog entry
   * @param {object} config  site configuration (physics, rules, difficulty)
   */
  constructor(entity, config) {
    super(entity, config);
    this.team = 'hero';
    this.gravity = config.physics?.gravity ?? 2400;
    this.maxFall = config.physics?.maxFallSpeed ?? 1400;
    this.moves = locomotion(entity.animations, config.physics?.runSpeedMultiplier ?? 1.75);
    this.standH = this.body.h;
    this.crouchH = this.g.crouchBody?.h ?? Math.round(this.body.h * 0.6);
    this.baseHp = this.maxHp;
    /** Lasting gains that are won, not bought: {maxHp, maxMp} in points. Kept with the hero between levels. */
    this.bonus = {};
    /** Mini-games won, by game: each win of the same game is worth less than the last. Kept with the hero too. */
    this.wins = {};
    this.maxMp = this.g.stats.mp;
    this.mp = this.maxMp;
    this.gold = 0;
    /** Permanent upgrades bought from merchants: {goodId: level}, and the stat changes they add up to. */
    this.upgrades = {};
    this.permanent = {};
    this.lives = config.rules?.lives ?? 9999;
    this.score = 0;
    this.keys = 0;
    this.crouching = false; this.flying = false; this.running = false;
    this.action = null;          // {slot, t, frame, struck} while an attack, teleport, hit or death plays
    this.teleporting = null;     // 'out' | 'in'
    this.coyote = 0; this.jumpBuffer = 0; this.landPose = 0; this.flyTime = 0;
    this.visualLift = 0;         // smooths stair steps on screen; decays to 0
    this.deadTime = 0;
    /** Temporary boosts picked up during play: [{stat, factor, time}] */
    this.boosts = [];
    this.cooldowns = {};         // seconds until each ability can be used again
    this.events = [];
  }

  placeAt(x, y) {
    Object.assign(this.body, { x, y, vx: 0, vy: 0, grounded: false, groundKind: null, h: this.standH });
    this.prev = { x, y, lift: 0 };
    this.crouching = this.flying = false;
    this.action = this.teleporting = null;
    this.visualLift = 0;
  }

  /** Back to full health at a position, after losing a life. */
  revive(x, y) {
    this.dead = false; this.deadTime = 0;
    this.hp = this.maxHp;
    this.mp = this.maxMp;
    this.stun = 0; this.slow.time = 0; this.weak.time = 0;
    this.boosts = [];
    this.invulnerable = 1.5;
    this.placeAt(x, y);
  }

  /**
   * Be hit. direction is -1 or 1, the way the blow pushes.
   * @returns {number} damage actually dealt (0 while invulnerable)
   */
  /** Lose health without being knocked or stopped: drowning. Returns what was lost. */
  drain(amount) {
    if (this.dead) return 0;
    const dealt = Math.min(this.hp, amount);
    this.hp -= dealt;
    this.sinceHurt = 0;
    if (this.hp <= 0) { this.dead = true; this.deadTime = 0; this.action = { slot: 'death', t: 0, frame: -1 }; }
    return dealt;
  }

  takeHit(amount, direction, effect = {}, knockback = 220, lift = 260) {
    const dealt = this.loseHealth(amount / this.boost('toughness'));
    if (!dealt) return 0;
    this.sinceHurt = 0;
    this.applyEffect(effect);
    const b = this.body;
    this.flying = false; this.teleporting = null;
    b.vx = direction * (effect.knockback ?? knockback);
    // (No hop into the air when what hit it is on top of it.)
    if (lift) { b.vy = -lift; b.grounded = false; }
    if (this.hp <= 0) {
      this.dead = true; this.deadTime = 0;
      this.action = { slot: 'death', t: 0, frame: -1 };
    } else {
      this.invulnerable = this.g.stats.invulnerableAfterHit ?? 0.8;
      this.action = { slot: 'hit', t: 0, frame: -1 };
    }
    return dealt;
  }

  tryAbility(slot) {
    const ability = this.g.abilities[slot];
    if (!ability || this.action) return;
    if (this.crouching && !ability.crouch) return;        // only some abilities work from a crouch
    if ((this.cooldowns[slot] ?? 0) > 0) return;
    if (!this.body.grounded && !ability.air && !this.rope) return;      // a few abilities only work from the ground (or a rope)
    if (this.mp < ability.mp) return;
    this.mp -= ability.mp;
    // How fast it plays: the ability's own speed, the hero's, and the site-wide setting multiply together.
    const quickness = this.attackQuickness;
    this.action = { slot, t: 0, frame: -1, ability, struck: new Set(), rate: (ability.speed ?? 1) * quickness };
    if (ability.cooldown) this.cooldowns[slot] = ability.cooldown / quickness;
    // In the air there is no time for the full wind-up: skip ahead so the release
    // comes almost at once, and only the last few frames play during the jump.
    const clip = this.entity.animations[slot];
    const release = Math.min(...(clip.events ?? []).map(e => e.frame));
    const keep = this.g.combat?.airWindupFrames ?? 1;
    if (!this.body.grounded && Number.isFinite(release) && ability.airWindup !== true) {
      const first = Math.max(0, release - 1 - keep);            // 0-based frame to start on
      this.action.t = clip.durations.slice(0, first).reduce((sum, ms) => sum + ms, 0);
      this.action.frame = first - 1;
    }
    this.events.push({ type: 'ability', slot, kind: ability.type, x: this.body.x, y: this.body.y });
  }

  /**
   * Work out what the hero's upgrades add up to. Call after `upgrades` changes.
   * @param {Record<string, object>} goods  the goods table from data/npcs.json
   */
  applyUpgrades(goods) {
    this.permanent = {};
    for (const [id, level] of Object.entries(this.upgrades)) {
      const good = goods?.[id];
      if (good?.kind === 'upgrade') this.permanent[good.stat] = (this.permanent[good.stat] ?? 0) + good.perLevel * level;
    }
    const oldHp = this.maxHp, oldMp = this.maxMp;
    this.maxHp = this.baseHp + (this.permanent.maxHp ?? 0) + (this.bonus.maxHp ?? 0);
    this.maxMp = this.g.stats.mp + (this.permanent.maxMp ?? 0) + (this.bonus.maxMp ?? 0);
    // A larger maximum arrives filled.
    this.hp = Math.min(this.maxHp, this.hp + Math.max(0, this.maxHp - oldHp));
    this.mp = Math.min(this.maxMp, this.mp + Math.max(0, this.maxMp - oldMp));
  }

  /** The current multiplier for a stat: permanent upgrades and active boosts together (1 when there are none). */
  boost(stat) {
    let factor = 1 + (this.permanent[stat] ?? 0);
    for (const b of this.boosts) if (b.stat === stat) factor *= b.factor;
    return factor;
  }

  /**
   * Start a temporary boost. Stats: damage, attackSpeed, moveSpeed, mpRegen,
   * toughness (divides damage taken). Taking the same boost again restarts it.
   */
  addBoost({ stat, factor, duration }) {
    this.boosts = this.boosts.filter(b => b.stat !== stat);
    this.boosts.push({ stat, factor, time: duration ?? 10, duration: duration ?? 10 });
  }

  /** Multiplier on how fast this hero attacks: from the hero's stats and the site's difficulty settings. */
  get attackQuickness() {
    return (this.g.stats.attackSpeed ?? 1) * (this.config.difficulty?.attackSpeed ?? 1) * this.boost('attackSpeed');
  }

  /** Things that happen on entering a frame of an ability's animation. */
  onFrame(world, clip, frame) {
    const ability = this.action.ability, b = this.body;
    if (!ability) return;
    const power = (this.config.difficulty?.playerDamage ?? 1) * this.boost('damage');
    for (const e of clip.events ?? []) {
      if (e.frame !== frame + 1) continue;
      if (e.type === 'spawn' && ability.projectile) {
        const p = ability.projectile;
        world.projectiles.push(new Projectile({ team: 'hero', owner: this,
          x: b.x + this.facing * (b.w / 2 + 8), y: b.y - b.h * 0.58,
          vx: this.facing * p.speed, vy: p.gravity ? -p.gravity * 0.18 : 0, gravity: p.gravity ?? 0,
          range: p.range, damage: ability.damage * power, effect: ability.effect, pierce: Boolean(p.pierce), sprite: p.sprite ?? null, element: ability.element ?? null,
          color: this.g.color ?? '#ffffff' }));
      } else if (e.type === 'heal' && ability.type === 'heal') {
        const before = this.hp;
        this.hp = Math.min(this.maxHp, this.hp + ability.amount);
        this.events.push({ type: 'heal', x: b.x, y: b.y - b.h, amount: this.hp - before, actor: this, sprite: ability.sprite ?? null });
      } else if (e.type === 'cast' && ability.type === 'target') {
        // The nearest living enemy in range, preferring those in front.
        let best = null, bestScore = Infinity;
        for (const enemy of world.enemies) {
          if (enemy.dead) continue;
          const dx = enemy.body.x - b.x, distance = Math.hypot(dx, enemy.body.y - b.y);
          if (distance > ability.range) continue;
          const score = distance + (Math.sign(dx) === this.facing ? 0 : 400);
          if (score < bestScore) { best = enemy; bestScore = score; }
        }
        if (best) {
          best.applyEffect(ability.effect);
          if (ability.damage) world.hurtEnemy(best, ability.damage * power, this, {});
          this.events.push({ type: 'hex', x: best.body.x, y: best.body.y - best.body.h, actor: best, sprite: ability.sprite ?? null });
        }
      }
    }
  }

  /** Advance one fixed step. */
  update(intents, world, dt) {
    const b = this.body, g = this.g, move = g.movement, level = world.level;
    this.prev = { x: b.x, y: b.y, lift: this.visualLift };
    this.tickStatus(dt);
    for (const b of this.boosts) b.time -= dt;
    this.boosts = this.boosts.filter(b => b.time > 0);
    for (const slot of Object.keys(this.cooldowns)) this.cooldowns[slot] = Math.max(0, this.cooldowns[slot] - dt);
    if (this.dead) { this.deadTime += dt; intents = NOTHING; }
    else if (this.stun > 0 || this.busy > 0) intents = NOTHING;
    this.busy = Math.max(0, (this.busy ?? 0) - dt);
    this.running = intents.run;

    // One-shot actions: attacks, the two halves of a teleport, being hit, dying.
    if (this.action) {
      const a = this.action, clip = this.entity.animations[a.slot];
      a.t += dt * 1000 * (a.rate ?? 1);
      const now = sampleClip(clip, a.t).frame;
      while (a.frame < now) { a.frame++; this.onFrame(world, clip, a.frame); }
      // Melee and close-range effects hurt each enemy once while their frames show.
      if (a.ability?.box && eventsOnFrame(clip, now).some(e => HIT_EVENTS.has(e.type))) {
        const area = this.boxRect(a.ability.box);
        const power = (this.config.difficulty?.playerDamage ?? 1) * this.boost('damage');
        for (const enemy of world.enemies) {
          if (enemy.dead || a.struck.has(enemy) || !overlap(area, enemy.bodyRect())) continue;
          a.struck.add(enemy);
          world.hurtEnemy(enemy, a.ability.damage * power, this, a.ability.effect);
        }
        world.hitObjects(area, a.struck, { facing: this.facing, damage: a.ability.damage * power }, world.physics ? a.ability.element : null);
        // An ability of an element does that element's work on the physical things in its area, once.
        if (a.ability.element && world.physics && !a.cast) { a.cast = true; world.castElement(a.ability.element, area, this.facing, a.ability.damage * power); }
      }
      if (this.dead) { /* the death pose holds until the world revives the hero */ }
      else if (this.action.t >= clipLength(clip)) {
        if (this.teleporting === 'out') {
          // Go as far as there is room for, up to the full distance.
          for (let d = g.teleport.distance; d >= 0; d -= 8) {
            const x = b.x + d * this.facing;
            if (x > b.w && x < level.width - b.w && isFree(level, x, b.y, b.w, b.h)) { b.x = x; break; }
          }
          this.prev = { x: b.x, y: b.y, lift: this.visualLift };
          this.teleporting = 'in';
          this.action = { slot: 'teleport_in', t: 0, frame: -1 };
        } else {
          this.teleporting = null;
          this.action = null;
        }
      }
    }
    const busy = Boolean(this.action);
    // Ranged abilities can be used on the move; melee, close-range effects and teleport plant the feet.
    const rooted = busy && (b.grounded || this.teleporting) && this.action.slot !== 'hit' && !this.action.ability?.mobile;

    if (!busy) {
      if (intents.attack1) this.tryAbility('attack1');
      else if (intents.attack2) this.tryAbility('attack2');
      else if (intents.attack3) this.tryAbility('attack3');
      else if (intents.teleport && !this.crouching && this.mp >= g.teleport.mp) {
        this.mp -= g.teleport.mp;
        this.teleporting = 'out';
        this.action = { slot: 'teleport_out', t: 0, frame: -1 };
        this.events.push({ type: 'teleport', x: b.x, y: b.y });
      }
    }

    // Flight, by the hero's flight mode: none, mp (drains) or free.
    const flight = g.flight ?? { mode: 'none' };
    if (intents.fly && !this.teleporting) {
      if (this.flying) this.flying = false;
      else if (flight.mode === 'free' || (flight.mode === 'mp' && this.mp > 1)) {
        this.flying = true; this.flyTime = 0; b.vy = 0;
        this.standUp(level);
      }
    }
    if (this.flying && flight.mode === 'mp') {
      this.mp -= flight.mpPerSecond * dt;
      if (this.mp <= 0) { this.mp = 0; this.flying = false; }
    }
    if (!this.flying) {
      const regen = (g.stats.mpRegen ?? 0) * (this.config.difficulty?.mpRegen ?? 1) * this.boost('mpRegen');
      this.mp = Math.min(this.maxMp, this.mp + regen * dt);
    }
    // Health comes back too, more slowly, and only after a pause since the last injury.
    this.sinceHurt = (this.sinceHurt ?? Infinity) + dt;
    if (!this.dead && this.hp < this.maxHp && this.sinceHurt >= (g.stats.hpRegenDelay ?? 0)) {
      const mend = (g.stats.hpRegen ?? 0) * (this.config.difficulty?.hpRegen ?? 1) * this.boost('hpRegen');
      this.hp = Math.min(this.maxHp, this.hp + mend * dt);
    }

    if (intents.dir && !rooted) this.facing = intents.dir;

    this.coyote = b.grounded ? COYOTE : Math.max(0, this.coyote - dt);
    this.jumpBuffer = intents.jumpPressed ? JUMP_BUFFER : Math.max(0, this.jumpBuffer - dt);

    // A trampoline under the feet throws the hero up, higher than a jump.
    const thrown = world.physics?.bounced;
    if (thrown && !this.dead && !this.flying) {
      b.vy = thrown.y; b.grounded = false; this.coyote = 0; this.sprung = true; world.physics.bounced = null; this.events.push({ type: 'jump' });
      // Thrown sideways too: the throw carries for a moment before steering takes over again.
      if (thrown.x) { b.vx = thrown.x; this.flung = 0.45; }
    }
    this.flung = Math.max(0, (this.flung ?? 0) - dt);
    // Ropes: up beside one takes hold of it. On a rope, up and down climb, and jump lets go.
    if (this.rope && (this.dead || this.flying || this.teleporting || this.stun > 0)) this.rope = null;
    if (!this.rope && world.physics && intents.vertical < 0 && !this.flying && !this.dead && (this.ropeRest ?? 0) <= 0) {
      const near = world.physics.ropeNear(b.x, b.y - b.h * 0.7);
      if (near) { this.rope = near; this.crouching = false; this.running = false; }
    }
    this.ropeRest = Math.max(0, (this.ropeRest ?? 0) - dt);
    const hold = this.rope ? world.physics.onRope(this.rope.thing, this.rope.t, b) : null;
    if (this.rope && !hold) this.rope = null;

    if (this.teleporting) {
      b.vx = 0; b.vy = 0;
    } else if (this.rope) {
      this.rope.t = Math.max(0.05, Math.min(1, this.rope.t + intents.vertical * CLIMB * dt / Math.max(20, hold.length)));
      // Hands on the rope, a little below the top of the head.
      b.x = hold.x; b.y = hold.y + b.h * 0.7; b.vx = 0; b.vy = 0; b.grounded = false;
      this.inWater = 0; this.swimming = false; this.pinned = false;
      if (intents.dir) this.facing = intents.dir;
      if (this.jumpBuffer > 0) {
        // Let go with a hop the way it is facing or steering.
        this.rope = null; this.ropeRest = 0.35; this.jumpBuffer = 0;
        b.vy = -Math.sqrt(2 * this.gravity * move.jumpHeight * 0.7); b.vx = intents.dir * move.walkSpeed;
        this.events.push({ type: 'jump' });
      }
    } else if (this.flying) {
      this.flyTime += dt * 1000;
      const flySpeed = flight.speed * this.boost('moveSpeed');
      b.vx = rooted ? 0 : intents.dir * flySpeed;
      b.vy = rooted ? 0 : intents.vertical * flySpeed;
    } else {
      // Crouch while down is held on the ground; stay crouched under a low ceiling.
      // An ability used from a crouch keeps the hero down, so the low profile is not lost.
      // Water: up to the waist it only slows; deeper, the hero swims.
      const water = world.physics?.waterOn(this.bodyRect()) ?? null;
      const wasIn = this.inWater ?? 0;
      this.inWater = water?.share ?? 0;
      this.swimming = this.inWater >= SWIM_DEPTH && !this.dead;
      if (wasIn === 0 && this.inWater > 0 && b.vy > 200) this.events.push({ type: 'splash', x: b.x, y: water.surface });
      if (this.swimming) this.running = false;
      // Breath: it runs down while the hero is right under, and comes back quickly in air. The world takes health when it is gone.
      this.breath = this.inWater >= 0.98 && !this.dead ? Math.max(0, (this.breath ?? BREATH) - dt) : Math.min(BREATH, (this.breath ?? BREATH) + BREATH_BACK * dt);
      // Something heavy on its head: it can only shuffle, and cannot jump.
      this.pinned = (world.physics?.burden ?? 0) >= PIN_WEIGHT;
      if (this.pinned) { this.running = false; this.jumpBuffer = 0; }

      const wantCrouch = !this.swimming && b.grounded && intents.down && (!busy || (this.crouching && Boolean(this.action.ability?.crouch)));
      if (wantCrouch && !this.crouching) { this.crouching = true; b.h = this.crouchH; }
      else if (!wantCrouch && this.crouching) this.standUp(level);

      const speed = (this.crouching ? move.crawlSpeed : this.running ? move.runSpeed : move.walkSpeed) * this.speedFactor * this.boost('moveSpeed')
        * (this.leaping ? 1 : this.swimming ? SWIM_SPEED : this.inWater > 0.2 ? WADE_SPEED : 1) * (this.pinned ? 0.5 : 1);
      // Wind and fans carry the hero along, more in the air than on the ground, and not at all under water.
      const air = this.swimming ? null : world.physics?.air(b.x, b.y - b.h / 2) ?? null;
      const drift = air ? air.x * (b.grounded ? WIND_GROUND : WIND_AIR) : 0;
      const target = (rooted ? 0 : intents.dir * speed) + drift;
      // Reeling from a hit: the knock-back carries for a moment before control returns.
      const reeling = this.action?.slot === 'hit' && this.action.t < 180;
      const accel = GROUND_ACCEL * (reeling ? 0.15 : b.grounded ? 1 : move.airControl) * dt;
      // A leap out of the water goes where it is pointed at once, so that something floating in the
      // way, which holds a swimmer back, does not hold back a hero that has risen clear of it.
      if (this.flung > 0) { /* still in the throw */ }
      else if (this.leaping && !reeling && intents.dir) b.vx = target;
      else b.vx += Math.max(-accel, Math.min(accel, target - b.vx));

      if (this.swimming) {
        // Jump is a stroke upwards; from the surface it is a leap clear of the water.
        if (this.jumpBuffer > 0 && !busy) {
          this.jumpBuffer = this.coyote = 0;
          b.grounded = false;
          if (this.inWater < 0.95) { b.vy = -Math.sqrt(2 * this.gravity * move.jumpHeight * LEAP_SHARE); this.leaping = true; this.events.push({ type: 'jump' }); }
          else b.vy = Math.min(b.vy, -SWIM_STROKE);
        }
      } else if (this.jumpBuffer > 0 && !busy) {
        if (this.crouching && b.groundKind === 'platform') {
          b.dropTimer = DROP_TIME;                        // down + jump drops through a platform
          b.grounded = false; b.y += 1;
          this.jumpBuffer = this.coyote = 0;
          this.standUp(level);
        } else if (this.coyote > 0 && !this.crouching) {
          b.vy = -Math.sqrt(2 * this.gravity * move.jumpHeight);
          b.grounded = false;
          this.jumpBuffer = this.coyote = 0;
          this.events.push({ type: 'jump' });
        }
      }
      // Standing on something that floats is standing: the water does not lift the hero off it.
      const perched = b.grounded && b.groundKind === 'platform' && !(intents.vertical < 0 || intents.jumpHeld);
      if (this.swimming && !perched && !(this.leaping && b.vy < 0)) {
        // The water holds the hero up: it settles with its head out, sinks a little if it goes under
        // and comes back up. Down dives; up, or jump held, swims towards the surface.
        this.leaping = false;
        const lift = (this.inWater - FLOAT_DEPTH) / (1 - FLOAT_DEPTH);          // 1 when right under, 0 at floating depth, below 0 when too high
        const want = intents.down ? 1.1 : (intents.vertical < 0 || intents.jumpHeld) && this.inWater > FLOAT_DEPTH ? -0.9 : 0;
        b.vy += this.gravity * (0.6 * want - 0.28 * lift) * dt;
        b.vy -= b.vy * Math.min(1, WATER_DRAG * dt);
        b.vy = Math.max(-SWIM_STROKE, Math.min(SINK_SPEED, b.vy));
        if (b.vy < 0) b.grounded = false;
      } else {
        if (b.vy >= 0 || b.grounded) this.leaping = false;
        // A fan blowing up or down takes hold of a hero in the air.
        // (It only ever hurries the hero the way it blows: it never holds back one already going faster.)
        // A hero's gravity is five times the real thing, so the draught is made as much stronger: a fan blowing
        // up lifts a hero off the floor and holds it about two tiles above itself, until it steps out of the stream.
        if (air?.y && (air.y - b.vy) * air.y > 0) {
          const pull = (air.y - b.vy) * DRAUGHT;
          // (Off the floor with a start, or the floor would hold on to the feet.)
          if (b.grounded && -pull > this.gravity) { b.vy = Math.min(b.vy, -180); b.grounded = false; this.coyote = 0; }
          if (!b.grounded) b.vy += pull * dt;
        }
        // Releasing jump early cuts the rise short.
        if (b.vy >= 0) this.sprung = false;
        if (b.vy < 0 && !intents.jumpHeld && !(air?.y < 0) && !this.sprung) b.vy += this.gravity * 1.5 * dt;        // (not when it is a fan that is lifting it)
        b.vy = Math.min(this.maxFall, b.vy + this.gravity * dt);
      }
    }

    // Shoving something that the physics moves: no faster than it can be shoved (see physicsBridge.js).
    const cap = world.physics?.pushLimit(this, Math.sign(b.vx)) ?? null;
    this.pushing = cap !== null;
    if (cap !== null) b.vx = Math.max(-cap, Math.min(cap, b.vx));

    const moved = this.rope ? { landed: false, stepDy: 0 } : moveBody(level, b, dt);
    if (moved.landed) {
      if (this.flying) { if (intents.vertical > 0) this.flying = false; }
      else { this.landPose = LAND_POSE; this.events.push({ type: 'land' }); }
    }
    this.landPose = Math.max(0, this.landPose - dt);
    // Stair steps move the feet instantly; the picture catches up over a few frames.
    // Steps rise 16 px over 16 px, so catching up at walking pace turns the
    // staircase into one even ramp instead of a series of hops and pauses.
    this.visualLift -= moved.stepDy;
    const settle = Math.max(Math.abs(b.vx) * 1.05, 120) * dt;
    this.visualLift = Math.abs(this.visualLift) <= settle ? 0 : this.visualLift - Math.sign(this.visualLift) * settle;

    this.choosePose(intents, dt);
  }

  /** Stand up if there is headroom; otherwise stay crouched. */
  standUp(level) {
    if (!this.crouching) return;
    const b = this.body;
    if (isFree(level, b.x, b.y, b.w, this.standH)) { this.crouching = false; b.h = this.standH; }
  }

  /** Pick the animation and frame that match the current state. */
  choosePose(intents, dt) {
    const b = this.body, clips = this.entity.animations;
    let slot, frame = null, rate = 1;
    if (this.stun > 0 && !this.dead) {
      slot = 'hit'; frame = Math.min(2, clips.hit.durations.length - 1);
    } else if (this.action) {
      slot = this.action.slot;
      frame = sampleClip(clips[slot], this.action.t).frame;
    } else if (this.rope) {
      slot = 'jump'; frame = 3;
    } else if (this.flying) {
      if (this.flyTime < clipLength(clips.fly_up)) { slot = 'fly_up'; frame = sampleClip(clips.fly_up, this.flyTime).frame; }
      else if (intents.dir) slot = 'fly';
      else { slot = 'fly_up'; frame = clips.fly_up.durations.length - 1; }
    } else if (this.swimming && !b.grounded) {
      // Treading water, or swimming along.
      if (Math.abs(b.vx) > 8) slot = 'fly';
      else { slot = 'jump'; frame = 3; }
    } else if (!b.grounded && this.coyote <= 0) {
      slot = 'jump';
      frame = b.vy < -140 ? 2 : b.vy < 140 ? 3 : 4;         // rising, apex, falling
    } else if (this.landPose > 0) {
      slot = 'jump'; frame = 5;
    } else if (this.crouching) {
      if (Math.abs(b.vx) > 5) slot = 'crawl';
      else { slot = 'crouch'; frame = clips.crouch.durations.length - 1; }
    } else if (Math.abs(b.vx) > 8) {
      const gait = this.running ? this.moves.run : this.moves.walk;
      slot = gait.slot; rate = gait.rate;
    } else {
      slot = 'idle';
    }
    if (slot !== this.anim) { this.anim = slot; this.animTime = 0; }
    this.animTime += dt * 1000 * rate;
    if (frame === null) frame = sampleClip(clips[slot], this.animTime).frame;
    this.pose = { slot, frame };
  }
}
