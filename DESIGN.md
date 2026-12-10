# Dungeon Scroller — Design Document

Status: **draft 2** — design and build plan. Asset JSON (phase 0) exists for every sheet that has a guide; no game code exists yet.

Dungeon Scroller is a 2D side-scrolling action platformer that runs entirely in the browser as a static website. The player picks a hero from a set of character cards, picks a level (hand-made or randomly generated), and fights through undead-filled dungeons and graveyards to a boss. Everything the game draws, plays, or spawns is described by JSON, so assets and levels can be swapped without touching code, and a server or local AI can later supply levels, missions, and other players.

---

## 1. Goals and constraints

| # | Goal | Consequence for the design |
|---|---|---|
| G1 | Static website; the whole game runs in the browser | No server code required. Only `fetch` of files that sit next to `index.html`. |
| G2 | Relative paths only | No URL begins with `/` or a hostname. The site works from any sub-directory. |
| G3 | HTTPS in production | We may rely on secure-context browser features (Web Audio, service workers, WebGPU, `wss://`). |
| G4 | No build step, no Node/npm for the site owner | Plain ES modules. Third-party code is vendored into the repo as ready-to-use files. |
| G5 | High-quality graphics and audio | Sharp pixel art at any window size or zoom; HiDPI aware; lossless-quality audio pipeline. |
| G6 | Game fills the browser width; user can zoom in and out | Resolution-independent camera; see §6. |
| G7 | Data-driven: `dungeon.json` → catalogs → per-asset JSON | The engine hard-codes no asset path, key binding, stat, or animation timing. |
| G8 | Levels from JSON files or a seeded random generator | One level schema, several interchangeable sources; see §10. |
| G9 | Ready for an optional backend (levels, missions, multiplayer, chat, AI) | Simulation is separate from rendering and input; actors are driven by swappable controllers; see §15. |
| G10 | Characters speak via speech bubbles, later via in-browser text-to-speech | Dialogue is data; speech output goes through a provider interface; see §13. |
| G11 | MIT licensed; all assets are AI generated | `LICENSE` at the root; vendored libraries must be MIT-compatible. |

**Out of scope for version 1:** gamepad and touch input, multiplayer, backend, text-to-speech, NPC behaviour beyond standing and talking, saving mid-level.

---

## 2. Technology

| Area | Choice | Why |
|---|---|---|
| Rendering | **PixiJS 8** (MIT), vendored as `vendor/pixi.min.mjs` | Batched WebGL/WebGPU sprites, nearest-neighbour sampling, filters for later lighting. No CDN, so the site is self-contained. |
| Simulation | **Our own**, fixed 60 Hz timestep | Platformer feel, stairs, 45° slopes and one-way platforms need purpose-built collision. Has no dependency on PixiJS or the DOM, so it can later run on a server. |
| Object physics | **Physics Workshop's engine**, vendored as `vendor/physics-workshop.mjs` | Crates, barrels and water that behave like real ones: they fall, tumble, stack, can be shoved and stood on, and float or sink by what they are made of. Used only by levels that ask for it; the hero and enemies keep our own movement, which is what makes them feel right to steer. See §7.1. |
| Language | Plain JavaScript ES modules with JSDoc type comments | Runs directly in the browser; editors still give type hints. |
| HUD, menus, bubbles | HTML and CSS layered over the canvas | Text stays sharp at every zoom, is easy to style, and is readable by a speech system. |
| Audio | Web Audio API, used directly | Three buses (music, effects, voice) with independent volume. No library needed. |
| Persistence | `localStorage` for settings and progress | Small, synchronous, enough for version 1. |
| Tests | A `tests.html` page that runs simulation tests in the browser | No Node required. |

**Local development** needs a static file server only because browsers refuse to load ES modules and JSON from `file://`. Any server works; Python ships one:

```bash
python3 -m http.server 8000
```

### 2.1 Why sprites are not stored in IndexedDB

Decision: **no IndexedDB for sprites.** Building the animation sequences at start-up does not copy pixels — it only creates lightweight rectangles that point into the already-decoded sheet — so there is nothing expensive to cache. The image files themselves are cached by the browser's ordinary HTTP cache. Storing decoded copies in IndexedDB would duplicate that cache, add invalidation problems when a sheet is replaced, and gain no measurable load time.

Where local storage does earn its place later:

- **Offline play / instant reload:** a service worker with the Cache API (requires HTTPS, which we have).
- **Server- or AI-generated content:** IndexedDB for downloaded levels, missions, and generated voice audio.
- **Large save files:** IndexedDB if saves outgrow `localStorage`.

---

## 3. Repository layout

```
index.html                 the game: title, hero and level selection, settings, play screen
viewer.html                asset viewer: every sheet entity, tileset and card, with checks (§16)
dungeon.json               site configuration; the first file fetched (§4). Not in the repository.
example.dungeon.json       documented example; used when dungeon.json is missing
LICENSE                    MIT
DESIGN.md                  this document
css/                       page, HUD, menu and speech-bubble styles
js/                        game source (§5)
vendor/pixi.min.mjs        vendored PixiJS 8.23.0 (MIT; licence in vendor/pixi.LICENSE)
vendor/physics-workshop.mjs  vendored physics from the Physics Workshop project, which contains Planck.js (MIT);
                           where it comes from and how to update it are in vendor/physics-workshop.NOTICE
data/                      catalogs: which assets exist and their gameplay values (§4.2)
levels/                    static level files (§10)
tests.html                 in-browser simulation tests
assets/
  cards/                   character and enemy cards
  music/                   background music
  sfx/                     sound effects
  sprites/players/         96×96 hero sheets
  sprites/enemies/         96×96 enemy sheets
  sprites/bosses/          256×256 boss sheets
  sprites/NPCs/            96×96 NPC sheets
  sprites/objects/         96×96 object sheets
  tilesheets/              96×96 terrain tiles (not animated)
```

Each sheet is three files with the same base name: `.png` (pixels), `.md` (human guide), `.json` (machine description, §4.3).

---

## 4. Configuration and data

Loading is a chain. Every path inside a JSON file is **relative to the file that contains it**, resolved with `new URL(path, urlOfThatFile)`. Moving or swapping a folder of assets therefore never requires editing unrelated files.

```
index.html
  └─ dungeon.json  (or example.dungeon.json)     site config, controls, asset list, catalog paths, api
       ├─ assets.cards[]         →  <card>.json     →  <card>.png       card art and text area (§4.5)
       ├─ assets.spritesheets[]  →  <sheet>.json    →  <sheet>.png      art facts (§4.3)
       ├─ assets.tilesets[]      →  <tileset>.json  →  <tileset>.png    art facts (§4.4)
       ├─ data/players.json   ─┐
       ├─ data/enemies.json    │  gameplay values (§4.2); each entry names a
       ├─ data/bosses.json     ├─ sheet entity by ID and, for heroes and
       ├─ data/npcs.json       │  enemies, a card image
       ├─ data/objects.json   ─┘
       ├─ data/audio.json     →  music and sound-effect files
       └─ data/levels.json    →  levels/*.json and generator presets
```

### 4.1 `dungeon.json`

The site configuration, fetched from the directory the game was loaded from. **`dungeon.json` is not kept in the repository**: each installation writes its own. If the fetch fails (file missing), the game loads **`example.dungeon.json`** from the same directory instead, so a fresh checkout runs without any set-up. `example.dungeon.json` is the reference for every setting.

| Block | Purpose |
|---|---|
| `assets` | Lists of sprite-sheet and tileset JSON files to load. Swapping art means changing a path here. |
| `catalogs` | Paths to the gameplay catalogs (§4.2). |
| `display` | Default, minimum and maximum view width in tiles; pixel-perfect scaling on or off. |
| `controls` | Default key bindings: action → list of `KeyboardEvent.code` values. |
| `levels` | Path to the index of static levels (`data/levels.json`). |
| `rules` | Lives (default 9999), respawn behaviour, and whether touching an enemy hurts. |
| `difficulty` | Multipliers applied on top of the catalog values (enemy health, enemy damage, touch damage, player damage, attack speed, MP regeneration, loot). All are 1 for now; changing them here retunes the whole game without editing the catalogs. |
| `physics` | World constants: tick rate, gravity, terminal speed, run multiplier. |
| `audio`, `speech` | Default volumes and whether synthesized stand-in effects are used; whether lines are read aloud by default. |
| `generator` | Defaults for random levels. |
| `api` | `null` in version 1; §15 describes what it will hold. |

**Key bindings are configurable at two levels.** The site's defaults come from `controls` in `dungeon.json`. Each player can then rebind any action in the settings screen (choose the action, press the new key; conflicts are flagged; "reset to defaults" restores the site's bindings). A player's bindings are stored in `localStorage` and override the site defaults. Key names are `KeyboardEvent.code` values, so bindings do not depend on keyboard language.

### 4.2 Catalogs (`data/*.json`) — gameplay values

A catalog holds the **gameplay** values for every thing of one kind: `data/players.json`, `data/enemies.json`, `data/bosses.json`, `data/objects.json`. Each entry names the sheet entity it belongs to, so art and gameplay can be changed independently. All numbers are starting values for play-testing.

```json
{
  "schema": "dungeon-scroller/catalog@1",
  "kind": "player",
  "defaults": {
    "stats": { "mpRegen": 4, "hpRegen": 1, "hpRegenDelay": 4, "invulnerableAfterHit": 0.8 },
    "movement": { "walkSpeed": 160, "runSpeed": 280, "jumpHeight": 144, "crawlSpeed": 70, "airControl": 0.7 },
    "teleport": { "mp": 20, "distance": 288 }
  },
  "entries": {
    "fire_mage": {
      "sheet": "../assets/sprites/players/fire_mage_spritesheet.json",
      "entity": "fire_mage",
      "card": "../assets/cards/fire_mage_card.json",
      "role": "High damage, fragile",
      "blurb": "Burns everything in front of him.",
      "stats": { "hp": 80, "mp": 120 },
      "flight": { "mode": "mp", "mpPerSecond": 10, "speed": 240 },
      "body": { "x": -14, "y": -52, "w": 19, "h": 52 },
      "crouchBody": { "x": -14, "y": -31, "w": 19, "h": 31 },
      "abilities": {
        "attack1": { "type": "area", "mp": 15, "damage": 22, "air": false, "box": { "x": 5, "y": -48, "w": 46, "h": 34 } },
        "attack2": { "type": "projectile", "mp": 10, "damage": 18, "air": true, "projectile": { "speed": 560, "range": 600 } },
        "attack3": { "type": "melee", "mp": 0, "damage": 8, "air": false, "box": { "x": 5, "y": -44, "w": 19, "h": 21 } }
      }
    }
  }
}
```

MP comes back at `mpRegen` a second (not while flying). Health comes back at `hpRegen` a second once `hpRegenDelay` seconds have passed without being hurt. Both can be set per hero, scaled site-wide by `difficulty.mpRegen` and `difficulty.hpRegen`, and raised by boosts or upgrades that name those stats.

- **Defaults.** Every entry inherits the catalog's `defaults` and may override any value, so a single hero can be made faster or given a longer teleport without repeating the rest.
- **Boxes.** All boxes are in pixels relative to the actor's pivot (feet, on the ground line) for an actor **facing right**: `x` is the left edge, `y` the top edge (negative is up). They mirror with the sprite. `body` and `crouchBody` are collision boxes; the simulation centres the actor on the body box's horizontal middle. An ability's `box` is active during the `melee`, `area`, `impact` or `emit` event window of that slot's animation (§4.3).
- **Boxes were drafted from the sprite pixels** and are adjusted by eye in the viewer (§16.1).
- **Ability names** come from the animation labels in the sheet JSON and are not repeated here.
- **Ability types:** `melee`, `area` (short-range effect in front), `projectile`, `target` (applies to a chosen enemy, no projectile), `heal`. Optional `effect` values: `knockback` (px/s), `slow` (speed factor) and `stun` (seconds) with `duration`, `damageTaken` (multiplier on the target).
- **`air`** says whether the ability can be used while jumping or flying. Every ability can, except the earth mage's ground spires.
- **`crouch`** abilities can be used while crouching or crawling; the hero stays low and the shot leaves from crouch height. The ranged abilities have it; melee and close-range effects do not.
- **Attack speed** is set at three levels, which multiply together. `difficulty.attackSpeed` in `dungeon.json` applies to every hero. `stats.attackSpeed` applies to one hero (it has a default of 1 in the catalog's `defaults`). An ability's own `speed` applies to that ability alone. A value of 2 plays the ability's animation twice as fast, so its bolt, arrow or swing happens in half the time and it can be used again sooner; 0.5 is half speed. An ability may also have a `cooldown` in seconds before it can be used again, shortened by the hero and site multipliers; the HUD dims an ability while it cools.
- **`mobile`** abilities can be used while walking or running. Ranged abilities (bolts, the arrow, the stone, the hex, the heal) are mobile; melee swings and close-range effects stop the hero until they finish.
- **`flight.mode`** is `"none"`, `"mp"` (drains `mpPerSecond` while airborne) or `"free"`.

**Heroes**

| Hero | Role | HP | MP | Attack 1 | Attack 2 | Attack 3 (no MP) | Flight |
|---|---|---|---|---|---|---|---|
| Light and space mage | Support | 90 | 140 | Heal 30 HP (25 MP) | Space bolt 16 (12 MP) | Staff 10 | MP, 10/s |
| Fire mage | High damage, fragile | 80 | 120 | Flame fan 22 (15 MP) | Firebolt 18 (10 MP) | Dagger 8 | MP, 10/s |
| Water mage | Control | 100 | 110 | Wave 14, knockback (14 MP) | Bolt 14, slows (10 MP) | Spear 12 | MP, 10/s |
| Wind mage | Mobility, ranged | 85 | 110 | Gust 10, strong knockback (12 MP) | Blade 14, passes through (12 MP) | Arrow 9 | Free |
| Earth mage | Tank | 140 | 80 | Spires 20, ground only (16 MP) | Stone 16, arcs (10 MP) | Shield bash 12, stuns | MP, 20/s |
| Dark swordsman | Melee | 130 | 70 | Mind jolt 6, stuns (12 MP) | Hex: target takes +50% damage for 6 s (18 MP) | Sword 18 | None |

**Enemies** (`attack1`–`attack3` are light, medium, heavy)

| Enemy | Archetype | HP | Damage L / M / H | Speed | Touch | Score |
|---|---|---|---|---|---|---|
| Normal skeleton | walker | 30 | 8 / 12 / 18 | 110 | 4 | 10 |
| Skeleton knight | guard | 60 | 10 / 16 / 22 | 80 | 5 | 25 |
| Death knight | guard | 120 | 12 / 20 / 30 | 60 | 6 | 60 |
| Undead wolf | pouncer | 45 | 8 / 12 / 20 | 240 | 4 | 20 |
| Wight | guard | 80 | 12 / 14 / 24 | 90 | 6 | 40 |
| Lich | caster | 70 | bolt 10 / three bolts of 8 / eruption 26 | 100 | 5 | 50 |

**Bosses** have three phases, changing at 66% and 33% health; each phase adds an attack and raises the tempo (1.0, 1.15, 1.3). The fourth attack is used only in the last phase.

| Boss | HP | Attacks 1–4 |
|---|---|---|
| Undead dragon | 600 | Bite 20; tail sweep 26 with knockback; gravefire breath 30; dive 40 |
| Undead Fenrir | 700 | Fang snap 20; raking lunge 26; pounce 34; howl 24 in a wide radius, stuns |
| Death monarch | 800 | Thrust 22; sweep 28 with knockback; cleave 38; three spectral blades of 30 |

**Objects** carry `use` (`touch`, `interact`, `attack`, `none`), a `behaviour`, what they give, and a `box` (the touch, interaction or hit area; also the collision box when `solid`). Values: potions restore 40 HP or 40 MP; coin 1 point, gem 10; scroll doubles damage for 15 s; shrine refills HP and MP every 30 s; flag sets the respawn point and refills HP; crates and barrels are solid and break in one hit; the relic ends the level.

### 4.3 Per-sheet JSON — art facts

One JSON file per PNG, written from the sheet's markdown guide and checked against the PNG. It records only what the guide states or what can be measured from the pixels: grid, facing, pivot, which rows belong to which entity, and how each row plays. Nothing is guessed — **a sheet gets its JSON only after its guide exists.** A sheet may hold several entities (the enemy sheets hold three each, the boss sheet three, the object sheet sixteen).

```json
{
  "schema": "dungeon-scroller/spritesheet@1",
  "kind": "enemy",
  "image": "undead_tier2_spritesheet.png",
  "guide": "undead_tier2_spritesheet.md",
  "sha256": "99a965d7…",
  "size": { "w": 576, "h": 2016 },
  "cell": { "w": 96, "h": 96 },
  "columns": 6,
  "rows": 21,
  "facing": "left",
  "pivot": { "x": 48, "y": 85 },
  "groundY": 84,
  "notes": ["…"],
  "entities": {
    "undead_wolf": {
      "name": "Undead Wolf",
      "description": "Low, long quadruped…",
      "rows": [1, 7],
      "region": { "x": 0, "y": 0, "w": 576, "h": 672 },
      "idleBounds": { "x": 11, "y": 52, "w": 59, "h": 33 },
      "animations": {
        "idle":    { "id": "undead_wolf_idle", "label": "Idle", "row": 1, "loop": true,
                     "durations": [160, 160, 160, 160, 160, 160] },
        "attack1": { "id": "undead_wolf_bite", "label": "Snap bite", "row": 5, "end": "state",
                     "durations": [70, 70, 60, 80, 100, 120],
                     "events": [ { "frame": 3, "type": "melee", "until": 4 } ] }
      }
    }
  }
}
```

| Field | Meaning |
|---|---|
| `kind` | `player`, `enemy`, `boss`, `object`, or `npc`. |
| `sha256` | Digest of the PNG the JSON was written for, so a changed image can be detected. |
| `facing` | Direction the art faces as drawn. The renderer mirrors the whole cell about the pivot for the other direction. |
| `pivot`, `groundY` | The fixed point of every cell that is placed on the actor's world position, and the cell row of the lowest grounded pixel. |
| `entities.<id>.rows`, `region` | The entity's block of sheet rows (1-based, inclusive) and the same block in pixels. The loader uploads `region` as its own texture (§5.1). |
| `idleBounds` | Measured opaque bounds of the first idle frame, cell-local. A starting point for authoring collision boxes; not itself a collision box. |
| `animations` | Keyed by **standard slot name** (below). `id` and `label` keep the guide's own names for the action. |
| `row` | Sheet row, 1-based. Frames always play left to right, one per column. |
| `loop` / `end` | Either `"loop": true`, or `end`: `"state"` (the actor's state machine chooses what follows), `"hold"` (stay on the last frame), `"remove"` (objects: delete after the last frame). |
| `durations` | Milliseconds per frame, one per column. Starting values from the guide; tune freely. |
| `offsets` | Optional. One `[dx, dy]` pair per frame, in whole art pixels, that shifts where that frame is drawn. It corrects frames that were drawn slightly out of position in the sheet, without editing the image. Values are in the sheet's drawn orientation (positive x is right in the image) and are mirrored automatically with the sprite. Omitted means no shift. |
| `events` | Fired once on entering `frame` (1-based). With `until`, the event is a window that stays active through that frame. `note` carries the guide's advice. |
| `emptyFrames` | Frames that are intentionally fully transparent (teleport-out's last frame, the last frame of every object's vanish row). |

Event types: `melee` (hit window), `spawn` (launch a projectile or remote effect), `emit` (start a sustained effect such as a breath or howl), `area` (enable a short close-range area attack drawn in the frame), `cast` (apply a targeted spell with no travelling projectile), `heal`, `takeoff`, `land`, `leap`, `impact`, `teleport`, `footstep`. NPC sheets add `healed` (the NPC receives healing), `arrive` (a teleport-in has finished) and `trade`, which carries a `step` — `goods_received`, `payment_given`, `goods_given` or `payment_received` — and the guide's own event `name`.

Object entities add `registration` (`ground`, `float`, or `wall` — how the art sits relative to the ground line), `commit` (`accept`: the reward is applied when the interaction starts; `complete`: when the interact row finishes), `persistent` (keeps its activated look instead of vanishing: flag, lever, shrine, torch), and `resultBounds` (measured bounds of the final interact frame).

**What is deliberately not in the sheet JSON:** collision boxes, hit-box shapes, damage, speeds, and any other gameplay value. The guides state that the art defines none of these; they are authored in the catalogs (§4.2), where an ability refers to an animation slot and supplies the box that the slot's `melee` window activates.

**Standard animation slots.** The engine addresses animations by slot name; each sheet maps its own rows onto them.

| Kind | Cell | Slots, in sheet row order |
|---|---|---|
| Player | 96 | `idle`, `walk` and/or `run`, `jump`, `attack1`, `attack2`, `attack3`, `hit`, `death`, `teleport_out`, `teleport_in`, `crouch`, `crawl`, `fly_up`, `fly` |
| Enemy | 96 | `idle`, `walk` and/or `run`, `hit`, `death`, `attack1`, `attack2`, `attack3` |
| Boss | 256 | `idle`, `walk` and/or `run`, `fly`, `hit`, `death`, `attack1`, `attack2`, `attack3`, `attack4` |
| Object | 96 | `idle`, `interact`, `vanish` |
| NPC | 96 | `idle`, `walk`, `death`, `hit`, `heal`, `buy`, `sell`, `wave`, `talk`, `hide`, `teleport_out`, `teleport_in` |

**Walk and run.** A sheet may provide `walk`, `run`, or both.

- **Both present:** walking plays `walk`, running plays `run`.
- **Only one present** (whichever the art calls it): it is treated as the walk, and running plays the same animation faster, scaled by the ratio of run speed to walk speed.

The current hero sheet draws only a run cycle and the enemy and boss sheets only a walk cycle, so today every actor uses the single-animation rule.

### 4.4 Tileset JSON

Tiles are static. The tileset JSON names each cell and gives its default collision shape and layer, so levels refer to tiles by stable ID.

```json
{
  "schema": "dungeon-scroller/tileset@1",
  "image": "old_stone_dungeon_tileset.png",
  "cell": { "w": 96, "h": 96 }, "columns": 8, "rows": 5, "surfaceY": 0,
  "tiles": {
    "floor_left":        { "row": 1, "col": 1, "name": "Left end", "shape": "solid", "layer": "terrain" },
    "platform_center_a": { "row": 2, "col": 2, "name": "Repeatable middle A", "shape": "platform", "layer": "terrain",
                           "bounds": { "x": 0, "y": 0, "w": 96, "h": 16 } },
    "stairs_right":      { "row": 3, "col": 2, "name": "Stairs rising right", "shape": "stairs_right", "layer": "terrain" },
    "wall_left":         { "row": 4, "col": 1, "name": "Left boundary wall face", "shape": "rect", "rect": [0, 0, 24, 96], "layer": "terrain" },
    "hanging_chain":     { "row": 5, "col": 6, "name": "Hanging chain", "shape": "none", "layer": "decor" }
  },
  "groups": { "floor_center": ["floor_center_a", "floor_center_b", "floor_cracked"], "fill": ["fill_a", "fill_b"] },
  "runs": { "floor": { "left": "floor_left", "center": "floor_center", "right": "floor_right", "single": "floor_single", "below": "fill" } },
  "assemblies": { "stairs_rising_right": { "parts": [
      { "tile": "landing_left_lower", "dx": -1, "dy": 1 }, { "tile": "stairs_right", "dx": 0, "dy": 0 },
      { "tile": "landing_right_upper", "dx": 1, "dy": 0 } ] } }
}
```

- **Shapes:** `none`, `solid` (full cell), `platform` (one-way, standable from above, 16 px deck), `rect` (a sub-rectangle), `slope_right` / `slope_left` (45°), `stairs_right` / `stairs_left` (six 16 px steps). The file carries a `shapes` table describing each.
- **Layers:** `terrain`, `background`, `decor` — defaults that a level may override.
- **`bounds`** is the measured opaque area for tiles that do not fill their cell; `empty` marks an intentionally blank cell.
- **`groups`** are interchangeable variants; **`runs`** say how to cap and fill a horizontal stretch; **`assemblies`** are multi-tile constructions (stairs with landings, arches, the graveyard entrance, the two-piece tree) with offsets in tiles. The level generator builds from these, so a new tileset that supplies the same structure works without code changes.

### 4.4a Projectile sheets

Projectile art uses the ordinary sheet schema with `kind: "projectile"`. Each projectile has three animations: `flight` (loops), `impact` (plays once, ends on an empty frame) and `deflect` (plays once, then `next` says where flight resumes). Extra fields per projectile:

- **`orient`** — `heading`: the art points along its travel and is turned to the direction of flight. `fixed`: the art already tumbles in its frames (dagger, shield, rock, potion) and is only mirrored. Art is mirrored, never turned upside down, when travelling left.
- **`lead`** — how far the first flight frame reaches ahead of the pivot, measured from the image. The impact is drawn that far along the direction of travel, so an arrow's flash appears at its head, not its middle.
- **`impactAnchor`** — `contact` (where the shot hit), `recipient` (on the body of whoever is healed) or `head` (on the target's head). The last two are played without any flight.
- **`flightBounds`** — the painted area of flight F1; scale only, not a collision box.

Catalogs point at a projectile by id with **`sprite`**: inside an ability's `projectile` block for something that flies, or on the ability itself for a heal or a targeted spell. An ability with no `sprite` keeps the particle stand-in. Today: firebolt → fireball, water bolt → water ball, wind blade → wind slash, bow shot → arrow, stone shot → rock, space cast → space attack, heal → heal glow on the hero, mind hex → mind rings on the target's head, lich bolts and the death monarch's volley → undead energy. The thrown dagger, shield, spear and potion have art but no ability uses them yet, and nothing in the game deflects shots yet, so the deflection rows are not played.

The simulation only reports an `impact` event (position, velocity, sprite id) when a shot strikes something or a wall; the display picks the art. A shot that runs out of range simply ends.

### 4.4b Atlas JSON — static mini-game art

Sheets of separate pieces that are assembled by the game instead of played as animations use the schema `dungeon-scroller/atlas@1` and are listed under `assets.atlases`.

```json
{
  "schema": "dungeon-scroller/atlas@1",
  "kind": "minigame",
  "image": "playing_card_spritesheet.png",
  "cell": { "w": 160, "h": 224 }, "columns": 5, "rows": 2,
  "pivot": { "x": 80, "y": 112 },
  "sprites": {
    "king":  { "row": 1, "col": 3, "name": "King", "role": "face", "sameUpsideDown": true },
    "heart": { "row": 2, "col": 2, "name": "Heart", "role": "suit", "color": "#922738",
               "crop": { "x": 32, "y": 64, "w": 96, "h": 96 }, "bounds": { "x": 37, "y": 71, "w": 86, "h": 82 } }
  },
  "layouts": { "pips": { "aceSize": 32, "size": 20, "centers": { "A": [[80, 112]], "2": [[80, 60], [80, 164]] } } }
}
```

- **`sprites`** name each cell. `crop` is the part of a cell to stamp from (a suit symbol, a dice pip); `bounds` is the exact painted area.
- **`layouts`** hold the guide's recipes for assembling things from the pieces, so a mini-game needs no numbers of its own.
  - *Playing cards:* the two index areas on every face, where the rank and suit go inside them, the centres of the suit symbols for the ace and 2–10, which template each rank uses, and the flip time.
  - *Dice:* each die's `result` says how a roll is shown. The D6 uses pips, at the listed centres for 1–6. Every other shape shows a number, drawn by the game inside `numeralBox` in the `numeralColor` for its material (dark on bone, pale brass on slate). Also the time to jiggle a die while it "rolls".
- **Card decks** are skins of one layout. Each deck atlas has a `deck` id (`dungeon`, `hero`, `npc`) and a `name`; the back, plain face and suits are the same pixels in all three and only the joker, king, queen and jack pictures differ (`shows` says who is pictured). A card game picks a deck by id and uses the same assembly code for all of them.
- The viewer shows every piece and, beneath them, example cards and dice assembled from the layouts, which is how the JSON was checked.

### 4.4c Level scenery (parallax) and menu backgrounds

**Scenery** uses `dungeon-scroller/parallax@1` and is listed under `assets.parallax`. One file describes a set of strips for one tileset (`tileset`), drawn far to near behind the level. Each layer has its own `image`, `sha256`, `size`, a `factor` (its share of the camera's sideways travel: 0.15, 0.40, 0.70), and measured facts: how much is clear, whether edges are hard or soft, and on how many rows the left and right edges differ (`seam`).

- Every strip of a set is scaled to the height of the window and repeats sideways. At the height a level starts at, the strips are raised so their bottom edge sits at `display.parallaxGround` of the window height (0.74 in the example), a little below the hero's feet; drawn walls and ruins then meet the ground, and the top of the picture is off the top of the window. When the view climbs (ramps, flying), the strips come down with the ground until their top edge reaches the top of the window, and stay there. So neither edge of a strip is ever seen. Going below the starting height leaves them where they are. The far strip's `below` colour is only a safeguard beneath the strips.
- `display.parallax: false` turns scenery off. `display.parallaxReplacesBackgroundTiles` (default true) leaves out a level's background tile layer when scenery is shown, because the dungeon levels fill that layer with plain wall that would cover it.
- `ready: false` marks a set whose images still need work; the viewer lists it as a warning. The graveyard set is in this state: its images are not 2000×600, are three different sizes, do not repeat cleanly, and the middle strip's sky is a translucent haze instead of clear openings. The game draws them anyway, scaled to a shared height.
- Images are decoded with colour premultiplied by alpha. (Soft-edged layers showed as solid white before this; hard-edged sprites were unaffected.)

**Menu backgrounds** use `dungeon-scroller/backdrop@1` and are listed under `assets.backdrops`: a grid of full 1000×600 frames, `animation.durations`, and `menuRect`, the area every frame leaves unchanged for a title and controls (`stillRect` is the measured largest such area). `display.backdrops` says which is used where: `title` for the title screen, `menus` for hero selection, level selection and settings opened from the title. The whole frame is fitted inside the window and the screen's controls are laid out inside `menuRect`, scrolling if they do not fit. Pause, shop and end-of-level panels still appear over the game as before. With reduced-motion set in the browser the first frame is shown still.

### 4.4d Turnarounds

`assets/turnaround/` holds reference pictures of 35 entities seen from four sides, left to right: front, 45°, 90° (side) and back. They have no written guides, so `assets/turnaround/turnarounds.json` (`dungeon-scroller/turnarounds@1`, named by `assets.turnarounds`) records only what was measured: each picture's size and checksum, its ground colour, and a rectangle for each of the four views, found by splitting at the three widest empty gaps. A picture is linked to its entity by file name. The pictures are opaque, on a plain grey-blue ground, in two sizes (1774×887 and 3200×1600). The loader reads the index and attaches each entry to its entity as `entity.turnaround`; the pictures themselves are fetched only when shown. The viewer has a Turnarounds group. Nothing in the game uses them yet. No picture yet for: gem, deck of cards, dice, Mahjongg set, board game, computer game, building blocks.

### 4.5 Asset inventory today

| Sheet | Contents | Guide | JSON |
|---|---|---|---|
| `players/light_space_mage` | Heal, space cast, staff strike | yes | **done** |
| `players/fire_mage` | Flame burst, firebolt, dagger slash | yes | **done** |
| `players/water_mage` | Breaker wave, water bolt, spear thrust | yes | **done** |
| `players/wind_mage` | Gust burst, wind blade, bow shot | yes | **done** |
| `players/earth_mage` | Stone eruption, stone shot, shield bash | yes | **done** |
| `players/dark_swordsman` | Mind jolt, mind hex, sword slash | yes | **done** |
| `NPCs/shopkeeper` | Buys a wrapped parcel; sells a green bottle | yes | **done** |
| `NPCs/traveling_merchant` | Buys a loose pouch; sells a rolled map | yes | **done** |
| `NPCs/village_elder` | Buys dried herbs; sells a woven charm | yes | **done** |
| `NPCs/village_priest` | Buys an incense bundle; sells a sun charm | yes | **done** |
| `NPCs/young_male_villager` | Buys and sells a wrapped parcel | yes | **done** |
| `enemies/undead_enemy` | normal skeleton, skeleton knight, death knight (7 rows each) | yes | **done** |
| `enemies/undead_tier2` | undead wolf, wight, lich (7 rows each) | yes | **done** |
| `bosses/undead_boss` | undead dragon, undead Fenrir, death monarch (9 rows each, 1536×6912) | yes | **done** |
| `objects/interactive_world_objects` | 16 objects × 3 rows: chest, healing potion, space potion, coin, gem, key, gravestone, checkpoint flag, crate, barrel, urn, wall torch, lever, spell scroll, healing shrine, relic | yes | **done** |
| `objects/interactive_minigame_objects` | 6 objects × 3 rows: deck of cards, dice, Mahjongg set, board game, computer game, building blocks | yes | **done** |
| `projectiles/projectiles` | 13 projectiles × 3 rows (flight, impact, deflection): arrow, thrown dagger, thrown shield, thrown spear, magic rock, fireball, wind slash, water ball, heal, space attack, mind attack, undead energy, thrown potion | yes | **done** |
| `games/playing_card` | Atlas, dungeon deck: card back, skeleton jester (joker), skeletal monarch (king), crypt queen, skeleton guard (jack), plain face, four suit symbols | yes | **done** |
| `games/hero_playing_card` | Atlas, hero deck: same layout; dark swordsman (joker), light-and-space mage (king), water mage (queen), earth mage (jack) | yes | **done** |
| `games/npc_playing_card` | Atlas, villager deck: same layout; young villager (joker), shopkeeper (king), village elder (queen), village priest (jack) | yes | **done** |
| `games/polyhedral_dice` | Atlas: D4–D20 in bone and slate, six pip stamps | yes | **done** |
| `tilesheets/dungeon_parallax` | Scenery behind dungeon levels: far wall, middle arcade, near ribs (three 2000×600 strips) | yes | **done** |
| `tilesheets/graveyard_parallax` | Scenery behind graveyard levels: sky and cathedral, boundary wall, branches and crypt. Images are as generated and marked not ready (see §4.4c) | yes | **done** |
| `menus/welcome_screen` | Framed stone panel for the title screen, 9-frame light pulse | yes | **done** |
| `menus/main_menu_background` | Gothic framed panel for the hero, level and settings screens, 9-frame light pulse | yes | **done** |
| `tilesheets/old_stone_dungeon` | 40 tiles: floors, platforms, stairs, walls, ceilings, details | yes | **done** |
| `tilesheets/ruined_graveyard` | 40 tiles (one blank): ground, platforms, 45° slopes, entrance, ruins, props | yes | **done** |

Each JSON was generated from its guide and verified against the PNG: image size, grid, the SHA-256 printed in the guide, every row assigned exactly once, and measured bounds matching the sizes the guides quote.

All six hero sheets share one 14-row layout: idle, run, jump, three attacks (listed above), hit, death, teleport out/in, crouch, crawl, fly up, flight. In every hero sheet the first attack is a short-range spell, the second a ranged or targeted spell, and the third a physical weapon attack (the light and space mage's first is a heal).

All five NPC sheets share one 12-row layout: idle, walk, death, take a hit, receive healing, buy, sell, wave, talking, hide, teleport out, teleport in. `buy` and `sell` are named from the NPC's point of view, and their `trade` events mark the frames where goods and payment visibly change hands; the game decides what is actually traded. The young villager's buy row runs in the opposite order to the others (he pays first). `data/npcs.json` holds what they do (§16.7).

Not yet in the repository: sound effects.

**Cards.** Each card is a PNG with no lettering and a quiet reserved area that the game writes into, plus a guide and a JSON file (`dungeon-scroller/card@1`):

```json
{
  "schema": "dungeon-scroller/card@1",
  "image": "light_space_mage_card.png",
  "size": { "w": 1000, "h": 1400 },
  "subject": { "kind": "player", "sheet": "../sprites/players/light_space_mage_spritesheet.json", "entity": "light_space_mage" },
  "textArea": { "x": 450, "y": 680, "w": 500, "h": 650 },
  "guideTextArea": { "x": 450, "y": 952, "w": 490, "h": 364 },
  "textBackground": "#010921",
  "textTone": "light"
}
```

- `subject` ties the card to a sheet entity, so the selection screen can find a character's card (and the reverse) without a separate table.
- `textArea` is in card pixels and scales with the displayed card. Every card is 1000 × 1400, but **each card has its own text area**, so the layout adapts to the rectangle it is given (font size and line count are fitted to it) and never assumes a fixed position. Where the art allows, `textArea` is extended beyond the guide's rectangle over pixels measured to be just as dark and empty, keeping clear of the figure, border and corner ornaments; the guide's original is kept as `guideTextArea`. The game lays out name, statistics and abilities from the gameplay catalog inside it as an HTML overlay; `textTone` (`light` or `dark`) and `textBackground` (the measured average colour of the area) choose a readable text colour.
- Cards are listed under `assets.cards` in `dungeon.json`. Cards are 5:7 and are drawn with smooth scaling when shown smaller than native size, nearest-neighbour when larger.

**Everything has a card with JSON** — 62 in all: 6 heroes, 6 enemies, 3 bosses, 5 NPCs, the 16 world objects and the 6 mini-game objects. Text areas vary with the artwork: hero cards have the most room (about 500 × 650 and up), NPC cards about 500–530 wide by 410–550 tall, and most object, enemy and boss cards stay close to the guide's rectangle (about 500 × 380), with a few taller ones. Three mini-game cards are named differently from the object they belong to: *Playing Card Deck* is the deck of cards, *Dungeon Dice* the dice, and *Chess Set* the folding board game (confirmed). The game shows hero cards on the selection screen and merchant cards in their shops; the rest are not used yet.

**When a guide and this design disagree, this design wins.** The markdown guides are the source for facts about the art (grid, rows, measurements); rendering and gameplay choices — scaling filters, text areas, collision, timing — follow this document and the JSON files.

**Projectiles and travelling effects.** The guides state that bolts, breath streams and arena effects are not part of the character sheets. Where an ability has no projectile sprite — neither rows in its own sheet nor a dedicated effect sheet named in the catalog — the game draws it with a **particle effect** tinted to the character's magic colour. Supplying a sprite later replaces the particles without code changes.

---

## 5. Architecture

```
js/
  main.js            boot: load config, show title screen
  config.js          fetch + validate dungeon.json and catalogs, resolve relative paths
  assets/            loader, sheet slicing, animation building, audio decoding
  sim/               the simulation — no PixiJS, no DOM, no fetch
    world.js         entities, fixed-step update, events out
    physics.js       movement and tile collision
    physicsBridge.js real physics for objects, joined to the above (§7.1)
    combat.js        hit boxes, damage, status
    actor.js         state machines for players, enemies, bosses, objects
    controllers/     keyboard.js, ai.js, (future) remote.js
  level/             schema, static loader, procedural generator, (future) remote provider
  render/            PixiJS stage, camera, tile layers, sprite views, effects
  ui/                HUD, menus, card and level selection, speech bubbles
  audio/             buses, music, effects
  speech/            speech bubbles, the browser's voice, Pocket TTS, character lines
```

**The central rule:** `sim/` knows nothing about drawing, keyboards, or the network. Each tick it receives *intents* (move left, jump, attack 2) from one controller per actor and produces a new world state plus a list of events (`hit`, `died`, `picked_up`, `said`). Rendering, audio, HUD, and speech only read state and react to events.

This is what keeps the future open at low cost:

- A keyboard, an AI routine, a remote player, and a language model are all just controllers.
- The world state is plain serialisable data, so it can be sent over a socket or replaced by a server's snapshot.
- The same simulation code can run on a server for authoritative multiplayer.

**Main loop.** `requestAnimationFrame` drives rendering at the display's refresh rate. The simulation advances in fixed 1/60 s steps from an accumulator, and the renderer interpolates between the last two states, so motion is smooth on 120 Hz and 144 Hz displays and identical on every machine.

**Start-up sequence.**

1. Fetch `dungeon.json`; if it is missing, fetch `example.dungeon.json`. Then fetch all catalogs in parallel.
2. Show the title screen immediately; a click or key press there also unlocks audio.
3. Fetch every sheet and tileset JSON listed in `assets`, then their PNGs, with a progress bar.
4. For each sheet: decode, slice (§5.1), and build one animation set per player, NPC, enemy, boss, and object.
5. Go to character selection.

### 5.1 Sheet slicing

The boss sheet is 6912 px tall, taller than the 4096 px texture limit of some graphics hardware. The loader therefore never uploads a multi-entity sheet whole. For each entity it cuts that entity's block of rows out of the decoded image with `createImageBitmap(image, x, y, w, h)` and uploads the block as its own texture (a boss becomes 1536×2304). Frames are then rectangles within that texture. Sheets are not edited on disk, and the sheet JSON keeps describing the PNG exactly as delivered.

---

## 6. Display, camera, and zoom

- **Units.** One world unit is one source-art pixel. A tile is 96 units; a hero stands about 40 units tall.
- **Canvas.** Fills the whole browser window. Its backing store is sized in physical pixels (`CSS size × devicePixelRatio`), so it is sharp on HiDPI screens and stays sharp when the browser's own zoom changes.
- **Scale.** `scale = canvas width in physical pixels ÷ visible world width`. The default view is about 8 tiles wide, which shows a hero at roughly an eighth of the window height.
- **Pixel-perfect mode (default).** The scale is rounded to a whole number so every art pixel becomes an identical block of screen pixels. The canvas still fills the width; the number of visible tiles adjusts slightly instead. With this off, any fractional scale is allowed.
- **Sampling.** Nearest-neighbour everywhere; no smoothing, no mipmaps. The camera position is snapped to whole physical pixels to avoid shimmer.
- **Zoom.** `+` / `−` and the mouse wheel step the view between `minViewTiles` and `maxViewTiles`. In pixel-perfect mode each step is one whole device pixel per art pixel; otherwise one tile of view width. Zoom is remembered in `localStorage`. Zooming changes how much of the level is visible; it never changes game rules.
- **Camera.** Follows the hero with a small look-ahead (up to half a tile) in the direction of travel. The look-ahead follows movement speed and eases over about a second, so turning around never jolts the view; eases vertically only when the hero lands or leaves the dead zone, and clamps to the level bounds. Boss arenas lock the camera to the arena.
- **Layers, back to front:** parallax backgrounds, background tiles, rear details, terrain, objects, actors, effects and projectiles, foreground tiles, then the HTML layer (speech bubbles, HUD, menus).

---

## 7. Movement and physics

All values below are starting points held in JSON (`dungeon.json` for world values, the catalogs for per-character values) and are expected to be tuned by play-testing.

**Controls.** These are the defaults shipped in `example.dungeon.json`; a site can change them in `dungeon.json` and each player can rebind them in the settings screen (§4.1).

| Action | Key | Notes |
|---|---|---|
| Move | ← → | Walk |
| Run | hold Shift | Uses the `run` animation if the sheet has both; otherwise the one cycle, faster (§4.3) |
| Jump | Space | Hold longer for a higher jump |
| Crouch / crawl | ↓ / ↓ + ← → | Lower body box: ducks under projectiles and high swings, and fits through low passages |
| Drop through platform | ↓ + Space | One-way platforms only |
| Attacks 1, 2, 3 | Z, X, C | Character-specific abilities |
| Teleport | V | Short blink in the facing direction, costs MP |
| Fly | F | Toggle; ← → ↑ ↓ steer. Only if the character's `flight.mode` allows |
| Interact | E | Chests, levers, shrines, NPCs |
| Zoom | + / − / wheel | |
| Pause, mute | Esc, M | |

**Movement model.**

- Horizontal: acceleration toward a target speed and friction when no key is held, with reduced control in the air.
- Jump: launch velocity derived from the character's `jumpHeight`; releasing the key early cuts the rise for short hops.
- Forgiveness: about 0.1 s of "coyote time" after walking off a ledge and 0.1 s of jump buffering before landing.
- Gravity with a terminal fall speed; no fall damage in version 1.
- Hit reaction: brief knock-back and about 0.8 s of invulnerability with a flicker.

**Flight**, per character:

| `flight.mode` | Behaviour |
|---|---|
| `none` | Fly key does nothing. |
| `mp` | Drains `mpPerSecond` while airborne; flight ends and the hero falls when MP runs out. |
| `free` | Unrestricted. |

Entering flight plays `fly_up` once, then holds its last frame while hovering or rising and switches to the `fly` loop when moving horizontally. Gravity is off while flying.

**Collision.** Actors are axis-aligned boxes; terrain is the tile shapes of §4.4. Each tick moves on x then y and resolves against nearby tiles only.

- Stairs: steps of 16 px or less are climbed automatically, so stairs walk like a ramp.
- Slopes: the feet follow the surface line, with a downward snap so the hero does not hop when descending.
- One-way platforms: solid only when landing from above.
- Fast projectiles are swept so they cannot pass through thin walls.

**Crouching** has two uses. In combat the lower `crouchBody` box lets projectiles and high swings pass overhead. In levels it opens **low passages**: a standing hero is about 52 px tall and fits any one-tile gap, so a passage that forces a crawl must leave less than that. Crouched heroes are 29–37 px tall, so a low-passage tile should leave a **40 px gap** (solid from the top of the cell down to 56 px). Such a tile needs no new collision shape — it is a `rect` of `[0, 0, 96, 56]` — but the current tilesets do not contain one yet. A hero cannot stand up while under a low ceiling.

**Attacking in a jump.** A jump lasts about two-thirds of a second, and most abilities take a third of a second or more to wind up, so a full attack begun in the air would release as the hero lands. An ability used in the air therefore skips its wind-up: it starts `combat.airWindupFrames` frames (default 1) before its release frame and plays from there, so the shot or swing happens during the jump while the hero keeps moving along its arc. An ability with `"airWindup": true` plays in full.

**Attacking while moving.** Every ability can be used while jumping or flying, keeping the hero's momentum, except the earth mage's ground spires, which rise from the floor. On the ground, ranged abilities can be used on the move; a melee swing or close-range effect plants the hero's feet until it finishes. The attack pose shows in place of the run or jump pose while it plays.

**Scale reference** for level design and the generator: the hero is about half a tile tall; a jump clears 1.5 tiles vertically, and about 1.1 tiles horizontally at walking speed or 2 when running.

### 7.1 Real physics for objects

Status: **first step built.** One test room, crates and barrels, still water. Everything else in this section's "not yet" list is open.

**The idea.** The hero and the enemies move by our own rules (above): fixed jump heights, a moment's grace at a ledge, stairs walked without jumping. A physics engine cannot give that feel, and it stays. But *things* are better real: a crate that falls when pushed off a ledge, tips, stacks, can be stood on, and floats. Those are handed to a physics engine, and `js/sim/physicsBridge.js` joins the two.

**The engine** is the one from the Physics Workshop project (`jskenney/physics`), built there into one file and vendored here, so this site still has no build step (G4). It is used as a library: it draws nothing and touches no page. It works in metres with y up; the game works in art pixels with y down. **48 pixels are one metre** (a tile is two metres), and only the bridge converts.

**A level opts in.** Nothing changes for a level without a `physics` entry, and none of the existing levels has one.

```json
"physics": { "pools": [ { "col": 14, "row": 9, "cols": 6, "rows": 1, "inset": 20 } ] },
"entities": [
  { "type": "object", "id": "wooden_crate", "col": 8, "row": 6, "physical": true },
  { "type": "object", "id": "wooden_crate", "col": 24, "row": 8, "physical": true, "material": "stone" }
]
```

- `physics` may be `{}`. `pools` are rectangles of still water in tiles; `inset` lowers the surface by that many pixels.
- `wind` is a steady wind across the whole level, from -5 to 5: each unit is 1.5 m/s (72 px/s) to the right.
- `fans` are `{ col, row, dir }` with `dir` one of `right`, `left`, `up`, `down`: a grate against the back of its tile that blows for 7 m (336 px), 10 m/s at the grate falling to nothing at the end, in a stream as wide as the tile.
- `fires` are rectangles in tiles (`cols` and `rows` default to 1; `inset` lowers the top) that burn for ever unless loose water puts them out.
- `water` are rectangles in tiles filled with loose water when the level starts. A level's water is held to 720 drops, about 9 m², a little over two whole tiles: ask for more and every body of water is made shallower by the same share.
- **Signals.** There are four, numbered 0 to 3. A fan, tap, magnet or gear with a `signal` works only while that signal is on.
- `plates` are `{ col, row, signal, hold }`: a pressure plate on the floor of its tile. The hero, an enemy standing on it, or a physical thing lying on it presses it. Pressed once, it turns its signal on for good; with `"hold": true` the signal is on only while something is on it.
- A `lever` object placed with `"signal": n` turns that signal on for good when pulled. A `gate` placed with `"signal": n` opens when that signal comes on, and stays open.
- `taps` are `{ col, row, dir, signal }`: a pipe at the top of its tile that pours loose water the way it points (down unless told), 40 drops a second. Taps stop at 750 drops, leaving room for spells.
- `magnets` are `{ col, row, signal }`: a block in the middle of its tile that pulls steel things from up to 5 m (240 px), six times as hard as the engine's usual magnet. Only things placed with `"material": "steel"` are pulled.
- `gears` are `{ col, row, radius, speed, signal }`: a toothed wheel of that radius in pixels (60 if not given) on a pin through the middle of its tile. One with a `speed` (radians a second, clockwise) is driven; gears that touch turn each other.
- A physical object placed with `"hang": { "by": "rope" | "spring", "col": c, "row": r }` hangs from the middle of the underside of that tile, at the length it starts with. A rope lets it swing; a spring lets it bounce.
- An object whose catalog entry has `"physics": { "shape": "round" }` is a circle, not a box: it rolls. The barrel is. It is drawn end-on, as a barrel on its side is seen, turning as it rolls.
- `conveyors` are `{ col, row, cols, dir }` (`left` or `right`): a belt 14 px thick on the floor of its tiles that carries the hero, enemies and things at 144 px/s.
- `trampolines` are `{ col, row, cols }`: a pad on the floor of its tile that throws a hero who lands on it up at 1100 px/s, about 250 px, well over a jump. Things bounce on it too.
- `trapdoors` are `{ col, row, cols, signal }`: a slab across the top of its tiles that is a floor until its signal comes on, then falls with whatever is on it.
- `lifts` are `{ col, row, cols, to: { col, row }, speed, signal }`: a slab across the top of its tiles that travels to the other tile and back for ever (80 px/s unless told), or only while its signal is on. It carries whoever and whatever stands on it.
- `timers` are `{ seconds, signal }`: the signal comes on for good that long after the level starts.
- `temperature` is the level's warmth in °F (66 unless told). Ice melts above 32, faster the warmer; `heaters` are `{ col, row, signal }`, which warm what is within 4 m: ice melts faster and things that burn can catch.
- `fog` and `smoke` are rectangles in tiles. An enemy cannot see a hero through one. They drift with the wind and the fans at a fifth of the air's speed, and do not come back.
- `launchers` are `{ col, row, cols, dir }` (`up`, `left` or `right`): a pad on the floor of its tile that throws whoever lands on it at 1300 px/s, straight up (about 350 px) or up and across. A sideways throw carries the hero for 0.45 s before steering takes over.
- A physical object placed with `"pulley": { "with": "<name>", "wheel": { col, row } }` is joined by a rope over a wheel in the middle of that tile to the physical object placed with `"name": "<name>"`: when one goes down the other goes up.
- An object placed with `"physical": true` is moved by the engine. Its shape is its `box` from `data/objects.json`; what it is made of comes from the level's `material`, else the catalog's `physics.material`, else wood. The materials are the engine's: wood, stone, steel, rubber, foam, ice, cardboard, glass. Weight, grip, bounce and whether it floats all follow from that.
- Such an object keeps its other behaviour. A physical crate can still be broken for its loot.

**How the two meet.**

| Meeting | How it is done |
|---|---|
| The level | Every solid tile, stair step, platform and slope becomes a fixed body. Whole solid tiles side by side in a row are merged into one, so there are no seams to catch on. The level's side walls are bodies too. |
| Gates | A shut gate is a fixed body, removed when the gate opens. |
| The hero pushes | The hero is mirrored in the engine as a body *steered* to wherever our own rules put it: it shoves what it meets and cannot itself be shoved. |
| Pushing has weight | A hero walking into the side of a thing is held to the speed that thing can be shoved at: 110 px/s for anything up to 0.6 kg, slower in proportion above that. A thing with a wall, a shut gate or another blocked thing in front of it cannot be shoved at all. |
| Standing on things | Each thing lying square offers its top to our own collision as a one-way platform, so the hero lands and stands on it by the ordinary rules, and is carried when it moves. A tilted thing has no top to stand on. |
| The hero's weight | The mirror stops 6 px above the feet so that it never rests on what the hero stands on; instead the hero's weight is applied as a force at the feet. That is what sinks a floating crate under a hero. |
| The hero in water | See below. |
| Shots | A bolt, arrow or stone from either side stops at a physical thing (its real, tilted shape) and knocks it: 0.05 kg·m/s for each point of damage, 1.5 at most, applied where it hit. A hero's shot still breaks a breakable thing first. A shot that goes over or under a thing is not stopped. |
| Bursts | A burst from the ground throws the things standing in it upwards and outwards. |
| Enemies walking | A thing beside an enemy is a wall to it. A patrol turns round. A chaser hops onto or over anything up to 80 px high, and steps down off it (a crate's edge is not a ledge to it). Anything taller it leans on and shoves along: a force of 6 N plus 0.1 N for each point of its health, applied low down so that the thing slides and does not topple, until the thing is going at 0.6 of the enemy's speed; the enemy walks behind at the thing's speed. So a skeleton (30 health, 9 N) cannot shift a stone crate that a death knight (120, 18 N) can. Nothing shoves a thing that has a wall in front of it. Enemies stand on a thing's flat top as the hero does, are carried by it, and weigh on it. |
| Enemies seeing | A thing on the line between an enemy's eye and the hero hides the hero, as a wall does (checked every 8 px, so a narrow crate counts). |
| Crushing | A thing that overlaps the hero or an enemy and is closing on it at 4 m/s (192 px/s) or more hurts it: 3.5 × √mass (kg) × closing speed (m/s), 80 at most, at most once every 0.6 s for each pair. Speed is the faster of now and one step ago, because a thing that has just landed on the hero has already been stopped by the hero's mirror. A wooden crate (0.28 kg) off a ledge two tiles up does about 16; a stone one about 35. A thing the hero shoved in the last two seconds, or is standing on, does not hurt the hero. A `crush` event is sent. |
| The hero is moved | A thing that runs into the hero's side slides the hero along, if there is room: by its speed × 0.25 s × its share of the two masses, spread over a few steps. A light crate moves the hero a few pixels; a stone block more. |
| The hero is pinned | Things at rest on the hero's head that weigh 1 kg or more between them pin it: no jumping, no running, half speed, and 3 health for each kg twice a second. It can still walk out from under them. Lighter things can be carried, and jumped with. A hit from above does not pop the hero into the air as other hits do. |
| Melee swings | A hero's or an enemy's swing breaks a breakable thing in its box, and knocks one that does not break forwards and a little up. So an enemy can cut its way through cover. |
| Enemies in water | Set by `ai.water` in `data/enemies.json`. `walks` (the default, right for the undead): over 55% under it sinks (200 px/s at most) and walks along the bottom at 0.6 of its speed, and never drowns. `floats`: it is held up as a swimming hero is, head out, and swims at 0.6 speed (the undead wolf). `drowns`: it sinks, and after `ai.breath` seconds (4 if not given) right under it loses 10 health a second. No enemy in the catalog drowns yet. Up to 55% all of them wade at 0.8. Hovering enemies ignore water. |
| Breaking | A breakable thing leaves the engine as soon as it starts to break, so it stops blocking at once. |
| Water | A pool is the engine's still water: things lighter than water float with their density's share under the surface, heavier things sink. A thing dropping in reports a `splash` event. |

**The hero in water.** How much of the hero's box is under a pool's surface decides what it does. The rules are the hero's own (`hero.js`); the bridge only answers "how deep" (`waterOn`).

| Depth | What happens |
|---|---|
| Under a fifth | Nothing. |
| Up to 55% (about the waist) | Wading: walking at 0.8 of its speed. Jumping, crouching and running are as on land. |
| 55% and over | Swimming. No crouching and no running; sideways speed is 0.6 of walking. |

- **Floating.** A swimmer left alone settles with 72% of itself under and its head out. Dropped in from a height it goes under, never as far as the bottom of deep water, and bobs back up. Water takes the speed off a rise or a fall (drag 3.5 per second; never faster than 170 px/s down or 250 px/s up).
- **Diving.** Down sinks the hero, to the bottom if held. Letting go floats it back up. Up, or jump held, swims towards the surface.
- **Jump.** Right under water it is a stroke upwards (250 px/s). With its head out it is a leap: 85% of a jump from the ground, going at once the way it is pointed at walking speed, so the hero gets out onto a bank and over something floating in the way.
- **Standing on something that floats** is standing: the water does not lift the hero off a crate it is on, so the crate still sinks under its weight.
- **Entering fast** (over 200 px/s) makes a `splash` event.
- **Pose:** the `fly` frames when swimming along, a `jump` frame when treading water. There is no swimming art.
- **Breath.** A hero right under water has 8 seconds of breath, shown as an Air bar on the HUD while it is not full. It comes back in 2 seconds in air. With none left the hero loses 4 health a second, with no knock or stagger, so it can still swim up; left there it dies. Flying heroes ignore water.

**Wind and fans.** The bridge asks the engine how the air is moving at a spot (`air`), which is the level's wind plus any fan blowing there.

- **Things** are blown by the engine itself, light ones most.
- **The hero** is carried sideways at 0.2 of the air's speed on the ground and 0.5 in the air, and not at all when swimming. A draught up or down only ever hurries the hero the way it blows. Because a hero's gravity is five times the real thing, the draught is made as much stronger (12 per second): a fan blowing up lifts a hero off the floor and holds it about two tiles above the grate until it steps out of the stream.
- **Enemies** are carried sideways the same way. **Shots** are bent a little (0.4 per second towards the air's speed).

**Fire.** `flames` is every place alight: the level's fires that are not out, and things that have caught.

- **Catching.** The engine's rule: a thing that burns (wood, cardboard, foam, rubber) catches after 1.5 s hot enough, which for wood means within about 13 px of a flame. Stone, steel and ice do not burn. Wet things do not catch.
- **Burning.** A burning thing is itself a flame, lights its neighbours, shrinks, and in the end is gone, with its object. Its sprite is darkened and shrinks with it.
- **Hurting.** The hero or an enemy overlapping a flame loses 6 health every half second (`scorch` event), with no knock.
- **Putting out.** Loose water on a level's fire puts it out for good (`douse` event).

**Loose water.** The engine's drops. They pour, find their own level, float and push things, and put out fire, all inside the engine. For the hero and enemies, `waterOn` falls back to the drops when no pool is there: it finds the surface from the drops beside and in the box, and asks that there be enough of them to be water and not spray. From there swimming, wading and breath are the same as in a pool.

**The mages' elements.** An ability in `data/players.json` may have an `"element"`: `fire`, `water`, `wind` or `earth`. The fire, water, wind and earth mages' two spells have theirs; melee attacks, the wind mage's arrow, and the light mage and dark swordsman have none. In a level without physics an element does nothing.

| Element | A shot | An area ability |
|---|---|---|
| fire | Sets alight the physical thing it hits, if that can burn and is not wet. Lights again a level's fire that water put out, once that has dried. Goes out if it flies into water. | Sets alight every physical thing in its box that can burn, and lights again a put-out fire it reaches. |
| water | Ends as 6 drops of loose water thrown on the way it was going, where it hits anything, and at once if it flies into flames. That is enough to put out a level's fire or a burning thing. | Throws a wave of 12 drops forwards through its box. |
| wind | Knocks the thing it hits three times as hard as its damage would. Sends loose water within 40 px of its path flying along with it. One that has passed through flames carries fire, and then lights what it hits as a fire shot does. | Blows every thing in its box away and sends the loose water in it flying. If there are flames in the box it fans them: everything in the box that can burn catches. |
| earth | Knocks two and a half times as hard. | Throws every thing in its box into the air. |

- **Enemies and bosses** have elements the same way, on an attack in `data/enemies.json` or `data/bosses.json`: on a shot, a swing, a burst from the ground, a boss's breath, landing or shockwave. Set so far: the lich's burst is earth, the dragon's breath is fire and its landing earth, and Fenrir's shockwave is earth. The boss arenas have no physics yet, so only the lich's shows in play.
- **Fire, wind and earth do not break a physical crate open;** they burn, blow or throw it. A crate that burns away leaves no loot. Water and attacks with no element break it as before.
- **Spell water** dries up after 15 seconds, and the oldest of it gives way when the engine's 900 drops are all in use. A level's own water never does: it is held to 720 drops (if a level asks for more, each body of water is made shallower by the same share), so there is always room for spells.

**When the engine is made.** The bridge builds the engine's scene as the level is read, and makes the engine once everything the level starts with is in (`start`, or the first time the engine is needed). That is what lets a thing be joined to the background by a rope or a spring, which the engine can only do when it is made.

**Tops that carry.** Besides a level's things, the bridge offers the game's own collision the tops of lifts and gears (one-way platforms) and of conveyors and trampolines (solid). Whoever has any part of their feet on one is carried by however far it moved in the step: a lift by its travel, a gear by its rim's speed, a conveyor by its belt.

**How the parts are drawn.** There is no art for the physics' parts. They are drawn as shapes, and those shapes are shown through a picture with one dot to each art pixel, so they have the same blocky grain as the pixel art round them and no smooth edges. Proper sprites would replace this.

**Ropes.** Up, beside a rope or a spring that a thing hangs from, takes hold of it. The hero can attack from it, with any ability. A chasing enemy under a hero who is up a rope takes hold and climbs after at 80 px/s, and lets go when the hero is no longer above it. On the rope, up and down climb at 110 px/s between the hook and the thing, the hero's weight is felt at the thing's end, and jump lets go with a hop the way the hero is steering. Being hurt, stunned or killed lets go too.

**Signals.** The bridge keeps the four signals: one is on if it has been turned on for good (a lever, or a plate that does not need holding) or a hold plate for it is down now. Each change is passed to the engine, which starts and stops what waits for it. Saved games keep the signals that are on for good.

**Order within a step:** the hero moves by our rules (with the push limit applied) → things that are breaking are taken out of the engine → the mirror is steered and the hero's weight applied → the engine steps → every thing's place and tilt are read back, its platform moved, and the hero carried.

**Saved games** keep each physical thing's place and tilt; it is put back at rest.

**It is deterministic:** the same inputs give the same result, like the rest of the simulation (tested).

**Not yet.**

- The hero has no swimming art, and flies through water as through air. Abilities work under water as they do on land.
- A swimmer cannot push a floating thing that is against a bank; it has to leap over it.
- An enemy shoving a thing cannot be seen to lean: it uses its walking frames.
- Enemies are not pinned or squashed by a thing at rest on them, only hurt by one that lands fast.
- Not wired in from the engine: rules, and things that break into pieces.
- A round thing has no top to stand on. Things added while playing cannot be hung.
- Enemies climb ropes only straight up after a hero above them; they do not attack on the way or hang about. Plates do not feel loose water. A pulley's rope cannot be climbed.
- A water spell does not make a pool to swim in (its water dries up). The lich's bolts and the Death Monarch's have no element: their art is neither fire nor water.
- The knock strengths, the water in a spell, burn and drowning rates and fan strength are numbers nobody has played.
- Loose water is small (a level's own is held to 720 drops, under three tiles' worth) and is not saved: a loaded game starts it again where the level put it. Enemies in it behave as in a pool.
- The engine simulates every thing in the level all the time. Long levels will need far-off things put to sleep.
- Pools, loose water, flames and fans are drawn as plain shapes, not art, and not in the engine's own style. Loose water is redrawn drop by drop every frame; its cost has not been measured.
- No art for wet, broken or half-sunk things beyond tilting the sprite.

---

## 8. Combat and gameplay

**Resources.** HP and MP per character. MP regenerates slowly; HP does not. Both are restored by potions and healing shrines.

**Attacks.** Each hero has three ability slots whose behaviour is declared in the player catalog: `melee` (a hit box during chosen frames), `projectile` (spawned at a chosen frame), `heal`, or `area`. The moment of effect comes from the animation's `events`, so a swing damages when the art shows it landing. Projectiles without sprite art are drawn as particle effects (§4.5).

**Touching enemies.** A hero whose body overlaps an enemy's body takes that enemy's `touchDamage` — about half its light attack — and is pushed back; the short invulnerability after any hit stops it repeating. A boss's touch damage doubles while it is charging, leaping or diving. `rules.touchDamage` turns this off for a site.

**Damage.** Attack boxes overlap body boxes. A hit applies damage, knock-back, the `hit` animation, a short hit-stop for impact, and a floating damage number.

**Objects** (all present in the object sheet):

| Object | Behaviour |
|---|---|
| Gold coin, gem | Score pickup |
| Healing potion / space potion | Restore HP / MP |
| Spell scroll | One temporary boost, chosen by chance |
| Iron key | Opens one locked chest or grate |
| Treasure chest | Interact to open; releases loot |
| Lever | Toggles a linked grate, platform, or door |
| Crate, barrel, burial urn | Breakable; may drop loot |
| Gravestone | Decoration, or an enemy spawn point |
| Wall torch | Light source |
| Checkpoint flag | Save point: sets the respawn position and refills HP |
| Healing shrine | Refills HP and MP, with a cool-down |
| Dungeon relic | Level goal; appears after the boss falls |

**Lives and failure.** On death the hero respawns at the last checkpoint flag (or the level start) and loses one life. The lives count comes from `rules.lives` and defaults to **9999**, which is effectively unlimited. At zero lives the level ends in a game-over screen. Levels may override the count.

**Level loop.** Enter → explore, fight, collect, use keys and levers → reach the boss arena → defeat the boss → take the relic → results screen (time, score, deaths).

**HUD.** Hero portrait, HP and MP bars with numbers, lives, score, keys held, ability icons with MP cost and cool-down, and a boss health bar during boss fights.

---

## 9. Enemy and boss behaviour

Enemies act on their surroundings through an `AIController` that reads the world and emits the same intents a keyboard would.

**Sensors, sampled each tick:** floor ahead (ledge check), wall ahead, distance and direction to the nearest hero, clear line of sight, own HP fraction, whether a hero is inside an attack's reach.

**States:** `idle` → `patrol` → `alert` → `chase` → `attack` → `recover`, plus `hurt`, `retreat`, and `dead`. Transitions and numbers come from an archetype named in the enemy catalog:

| Archetype | Behaviour | Used by |
|---|---|---|
| `walker` | Patrols a platform, turns at ledges and walls, chases on sight, melee in reach | Normal skeleton |
| `guard` | Holds a post, advances slowly, favours heavy attacks, does not leave its platform | Skeleton knight, death knight, wight |
| `pouncer` | Fast approach, leaps at range, backs off after attacking | Undead wolf |
| `caster` | Hovers, keeps distance, fires projectiles, repositions when approached | Lich |

Each enemy entry sets sight range, speeds, attack choice weights, cool-downs, and whether it may leave its platform or drop off ledges.

**Bosses** use a scripted phase machine. Phases switch at HP thresholds; each phase has a weighted list of attack patterns with visible wind-ups (the `durations` of the wind-up frames), and `fly` is used for repositioning. Boss fights take place in a closed arena with a locked camera.

---

## 10. Levels

### 10.1 One schema, several sources

Every level, whatever its origin, is the same JSON document. The game asks a `LevelProvider` for a level and does not care where it came from.

| Provider | Version | Source |
|---|---|---|
| `procedural` | 1, built first | Seeded generator in the browser |
| `static` | 1 | A file in `levels/` |
| `remote` | future | Backend or local AI, via `dungeon.json` → `api` |

```json
{
  "schema": "dungeon-scroller/level@1",
  "id": "crypt-01",
  "name": "The Lower Crypt",
  "tileset": "old_stone_dungeon",
  "size": { "cols": 120, "rows": 14 },
  "palette": ["", "floor_center_a", "fill_a", "platform_center", "stairs_right"],
  "layers": {
    "background": [[0, 0, 0], [0, 0, 0]],
    "terrain":    [[0, 0, 3], [1, 1, 1]],
    "foreground": [[0, 0, 0], [0, 0, 0]]
  },
  "spawn": { "col": 2, "row": 11 },
  "entities": [
    { "type": "enemy",  "id": "normal_skeleton", "col": 14, "row": 11, "lines": { "alert": ["…bones…"] } },
    { "type": "object", "id": "checkpoint_flag", "col": 40, "row": 11 },
    { "type": "object", "id": "lever", "col": 52, "row": 8, "link": "grate-1" },
    { "type": "boss",   "id": "death_monarch", "col": 110, "row": 11 }
  ],
  "regions": [ { "type": "boss_arena", "col": 100, "row": 2, "cols": 20, "rows": 12 } ],
  "music": "crypt_theme",
  "rules": { "lives": 9999 }
}
```

A level may also have a `physics` entry, and objects placed with `"physical": true`; see §7.1. Layer cells are indexes into `palette` (0 is empty), which keeps files small and readable. Collision comes from each tile's `shape` in the tileset JSON; a level can add an explicit `collision` layer to override it.

**Level editing tools.** Version 1 uses only this JSON format, written by the generator or by hand. A documented later enhancement is an importer for maps drawn in *Tiled*, a free visual map editor, so levels could be painted with a mouse instead of typed as numbers. Nothing in the format prevents this.

### 10.2 Procedural generator

Built in `js/level/generate.js`, with the seeded random source in `js/level/random.js` and the completion check in `js/level/reach.js`. All three are pure, so they run in the browser, in tests or on a server.

- **Seeded and repeatable.** The same seed, theme, length and difficulty always give the same level, on every browser. The seed is shown during play and in the pause menu, and the whole recipe is written into the address bar (`?seed=…&theme=…&length=…&difficulty=…`) so a level can be shared or replayed. Leaving the seed blank picks a random one.
- **Built from sections.** A level is a chain of sections chosen by weighted chance:

  | Section | What it is |
  |---|---|
  | Run | 3–7 tiles of flat floor, sometimes with a crate, barrel or urn |
  | Climb / descend | One to three flights of stairs (or slopes, depending on the tileset) |
  | Ledge up / down | A one-tile step up to jump, or a one- or two-tile drop |
  | Pit | A one-tile gap; from difficulty 3, sometimes two in a row |
  | Bridge | A longer pit crossed on single platforms level with the floor |
  | Stack | Platforms climbing to a reward (gem, potion, scroll or chest) |
  | Ceiling | A low-roofed stretch, in tilesets that have ceiling tiles |
  | Gate | A doorway closed by a gate, with its lever before it, or locked with its key on a platform before it; at most two per level |
  | Rest | A checkpoint flag, sometimes with a healing shrine; placed at least every 26 tiles or so |
  | Boss arena | A checkpoint, then 16 tiles of flat floor with the boss and the relic |

  Hazards are never placed back to back, and the floor stays within a band of six rows.
- **Always completable on foot.** Every layout must pass the completion check before it is accepted. The check trusts only moves every hero can certainly make — walk, drop any distance, jump up one tile, jump a one-tile gap, jump onto a platform overhead, drop through a platform — with the limits worked out from the heroes' own jump height and walking speed. Flight and teleport are never assumed. A layout that failed would be replaced by the next one in the seed's own sequence; in testing none has needed it.
- **Difficulty budget.** Each flat stretch spends a budget on enemies; the budget grows with the chosen difficulty (1–5) and along the level, and dearer enemies only appear at higher difficulty. No enemy is placed near the start.
- **Any tileset.** The generator writes a character map and `js/level/build.js` picks the art, so a new tileset with the same `runs` and shapes works without code changes.
- **Output is an ordinary level document.** *Save level file* in the pause menu downloads it as JSON, ready to add to `levels/`. The document also carries the generator's recipe.

**Visible in play:** everything the generator places appears and works: enemies, objects, gates, the boss in its arena, and the relic once the boss is beaten. Low crawl passages will be added as a section when the low-passage tile exists.

**How it was checked.** Tests generate 300 levels across all difficulties and lengths and confirm each is valid, completable by the check, repeatable from its seed, and has every placed thing standing on something. Separately, a simple bot that only walks right and jumps at gaps and walls completed 120 of 120 generated levels on both tilesets using the real physics.

---

## 11. Game flow and screens

1. **Title** — title art, "press any key" (also unlocks audio), settings.
2. **Character selection** — a row of cards from `assets/cards`, with name, blurb, HP, MP, flight type, and the three abilities, read from the player catalog. The selected hero's idle animation plays alongside.
3. **Level selection** — static levels from `data/levels.json`, plus "Random dungeon" with theme, difficulty, length, and an optional seed. (Later: "Join game" and missions.)
4. **Play** — canvas with HUD.
5. **Pause** — resume, restart from checkpoint, settings (volumes, key rebinding, zoom, pixel-perfect), quit to menu. Settings are also reachable from the title screen.
6. **Results / game over** — statistics; next level, retry, or menu.

Settings, key bindings, last hero, and best results are saved in `localStorage`.

---

## 12. Audio

Built in `js/audio/`. **No sound-effect files exist yet**, so every effect is a synthesized stand-in.

**Music is MIDI.** `assets/music/slow` holds pieces for exploring and `assets/music/fast` pieces for boss fights. A music entry in `data/audio.json` may be a `playlist` of `.mid` files (`order`: `shuffle` or `listed`); the game reads them itself (`js/audio/midi.js`: tempo changes, running status, sustain pedal) and plays them with a built-in piano-like voice made from oscillators, so no sound font or library is needed. Notes are handed to the audio clock about a second and a half ahead, pieces follow one another with a short pause, and a playlist of one repeats. Today `level` plays the two slow pieces and `boss` the fast one; a boss fight switches to the boss list and back when the boss falls. Menus and the results screen are silent. Pausing the game holds the music at its place, and resuming carries on from there; shops and mini-games do not pause it. A recording (`files`) can still be used for any entry instead. The built-in voice is plain; it stands in for a proper instrument sound, which would need sampled audio.

- **Buses.** Music, effects and voice, each with its own volume, under an overall volume. Defaults come from `dungeon.json` → `audio`; the player changes them in Settings (stored in the browser), and the mute key silences everything.
- **Cues.** The game plays sounds by cue name: `jump`, `land`, `swing`, `shoot`, `cast`, `heal`, `hit`, `hurt`, `defeat`, `coin`, `pickup`, `key`, `chest`, `break`, `lever`, `gate`, `locked`, `checkpoint`, `shrine`, `teleport`, `fall`, `respawn`, `alert`, `growl`, `boss`, `phase`, `shockwave`, `breath`, `complete`, `gameover`, `ui`. Each simulation event maps to one cue (a melee ability to `swing`, a coin to `coin`, a boss changing phase to `phase`, and so on).
- **Files.** `data/audio.json` gives a sound file for any cue, as a list of alternative formats; the first one the browser can play is used:

  ```json
  "sounds": { "coin": { "files": ["../assets/sfx/coin.ogg", "../assets/sfx/coin.m4a"], "volume": 0.8 } },
  "music":  { "title": { "files": ["../assets/music/title.ogg"] },
              "level:old_stone_dungeon": { "files": ["../assets/music/crypt.ogg"], "volume": 0.7 },
              "boss": { "files": ["../assets/music/boss.ogg"] } }
  ```

- **Stand-ins.** A cue with no file plays a short synthesized sound made of tones and filtered noise (`js/audio/synth.js`), so the game is not silent before real effects exist. Adding a file for a cue replaces its stand-in; `audio.standIn: false` turns them all off.
- **Variation and position.** File-based effects play at a slightly random pitch so repeats do not grate, and every effect is panned left or right by where it happens on screen. The same cue is never started twice within a few hundredths of a second.
- **Music.** Tracks are named by moment: `title` on the menus, `level` (or `level:<tileset id>` for one theme) during play, `boss` during a boss fight, `complete` on the results screen. Tracks stream, loop and cross-fade. A moment with no track is silent.
- **Quality and formats.** Source material at 48 kHz stereo. Music as high-bitrate Ogg Opus with an AAC (`.m4a`) alternative; short effects as FLAC or WAV, or Ogg.
- **Autoplay.** Browsers block sound until the user presses or clicks something; the audio system starts on the first such moment.

---

## 13. Dialogue and speech

Built in `js/speech/` and `js/ui/bubbles.js`.

- **Lines are data.** Each hero, enemy and boss entry in the catalogs may carry `lines`, keyed by moment, each a list to choose from:

  | Who | Moments |
  |---|---|
  | Hero | `start`, `kill`, `lowHp`, `death`, `bossFight`, `complete` |
  | Enemy | `alert` (on first seeing the hero), `death` |
  | Boss | `fight`, `phase2`, `phase3`, `death` |

  A first set of short lines is in place for every character; they are placeholders to be rewritten freely. A character with no lines stays silent.
- **Pacing.** `js/speech/lines.js` decides who speaks. The hero always speaks at the start of a level, on dying and on finishing; says a low-health line once per life; and comments on some kills. Enemies share one voice: at most one alert line every three seconds, and only some of the time. A boss always announces the fight, each phase and its defeat, and the hero answers the challenge a moment later. A line is not repeated twice running.
- **Speech bubbles.** An HTML element that follows the speaker's head, with a tail pointing at them. Text is typed out, held for a time that grows with its length, then faded. Heroes, enemies and bosses have different bubble colours. Bubbles stay sharp at every zoom, are kept inside the window, and hide when their speaker is off screen. Each speaker has one bubble at a time.
- **Spoken voices.** `js/speech/speech.js` sends every line to the bubbles, and the *Spoken voices* choice in Settings decides whether it is also heard: *Off*, *The browser's voice* (lower for enemies, slow and deep for bosses), or *Pocket TTS*. Stage directions such as `*snarl*` are shown but not read. `speech.provider` in `dungeon.json` (`bubble`, `webspeech`, `pocket`) sets the starting choice.
- **Pocket TTS** (`js/speech/pocket.js`) is Kyutai's natural-voice model running in the player's browser, in a Web Worker on the CPU: pocket-tts-js 0.1.0 on ONNX Runtime Web 1.20.0 with one pinned model revision, the same pieces and the same way of driving the worker as the EPUB reader it was taken from.
  - *Download.* Nothing is fetched until the player picks Pocket TTS and presses Download (about 170 MB for the 8-bit model, 431 MB for full precision; the browser keeps it). A site default of `pocket` does not download on its own. The precision is set by `speech.pocket.fullPrecision` and can be changed by the player.
  - *Where files come from.* `speech.pocket.files` is a folder holding `lib/`, `ort/` and `model/`, filled by `tools/fetch-pocket.sh` or by the reader's script; pointing it at the reader's `pocket/` folder shares one copy. Each part is used from there only when complete, and otherwise comes from jsDelivr and Hugging Face if `speech.pocket.allowCdn` is true. The folder is git-ignored; `checksums/pocket.sha256` pins its files.
  - *Voices.* A character's `voice` in its catalog is the name of a built-in voice (alba, azelma, cosette, eponine, fantine, javert, jean, marius), or `{ "clip": "…wav", "name": "eponine", "pitch": 1 }` for a voice copied from a recording of up to 10 seconds, with the built-in voice to fall back on. A catalog's `defaults.voice` covers every entry in it. Today: shopkeeper alba, travelling merchant javert, village elder eponine, village priest jean, young villager fantine, every enemy and boss marius. Heroes have none and use `speech.pocket.defaultVoice`, which is null (silent) in the example. Copying a recording needs one more model file (`tools/fetch-pocket.sh --cloning`); without it those characters use their fallback voice.
  - *Timing.* A line is turned into audio at the moment its speech bubble appears, one line at a time, and is heard as soon as it is ready; one still not ready after 4 seconds is dropped. Audio for a line already spoken is kept in memory for the session, so repeats are instant. `pitch` on a voice may be a range, `[low, high]`: each individual then gets its own pitch within it, which is how the enemies, who all use marius, are told apart. Audio plays through the voice volume.
  - *Credit.* The model and voices are © Kyutai, CC BY 4.0; Settings shows the credit and the fetch script writes a NOTICE beside the files.
- **Later:** a high-quality voice model running in the browser, with a voice per character, as another provider behind the same call; and lines supplied by a server or AI (§15) through the same path. NPC conversations wait on NPCs being placed in levels.

---

## 14. Quality, accessibility, and performance

- Only tiles and actors near the camera are drawn and simulated in detail; distant enemies sleep.
- Sprites sharing a texture are batched; tile layers are drawn in chunks.
- Target: steady 60 simulation ticks per second and display-rate rendering on integrated graphics.
- Key bindings are remappable; text sizes follow browser settings; screen shake and flashes can be reduced; nothing is conveyed by colour alone.
- A debug overlay (toggle key) shows collision boxes, hit boxes, AI state, frame time, and the level seed.

---

## 15. Future enhancement: optional backend, multiplayer, and AI

Version 1 never contacts a server. The design below is documented so that nothing built now has to be undone.

**Configuration.** `dungeon.json` → `api` changes from `null` to something like:

```json
{
  "base": "https://example.org/dungeon/api/",
  "levels": "levels",
  "missions": "missions",
  "socket": "wss://example.org/dungeon/ws",
  "speech": "tts"
}
```

Every feature degrades to the offline behaviour when its entry is absent.

| Capability | How it attaches |
|---|---|
| Levels and missions from a server | A `remote` `LevelProvider` fetches the same level schema (§10.1). A mission wraps a level with objectives, briefing text, and rewards. |
| Multiplayer | A `RemoteController` feeds other players' intents or positions into the simulation over a WebSocket. Later, the server runs the same `sim/` code and is authoritative; clients predict locally and reconcile. |
| Player communication | Chat messages travel on the same socket and appear as speech bubbles over the sender, with an optional chat log. |
| AI director | A local or hosted model generates levels and missions in the level schema, and may place or adjust entities during play. |
| AI-played NPCs and enemies | The model acts through the controller interface: it receives a compact view of nearby state and returns intents and lines to speak. |

**World snapshot.** The state exchanged with a server is the simulation's own entity list:

```json
{ "tick": 18230, "entities": [
  { "id": "e17", "kind": "enemy", "type": "lich", "x": 4310, "y": 912, "vx": -40, "vy": 0,
    "facing": "left", "state": "attack2", "hp": 34, "hpMax": 60 }
] }
```

**Security notes for that phase:** HTTPS and `wss://` only; the server's address comes only from `dungeon.json`; all text from other players or an AI is inserted as text, never as HTML; level documents from a server are validated against the schema before use.

---

## 16. Build plan

Each phase ends with something that can be opened in a browser and checked.

| Phase | Deliverable |
|---|---|
| **0. Asset JSON** | **Done:** JSON for every sprite sheet, tileset and hero card, `example.dungeon.json`, and the gameplay catalogs in `data/` with drafted boxes. Boxes and values are refined through the viewer and play-testing. |
| **1. Skeleton, viewer and shell** | **Done:** `viewer.html`; configuration loading with the `example.dungeon.json` fallback; vendored PixiJS; the asset loader; and the game shell in `index.html` (§16.2). |
| **2. Simulation core** | **Done:** fixed-step world, tile collision for every shape, the hero controller, the level format with loader and builder, two test courses, the debug overlay and in-browser tests (§16.3). |
| **3. Procedural levels** | **Done:** seeded generator with section templates and a completion check, the Random dungeon options on the level screen, replay and sharing by seed, and saving a generated level as a file (§10.2). |
| **4. Combat and enemies** | **Done:** abilities with damage and effects, particle projectiles, four enemy behaviours, touch damage, hit reaction, death, respawn and game over, health bars and damage numbers (§16.4). |
| **5. Objects and rules** | **Done:** pickups, chests, keys, breakables, checkpoint flags, shrines, levers and gates, loot drops, the relic as the level goal, and the results screen (§16.5). |
| **6. Bosses** | **Done:** phases, five attack types, the locking arena with its camera, the boss health bar, defeat and restart rules, and an arena level per boss (§16.6). |
| **7. Front end** | Title, character cards, level selection, pause and settings including key rebinding, saved preferences. |
| **8. Audio and dialogue** | **Engine done:** sound buses and volume settings, cue-based effects with synthesized stand-ins, streaming music with cross-fades, speech bubbles, character lines with pacing, and optional reading aloud (§12, §13). MIDI music plays from `assets/music` through a built-in voice. **Waiting on assets:** sound-effect files, to be listed in `data/audio.json`. |
| **9. Polish** | Parallax backgrounds, lighting from torches, particles, performance pass, accessibility options. |
| **Later** | NPC behaviour, gamepad and touch, text-to-speech, offline support, Tiled import, backend and multiplayer (§15). |

---

### 16.1 The asset viewer

`viewer.html` loads the site configuration and every asset it lists through the same loader the game will use, so what it shows is what the game will draw.

- **Characters, enemies, bosses, objects:** one animation at a time with a frame-by-frame timeline (durations, event frames, blank frames), or every animation at once. Play, pause, step, slow motion, mirror to the other facing, integer zoom. Overlays show the cell, the pivot and ground line, and the measured idle bounds.
- **Tilesets:** the sheet with each tile's collision shape drawn over it and details on hover, plus example constructions built from the tileset's `runs` and `assemblies`.
- **Cards:** the card with its text area outlined and sample text laid out inside it.
- **Gameplay values and boxes:** the details panel lists each entity's catalog values. The collision box (green), hit box (red, filled while its frames are active) and use box (blue) are drawn over the sprite. Choose a box in the *Adjust* list to move it with the arrows and resize it with W−/W+/H−/H+ (Shift + arrows, Shift + Alt + arrows). Changes join the unsaved adjustments.
- **Checks:** image size, grid, checksum, row usage, required animation slots, event frames, tile references, card subjects, and catalog entries (sheet entity exists, every ability has an animation, melee and area attacks have a box and a triggering frame). The header shows the number of problems found.

- **Frame alignment:** in the single view, the nudge buttons (or Shift + arrow keys) move the frame on screen one pixel at a time; the optional "idle ghost" draws a faint copy of the first idle frame as a fixed reference. Adjustments are kept in the browser and listed in the details panel as JSON, ready to copy; they become permanent when written into the sheet JSON as `offsets` (§4.3). The viewer cannot write files itself.

Keys: Space play/pause, ←/→ step a frame, Shift + arrows nudge a frame, F mirror, A single/all, +/− zoom. Each view has its own address (for example `viewer.html#boss/undead_dragon/attack3`), so a specific animation can be linked.

### 16.2 The game shell

`index.html` is the game's single page. The canvas fills the window and every screen is HTML laid over it.

| Screen | What it does |
|---|---|
| Title | Play, Settings, and a link to the asset viewer. Notes when `example.dungeon.json` is in use and when the loader found asset problems. |
| Hero selection | Every hero that has gameplay values, shown as its card with name, role, statistics and abilities written into the card's text area from the catalog. The chosen hero's idle animation plays in the header; the choice is remembered. |
| Level selection | **Random dungeon** with theme, length, difficulty and an optional seed, then the static levels from the level index. |
| Settings | Zoom, pixel-perfect scaling, and key rebinding: choose *Change*, press a key; shared keys are flagged; any action or all of them can be reset to the site defaults. Stored in the browser. |
| Play | The canvas with the HUD: hero name, HP and MP bars with numbers, lives, score, and each ability with its key and MP cost (dimmed when unaffordable). |
| Pause | Resume, Restart level, Settings, Change level, Change hero, Quit to title; for a random dungeon also its seed and recipe, New random level, and Save level file. Escape goes back on every screen. |

Modules: `js/main.js` (boot and screens), `js/settings.js`, `js/input.js` (keys to actions through the bindings), `js/render/stage.js` (canvas, camera, whole-pixel zoom, rooms, actor sprites), `js/ui/` (cards, HUD, DOM helpers).

**The play screen runs the simulation** (§16.3). Each frame it gives the elapsed time to the world, which advances in fixed steps, then draws the hero between the last two simulated positions so motion is smooth at any refresh rate. Key presses are held until a simulation step has used them, so none are lost or counted twice.

### 16.3 The simulation core

Everything under `js/sim/` and `js/level/` is plain data and arithmetic: no rendering, no DOM, no network. It can be run in a test, on a server, or headless.

| Module | Role |
|---|---|
| `js/level/level.js` | A level document turned into a collision grid: solid rectangles (blocks, walls, ceilings, each stair step), one-way platforms and 45° slopes. Validates level documents. |
| `js/level/build.js` | Builds a level document from a character map, choosing the right art for each cell from any tileset (caps, fills, variants, stairs or slopes, ceilings, backdrop). The level generator will use it too. |
| `js/sim/physics.js` | Moves a box against the level. |
| `js/sim/hero.js` | The hero's rules: walking, running, jumping, crouching, dropping through platforms, flight, teleport, abilities, MP, and which animation frame to show. |
| `js/sim/world.js` | Owns the level and the actors; advances in fixed 1/60 s steps; respawns a hero that falls out of the level. |
| `js/sim/controllers/keyboard.js` | Turns key state into intents. AI and network controllers will produce the same intents. |

**Collision rules as built**

- A body is a box described by the point between its feet. It moves horizontally, then vertically.
- **Steps:** a grounded body walks up any ledge of 16 px or less (one stair step) and is kept on the ground when walking down steps or slopes, so stairs and ramps need no jumping and do not launch the hero. The picture eases over each 16 px step so stairs look smooth.
- **Slopes:** the feet follow the slope's surface at the body's centre line.
- **One-way platforms** hold a body that arrives from above and ignore one moving up through them; crouch + jump drops through.
- **Ceilings** stop upward movement; a crouched hero cannot stand up without headroom.
- **Level edges:** the left and right sides are walls, the top is open, and falling out of the bottom costs a life and returns the hero to the last checkpoint (the level start for now).
- **Feel:** jumps can be made up to 0.1 s after leaving a ledge, a jump pressed up to 0.1 s before landing still happens, and releasing jump early gives a shorter hop.

**Levels.** `dungeon.json` → `levels` names an index file (`data/levels.json`) listing the static levels to offer. Two test courses exist, `levels/dungeon-test.json` and `levels/graveyard-test.json`, covering stairs, slopes, stacked platforms, pits and ceilings. Each holds one of every kind of enemy, most kinds of object, a gate and the relic.

**Debug overlay.** The debug key (`` ` `` by default) outlines every collision shape and the hero's body box, and shows position, velocity, ground type, animation frame and tick.

**Tests.** `tests.html` runs the simulation tests in the browser: landing, walls, stairs up and down, slopes, platforms, ceilings, low passages, level edges, jump height, short hops, late jumps, crouching under a ceiling, ability rules, teleport, flight and pits. They build their own small levels and need no assets.

### 16.4 Combat and enemies

| Module | Role |
|---|---|
| `js/sim/actor.js` | What heroes and enemies share: body, health, hit and hurt boxes, and timed conditions (stun, slow, weakness, brief invulnerability). |
| `js/sim/enemy.js` | Enemy movement, attacks and the four behaviours. |
| `js/sim/projectile.js` | Bolts, arrows and stones that fly, and delayed ground bursts. |
| `js/sim/world.js` | Runs the hero, enemies and projectiles each step; applies damage, touch damage, score and respawns. |
| `js/render/worldView.js` | Draws all of it: sprites, enemy health bars, particle projectiles, damage numbers, status tints. |

**Hero abilities** take effect on the frames the sheet JSON marks (§4.3), so a swing lands when the art shows it.

- **Melee and close-range effects** (`melee`, `area`): while the marked frames show, every enemy overlapping the ability's box is hit once.
- **Projectiles** leave on the `spawn` frame, fly `range` pixels, stop at walls, and hit the first enemy — or every enemy in their path if they pass through. Stones and arrows arc. They are drawn as particles in the hero's `color`.
- **Targeted spells** (`target`) pick the nearest enemy in range, preferring one in front, on the `cast` frame.
- **Heals** restore health on the `heal` frame (to the hero for now; allies come with multiplayer).
- **Effects:** knock-back, stun, slow, and weakness (extra damage taken) with their durations. Enemies show them by tint: yellow stunned, blue slowed, purple weakened.

**Enemies** sense the floor ahead, walls, the hero's position and whether the way to the hero is clear of walls, and remember the hero for a few seconds after losing sight.

| Behaviour | What it does |
|---|---|
| `walker` | Patrols its platform, turning at ledges and walls; chases on sight but will not walk off a ledge. |
| `guard` | Waits at its post; advances on a hero it sees but no farther than its leash; walks back when the hero is gone. |
| `pouncer` | Chases fast and may drop off ledges; leaps from a distance; backs off after attacking. |
| `caster` | Hovers; keeps its preferred distance; fires aimed bolts and volleys, and raises a warned ground burst under the hero. |

An enemy uses an attack when the hero is inside that attack's box (or range, for shots and leaps) and its cooldown has passed, choosing by weight. A hit interrupts what an enemy is doing. Enemies far from the hero stand still until approached.

**Taking damage.** A hit knocks the hero back, plays the hit reaction and gives a short spell of invulnerability, shown by flickering. Touching an enemy deals its `touchDamage`. A crouched hero's lower box lets high attacks pass. At zero health the death animation plays, then the hero returns to the last checkpoint with full health and one life fewer; when the last life goes, the game-over screen offers another try. Kills add the enemy's `score`.

**Difficulty multipliers** from `dungeon.json` scale enemy health and damage, touch damage and the hero's damage.

**Tests** cover melee reach and once-per-swing hits, projectiles (hit, wall, range), the hex, kills and score, each behaviour, touch damage and invulnerability, crouch dodging, stun, death and respawn, game over, and the multipliers.

### 16.5 Objects and rules

`js/sim/object.js` holds the objects; `js/sim/world.js` applies the rules. What each object does comes from `data/objects.json`.

| Object | How it is used | What happens |
|---|---|---|
| Gold coin, gem | Walk into it | Adds 1 or 10 to the score |
| Healing potion, space potion | Walk into it | Restores 40 HP or 40 MP, up to the maximum |
| Spell scroll | Walk into it | Gives one temporary boost, chosen by chance from its list; the HUD names it and counts it down |
| Iron key | Walk into it | Adds a key; the HUD shows how many are held |
| Treasure chest | Interact key | Opens and drops its loot; stays open. A locked chest uses up a key |
| Crate, barrel, burial urn | Hit it | Breaks and may drop loot. Crates and barrels are solid until broken and can be stood on |
| Checkpoint flag | Walk into it | Becomes the respawn point and refills health |
| Healing shrine | Interact key | Refills health and mana, then rests for 30 seconds |
| Lever | Interact key | Opens the gate it is linked to, permanently |
| Dungeon relic | Walk into it | Completes the level |
| Gravestone, wall torch | — | Scenery |

- **Interact prompt.** When the hero stands at something the interact key would use, the key's name floats above it.
- **Gates** are placed by a level as `{ "type": "gate", "id", "col", "row", "height" }` and block the way until opened: by the lever whose `link` names the gate, or — if the gate is `locked` — by a hero who is carrying a key. They are drawn with the tileset's grate tile when it has one, with a gold lock when locked, and slide up when opened.
- **Movable solids.** Gates, crates and barrels are solid rectangles that the level adds and removes during play, so the same collision code handles them.
- **Boosts.** A hero can hold temporary boosts, each a multiplier on one stat for a number of seconds: `damage` (Power), `attackSpeed` (Haste), `moveSpeed` (Swiftness, which also speeds flight), `mpRegen` (Focus) and `toughness` (Stone skin, which divides damage taken). Any object can grant one through `gives.boost` (`{ stat, factor, duration }`) or one of several through `gives.boostOneOf`. Different boosts stack; taking the same one again restarts its timer; dying clears them. The HUD lists the active boosts with the seconds left. The spell scroll gives one of the five for 15 seconds. The choice comes from the level's own random sequence, so a given level always hands out the same boosts in the same order.
- **Loot.** Chests, breakables and defeated enemies drop the items in their `loot` or `drops` list, each with a `chance` and a `count`; `difficulty.loot` scales the chances. Dropped items can be collected after a third of a second.
- **Completing a level.** The relic appears once no boss remains, and touching it ends the level with a results screen showing time, score and deaths.
- **Level entries may override** an object's `loot`, mark it `locked`, or give it a `link`.

The generator now also builds **gate sections**: a lever followed by a gated doorway, or a key on a platform followed by a locked one (at most two per level). Before a layout is accepted, each gate's lever or key must be reachable while that gate is still shut.

**Tests** cover each object above, locked chests and gates, crates as obstacles and as targets for melee and projectiles, loot from enemies, checkpoints as respawn points, the shrine's rest, and level completion. The walking bot, now pulling levers, still completes 120 of 120 generated levels.

### 16.7 Gold, merchants and permanent upgrades

Heroes grow stronger by buying upgrades from NPC merchants. Values are in `data/npcs.json`; the rules are in `js/sim/world.js` and `js/sim/npc.js`.

- **Gold.** Coins give 1 gold and gems 10, along with the same score. The HUD shows the hero's gold. Gold is spent only at merchants; score is never spent.
- **NPCs in levels.** A level places one with `{ "type": "npc", "id", "col", "row" }`. An NPC stands where it is put, turns to face a hero who comes near, waves and says a greeting. The interact key opens a **merchant's** shop; anyone else says a line. Enemies ignore NPCs and NPCs cannot be hurt.
- **The shop.** While it is open the world waits: enemies, projectiles and timers hold still. The screen shows the merchant's card, the hero's gold and the merchant's `stock`; buying plays the merchant's sell animation and a line.
- **Goods** are of two kinds:

  | Kind | Behaviour |
  |---|---|
  | `upgrade` | Permanent. Each level bought adds `perLevel` to one stat, up to `maxLevel`. The price starts at `price` and is multiplied by `priceGrowth` for each level already owned. |
  | `item` | Used at once and can be bought again: a full heal, full mana, both, or a key. |

- **Upgrade stats.** `damage`, `attackSpeed`, `moveSpeed`, `mpRegen` and `toughness` add a fraction (0.1 is +10%) and combine with temporary boosts; `maxHp` and `maxMp` add points, and the extra arrives filled.

  | Merchant | Sells |
  |---|---|
  | Shopkeeper | Healing draught, mana draught, iron key; maximum HP |
  | Traveling merchant | Damage, attack speed, movement speed; iron key |
  | Village elder | Toughness, mana regeneration |
  | Village priest | Blessing (full HP and MP); maximum MP, maximum HP |
  | Young villager | Nothing: he talks, with hints about the dungeon |

- **Kept between levels.** Each hero's gold and upgrades are saved in the browser (`js/profile.js`) whenever they change, and are applied at the start of every level. Dying loses neither. The hero selection screen shows each hero's gold and upgrade count, and Settings has *Erase progress*.
- **Where merchants appear.** `levels/village.json` has all five NPCs and enough gems to try the shops. In generated levels a rest stop sometimes has a merchant waiting in place of a shrine.

Prices, amounts, limits and every line the NPCs say are first drafts.

**Tests** cover gold from pickups, greeting and the shop prompt, prices that grow and stop at the limit, each kind of upgrade taking effect, buying without enough gold, repeatable items, the world waiting during shopping, talkers, and upgrades carried into a new level.

### 16.8 Mini-game objects

The six mini-game objects (`data/objects.json`, behaviour `minigame`) can be placed in a level like any other object. The interact key plays the object's interaction; when that finishes the object stays in its held pose and the simulation raises a `minigame` event naming the game: `cards`, `dice`, `mahjongg`, `board`, `computer` or `blocks`. **No mini-games are built yet**, so the game only shows a short notice. The playing-card and dice atlases (§4.4b) are the art those games will be drawn with. The village level has all six objects.


### 16.10 Saved games

Five slots, kept in the browser (`js/saves.js`, localStorage key `dungeon-scroller.saves`).

- **Saving and loading.** *Save game* and *Load game* are in the pause menu; the title screen shows *Continue* (the newest save) and *Load game* once there is a save. A slot shows the hero, level, health, gold, time played and when it was saved, and can be deleted. Saving is allowed whenever the hero is alive and the level is not finished.
- **Quick save and quick load** are keys (K and L by default, rebindable like the rest). They use the slot saved or loaded most recently; with none, the first empty slot.
- **What is kept** (`World.snapshot()` / `restore()`): the hero's place, health, MP, gold, keys, score, lives, upgrades, lasting gains and active boosts; which enemies are left, where, and their health (a boss's phase too); which objects have been taken, broken or opened; loot lying on the ground; open gates; the checkpoint, deaths and time played. Things in motion are not kept: shots vanish, and everyone is found standing where they were, with nothing mid-swing. The hero cannot be hurt for a moment after loading.
- **The level itself is not stored**, only how to get it again: a listed level by its id, a random one by its seed, theme, length and difficulty, which always rebuild the same level. A save whose hero or level is no longer in the game says so instead of loading.
- Loading replaces the hero's gold, upgrades and lasting gains with those in the save.

### 16.9 Solitaire

The first mini-game. Using the deck of cards asks whether to play; **Play** opens classic solitaire, drawing one card at a time, with no limit on going through the stock. The world waits while the table is open (as it does for a shop), the player can start as many games as they like, and **Back to the game** or Esc leaves at any moment. After leaving, the deck can be used again.

- **Rules** are in `js/minigames/solitaire.js`, with no drawing code: deal, draw and turn the waste back over, legal moves to columns and foundations, moving a run together, turning over the uncovered card, undo, and finishing automatically once every card is face up. They are covered by tests.
- **The table** (`js/minigames/solitaireView.js`) assembles all 52 faces once per deck from a playing-card atlas, using the atlas's own layouts for the corner indices and pips, and the game's font for the rank. Click a card to send it where it fits (a foundation first, then a column), or drag it; click the stock to draw. Keys: D draw, U undo, N new game, F finish. The player can switch between the dungeon, hero and villager decks, and the choice is remembered.
- **Winning** gives the object's `reward` from `data/objects.json`, worth less with each win (§16.11). It uses the same words as an object's `gives`, plus `maxHp` and `maxMp`, which raise the hero's maximum for good. The default is `{ "maxHp": 10 }`. Such gains are kept with the hero's gold and upgrades in the browser, and are cleared by *Erase progress*.
- **On its own page.** `solitaire.html` at the root shows the same table without the side-scroller. It reads the site configuration only to find the playing-card atlases, loads nothing else, gives no reward, has no way "back to the game", and counts games won in the browser.
- A mini-game object is opened this way when its catalog entry has `"built": true` and a `game` the shell knows; the other five still show "mini-game not built yet".


### 16.11 Dice, Snake and Building blocks, and the mini-game shell

Three more mini-games, built the same way as solitaire: rules in a module with no drawing code and covered by tests, a screen that draws them, and a page of their own.

| Object | Game | Rules | Screen | Page | Win | Default reward |
|---|---|---|---|---|---|---|
| Dice | Farkle against an opponent run by the game | `farkle.js` | `farkleView.js` | `dice.html` | first to bank `target` (4000) | +10 maximum MP |
| Computer game | Snake | `snake.js` | `snakeView.js` | `snake.html` | eat `target` (15) apples in one run | 40 gold |
| Building blocks | a tower built by dropping a sliding block | `tower.js` | `towerView.js` | `blocks.html` | a tower `target` (12) blocks high | 25 gold, 100 score |

- **Dice.** Six dice; set aside at least one scoring die after each roll, then bank or roll the rest; a roll with nothing that scores loses the turn's points; all six set aside gives all six back. A 1 is 100, a 5 is 50, three of a kind is 100 × the face (three 1s are 1000) and each further die doubles it, a straight or three pairs is 1500. The dice are drawn from the dice atlas, bone for the player and slate for the opponent, with pips placed from the atlas's own layout. The opponent keeps its best-scoring dice and takes less risk the fewer dice it has left.
- **Snake** is drawn in code on a canvas styled as the old machine's screen; it speeds up with every apple. Arrow keys or W A S D steer, and swipes on a touch screen.
- **Building blocks** is drawn in code: Space or a click drops the block, the overhang is cut off, a drop within a few pixels of perfect keeps the full width, and the block slides faster as the tower grows.
- Snake and Building blocks carry on after the target is reached; the reward is given once per run, when the target is first reached.

**The shell** (`js/minigames/index.js`) lists the games by the name an object's catalog entry gives in `game`. Each is opened with one context (the loaded atlases, the object's catalog entry as options, a small store for things to remember, `onWin`, `onLeave`, a sound function) and returns its screen and a key handler. `js/minigamePage.js` opens the same screens on their own pages (`solitaire.html`, `dice.html`, `snake.html`, `blocks.html`), named by `<body data-game>`, loading only the atlases; there, a win only adds to a count kept in the browser.

**Rewards shrink.** Each win of the same game by the same hero is worth less than the one before: the amounts in the object's `reward` are multiplied by `rewardDecay` (0.5) once for every earlier win, and never fall below `rewardFloor` (1). So solitaire gives +10 maximum HP, then 5, 3, 1, 1, … The decay and floor can be set per object, or for all games with `rules.minigameRewardDecay` and `rules.minigameRewardFloor`; a decay of 1 gives the same reward every time. Wins are counted per hero and kept with their gold and upgrades, and in saved games. The prompt before a game says what the next win is worth.

The hero stays put for the moment an object's opening animation takes, so a game never opens after they have walked away.

### 16.12 Chess and Mahjongg

Both are complete games played with **stand-in art drawn in code**, until piece and tile art is supplied.

| Object | Game | Rules | Screen | Page | Win | Default reward |
|---|---|---|---|---|---|---|
| Board game | Chess, as White against the game | `chess.js` | `chessView.js` | `chess.html` | checkmate | +10 maximum HP and MP |
| Mahjongg set | Mahjong solitaire on the turtle layout | `mahjong.js` | `mahjongView.js` | `mahjongg.html` | clear the table | 60 gold |

**Chess.** The full rules: castling (not out of, through or into check), en passant, promotion to any piece, check, checkmate, stalemate, and draws by the fifty-move rule, threefold repetition and insufficient material. Move generation is tested against published move counts for five positions that between them exercise every special rule. Positions load from and save to FEN.
- *The opponent* searches ahead with alpha-beta pruning, carries on through captures so it does not stop in the middle of an exchange, and scores positions by material and where the pieces stand. Three strengths: Easy looks one move ahead with some chance mixed in; Medium three; Hard four. It thinks for at most half a second, on the page's own thread. The object's `level` sets the starting strength and the player can change it; the choice is remembered.
- *Playing.* Click a piece to see where it can go, then a square. A pawn reaching the last rank asks what it becomes. Undo takes back the player's move and the reply. The last move, the king in check and captured pieces are shown. Arrow keys move between squares and Enter chooses.
- *Art to come.* Pieces are the chess symbols every font has. Everything that draws a piece goes through `pieceFace()` in `chessView.js`. Art should be an atlas with twelve sprites named `white_king`, `white_queen`, `white_rook`, `white_bishop`, `white_knight`, `white_pawn` and the same for `black_`; a light and a dark square (or a whole board) are optional.

**Mahjongg.** 144 tiles in the classic turtle: 87 on the bottom layer, then 36, 16, 4 and one cap. A tile is free when nothing lies on it and its left or right side is open; matching free pairs are taken until none are left. Any flower matches any flower, and any season any season.
- *Deals can always be cleared.* Faces are handed out by playing backwards: two free places are taken from a full layout and given a matching pair, until none are left. The order they were laid in is one solution, and the tests replay it.
- *Getting stuck.* Careless play can still leave no pair to take. Shuffle mixes the faces of the tiles that are left into a position that can be cleared, and clears the undo history. If what is left cannot be cleared however it is arranged (one tile sitting on the only other, say), the game says so. Hint shows a pair; Undo puts the last pair back.
- *Art to come.* Faces are a number or letter with the suit named beneath. Everything that draws a face goes through `tileFace()` in `mahjongView.js`. Art should be an atlas with one sprite per face, named as the rules name them: `dot_1`–`dot_9`, `bam_1`–`bam_9`, `chr_1`–`chr_9`, `wind_east`, `wind_south`, `wind_west`, `wind_north`, `dragon_red`, `dragon_green`, `dragon_white`, `flower_1`–`flower_4`, `season_1`–`season_4`: 42 faces. Either whole tiles, or the face artwork alone with one blank tile to draw it on. Tiles are drawn three wide to four tall.

With these, all six mini-game objects open a game.

### 16.13 Real physics for objects (first step)

Built as described in §7.1.

| File | What it does |
|---|---|
| `vendor/physics-workshop.mjs` | The engine, as one file (321 kB). Rebuilt for the sixth to tenth steps: it reports the air's movement and the size of a drop, can set a thing alight and light a put-out fire again, can throw water that dries up and blow loose water about, lets a game turn signals on and off, keeps room free of taps, can make magnets stronger, and can move a body while keeping what it is joined to. |
| `js/sim/physicsBridge.js` | Tiles to fixed bodies; objects to moving bodies; the hero's mirror, push limit and weight; tops offered back as platforms; pools. |
| `js/sim/world.js` | Makes a bridge for a level that asks for one; hands over objects placed `physical`; steps it after the hero; keeps things' places in saved games. |
| `js/sim/hero.js` | Asks the bridge how fast it may go when shoving, and how deep in water it is; wades, floats, swims, dives and leaps out (second step). |
| `js/render/worldView.js` | Tilts a physical thing's sprite; draws pools over what is in them; a few drops for a splash. |
| `levels/physics-room.json` | "The weighing room": stairs to a ledge with two crates to push off, a crate to push into a pool, a barrel, and a stone block. |
| `data/objects.json` | Crates and barrels are wood. |

Tested in `tests.html` (15 tests): a level without `physics` is untouched; tiles become the right bodies; a crate falls and rests on floor, platform and stairs; shoving moves it, more slowly than walking, and stone more slowly than wood; a crate goes off a ledge; a wall or shut gate stops a shoved crate and the hero behind it; the hero lands on, stands on and jumps from a crate; wood floats with about 0.6 of itself under and stone sinks; a hero's weight pushes a floating crate down and it rises again after; breaking a crate removes it; a saved game restores it; and two runs come out the same.

**Second step, the hero in water** (8 more tests): a hero dropped in splashes once, goes under, and floats with its head out; swimming is slower than wading, and wading than walking; down dives to the bottom and letting go floats back up; jump under water is a stroke; a jump from the surface gets out onto the bank, also with a floating crate in the way, which a swimmer cannot push through the bank; knee-deep water does not change a jump; a level without physics is untouched. Also played in "The weighing room": floating, diving and leaping out past three crates.

**Third step, enemies and shots** (7 more tests): an enemy shot stops at a crate, knocks it and spares the hero behind; a shot over a crate carries on; a hero shot breaks a physical crate, stops there, and the crate leaves the engine; a patrolling enemy turns round at a crate without entering or moving it; a crate hides the hero from an enemy; a crate dropped three tiles onto an enemy hurts it once, and one at rest does not; a burst throws a crate into the air. "The weighing room" now has a skeleton knight below the ledge and a lich at the far end. Played: crates pushed off the ledge landed on the knight and its health bar went down. The lich's shots against cover were not reached in play.

**Fourth step, the limits of the third** (10 more tests): a crate falling on the hero hurts it once; one it is shoving, standing on, or has just pushed over an edge does not; a crate knocked into the hero's side moves the hero; stone hurts more than wood, steel more than stone and never over 80; a crate flying away from an enemy does not hurt it; a chasing enemy hops over a crate; an enemy's swing breaks a crate; an enemy on a floating crate weighs it down; an enemy in deep water sinks and walks the bottom at 0.6 speed. Played: "The weighing room" and an ordinary level run with no errors; none of these was picked out by eye in play.

**Fifth step, the limits of the fourth** (5 more tests): a chasing enemy shoves a wooden block too tall to hop, a 30-health one cannot shift a stone block and a 300-health one can; nobody shoves a block against a wall; a floater swims at the surface, a walker sits on the bottom unhurt, a drowner is unhurt for its breath and then dies; a stone block on the hero's head pins and hurts it while a foam one does neither; a pinned hero walks out. Played for errors only.

**Sixth step, wind, fire, loose water and drowning** (10 more tests): still air where there is no wind; wind blows a foam crate, carries a jumping hero and bends a shot; a fan blows only in front of itself, and one blowing up lifts and holds the hero and lets go when it steps out; fire burns a hero and an enemy in it and not one clear of it; a wooden crate against a fire catches, is a flame, and burns away, and a stone one does not; loose water pours into a pit, spreads flat and keeps its count; it puts a fire out; a hero swims in a pit of it and a crate floats on it; breath lasts 8 s, then 4 health a second with no stagger, and comes back in air; a hero left under drowns. New level `levels/elements-room.json`, "The elements room". Played: the fan lifted the hero; the flames were on screen; the hero went into the pit of loose water with a crate floating on it, and held under it the Air bar read "Drowning" and health fell by 4 at a time. Being burnt, a crate catching, and the second fan were not seen in play.

**Seventh step, the mages' elements** (9 more tests): a fire shot lights a wooden crate and leaves it whole where a plain shot breaks it; it does not light stone and goes out in water; a water shot leaves 6 drops, stops at flames, and puts out a fire and a burning crate; wind and earth shots knock a crate much further than a plain shot and do not break it; the four area abilities light, throw a wave, blow away and throw up; a hero whose ability has an element uses it when cast; in a level without physics nothing changes; a level that asks for too much water is held to 720 drops and a water shot still works there; spell water dries up and gives way to newer. Played in "The elements room": the Water Mage's bolt put the fire out, and the Fire Mage's bolt set the crate burning. The first play-through found that the room's own water had used all 900 drops, so the bolt threw nothing; the 720-drop hold is the fix. Wind and earth were not played.

**Eighth step, the limits of the seventh** (4 more tests): a fire shot and a fire area spell light again a fire that water put out, once the water has dried; a wind shot through flames carries fire to a crate and one with no fire does not; a gust over a fire sets alight the crate in it, and a gust sends a puddle flying; an enemy's fire bolt, fire swing and burst of fire each light a crate. Played for errors only: the Wind Mage's cast through the fire ran, but the crate it was aimed at was off the screen in the picture, so that was not seen.

**Ninth step, barrels that roll and the engine's other parts** (7 more tests): a round thing rolls on where a box stops, turns as it goes, has no top, and stops a shot; a stone crate on a rope stays up and swings both ways, and one on a spring bounces and settles a little lower; a plate turns its signal on for good, a hold plate only while the hero, a crate or an enemy is on it; one signal starts a fan, a tap and a magnet, which pulls a steel crate and not a wooden one, and they stop when it goes off; a tap left running stops at 750 drops with room for a spell; a lever turns a signal on, a gate waiting for it opens, and a loaded game keeps both; a driven gear turns clockwise, turns the gear it touches the other way, and one waiting for a signal waits. New level `levels/machine-room.json`, "The machine room". Played: the plate was pressed and the hero went on through the gate; the barrel rolled when pushed; the stone crate hung on its rope; the lever started the tap, which filled the pit, where the barrel floated and the hero swam. The magnet, the gears and the crate on a spring were not reached in play.

**Tenth step, the limits of the ninth** (7 more tests): a hero lands on a turning gear and is carried off its edge; takes hold of a rope with up, climbs to the hook and no further, and lets go with jump; a loaded game puts a swinging crate back where it was, still on its rope; a conveyor carries the hero at 144 px/s, and an enemy and a crate with it, and a trampoline throws the hero over 200 px; a trapdoor holds the hero and a crate until its signal and then all three fall; a lift carries the hero up three tiles and comes back, and one that waits for a signal waits; a timer goes off on time, fog hides the hero from an enemy across it and not beside it, and ice melts at room warmth, faster by a heater, and not in a freezing level. New level `levels/works.json`, "The works". Played: the conveyor carried the hero, the trampoline threw it up, the fog bank and the glowing heater were on screen, and the ice by the heater had melted to water. The barrel drawn end-on was looked at in "The machine room". The lift, the trapdoor and the rope were not used in play.

**Eleventh step, what the tenth left** (5 more tests): a launcher throws the hero nearly 300 px up, a sideways one up and two tiles across, and a trampoline throws an enemy; over a pulley a stone crate goes down and a wooden one up by about as much; fog drifts 115 px in two seconds of wind and not at all in still air; a hero on a rope swings and shoots without letting go, and takes hold of a spring; a chasing enemy climbs a rope after the hero and lets go when the hero leaves. The parts' drawing was looked at after the pixel pass: flames, belt and water have stepped edges. Launchers, the pulley and enemies climbing were not seen in play.

Also played in the real game with the Water Mage: up the stairs, both crates shoved off the ledge, on into the pit, where they float.

### 16.6 Bosses

`js/sim/boss.js` extends the enemy with phases and the larger attacks. Values come from `data/bosses.json`. `difficulty.bossHealth` and `difficulty.bossDamage` in the site configuration scale every boss's health and damage (including touching it) on top of the settings for all enemies; the example sets them to 0.5 and 0.75.

- **The arena.** A level marks it with a `boss_arena` region. The boss stands idle until the hero walks in; then the way back shuts, the camera stays within the arena, and the boss's name and health bar appear across the top. The arena opens again when the boss falls.
- **Phases.** A boss has three. It moves to the next when its health falls to the phase's `untilHp` fraction (66% and 33%), pausing for a moment; each phase adds an attack and raises the `tempo`, which speeds its movement and shortens its cooldowns. The fourth attack belongs to the last phase.
- **Not staggered.** Hits do not interrupt a boss or push it back, and stuns last a quarter as long. Slows and the hex work normally.
- **Attack types.**

  | Type | Behaviour |
  |---|---|
  | `melee` | A swing with a hit box on its marked frames; with `leap`, the boss jumps at the hero first |
  | `breath` | Covers the attack's box extended forward by `range`; hurts once while its frames show. Drawn as a stream of particles |
  | `dive` | The boss launches at where the hero stands and damages everything within `radius` of where it lands |
  | `shockwave` | A wave along the ground out to `radius`; a hero who is in the air is not touched |
  | `projectile` | A fan of `count` shots aimed at the hero |

- **Flight.** If the hero stays out of reach overhead for a couple of seconds, a boss takes to the air for a few seconds to follow, then lands.
- **Touch.** Touching a boss deals its `touchDamage`, doubled while it is leaping or diving.
- **Defeat.** The boss's body stays where it fell, its `score` is awarded, the arena opens, and the relic appears; taking the relic completes the level.
- **Trying again.** If the hero dies, the arena opens and the boss returns to its starting spot at full health and first phase. Walking back in starts the fight over.

| Boss | Attacks by phase |
|---|---|
| Undead dragon | Bite and tail sweep; then gravefire breath; then the dive |
| Undead Fenrir | Fang snap and raking lunge; then the pounce; then the howl (a ground wave that stuns) |
| Death monarch | Thrust and sweep; then the cleave; then three spectral blades |

Three small levels, `levels/arena-dragon.json`, `arena-fenrir.json` and `arena-monarch.json`, each hold a checkpoint, a shrine and one boss, for fighting a chosen boss directly. Generated levels end with a boss picked from the seed.

**Tests** cover waking and locking, the way back being shut, no stagger, the phase thresholds, each attack type, the ground wave missing an airborne hero, defeat (arena, relic, score, completion), and the fight restarting after the hero dies.

## 17. Open items

0. **Physics**: the "not yet" list in §7.1, first among them barrels that roll, and the engine's other parts (loose water, fire, wind, ropes, switches).

1. **Box review**: the drafted collision and hit boxes need checking in the viewer. **Low-passage tiles** need drawing (a 40 px gap). NPC, audio and level catalogs do not exist yet.
2. **Cards**: the first card PNGs, and the rectangle of the common information area.
3. **NPC details**: prices, upgrade amounts and NPC lines are first drafts; NPCs do not walk, and cannot be bought *from* by selling them things (the buy animations are unused).
4. **Parallax backgrounds** per theme.
5. **Music and sound effects**: file formats as delivered, and a naming convention for `data/audio.json`.
6. **`LICENSE` file** (MIT) and a short `README.md`.
7. **Spell scroll effect** and scoring rules.
