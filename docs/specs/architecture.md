# Spec: Architecture

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Rules

- **A1.** Strict TypeScript; no `any`. Composition over inheritance. Scenes orchestrate only — they create objects, register input, subscribe to events, and clean up; gameplay rules live in systems and entities (the WaveManager, the PlacementSystem, and the Enemy and Tower, G29, G40, G24, G37), and battlefield visuals stay inside `GameScene` and its UI components.
- **A2.** One responsibility per module. No module both draws and owns state; no module both handles input and applies rules.
- **A3.** Explicit dependencies: no module-level mutable globals. `GameStateManager` is created once in `main.ts` and handed to scenes through the Phaser registry. No circular imports.
- **A4.** Data-driven: balance values belong in typed data modules (`data/enemy.ts`, `data/tower.ts`). The constants the code needs — design size and the palette tokens — live in `utils/constants.ts` with names.
- **A5.** Typed events: event names and payload types are defined once in `events/GameEvents.ts`. Listeners are removed when their owning scene shuts down; scene restarts never register duplicates.
- **A6.** Scene lifecycle: every scene cleans up its listeners, timers, and references on shutdown and keeps no stale references to destroyed objects.
- **A7.** One Phaser canvas fills its container in `index.html` (`#app`). The page never scrolls and never shows text selection during play. CSS owns the page level; Phaser owns everything inside the canvas.
- **A8.** The game renders into a fixed design resolution of 960×540 (16:9), scaled to fit the container and letterboxed with the page background. `roundPixels` is on and pixel-art rendering settings apply (V4).
- **A9.** The only runtime dependency is Phaser. Any other dependency needs a reason in the plan (see `docs/TECH_STACK.md`).
- **A10.** The `systems/`, `entities/`, `data/` folders hold exactly the modules the battlefield, tower placement, and combat need (see the file tree). Empty abstractions are still not created for later phases.

## File tree

```text
src/
  main.ts                     # entry: creates the Phaser game, owns GameStateManager, the rotate prompt (G21) and the data-scene/data-game-status/data-currency/data-lives/data-wave test seam
  styles/
    main.css                  # page layout: full-viewport canvas container, no scroll/selection, font import, rotate-prompt styles
  game/
    config/
      game.config.ts          # Phaser config: scale (A8), pixel-art rendering (V4), background
    scenes/
      BootScene.ts            # G1
      PreloadScene.ts         # G2
      MainMenuScene.ts        # G3
      GameScene.ts            # G4, G6–G10: map rendering (path band, entrance/exit marks), the WaveManager, the place/cancel input flow (G41), the end-screen overlay (G65) and the wave/economy feedback (G68), and HUD wiring
    data/
      path.ts                 # battlefield waypoints, ordered entrance → exit (G22), and the map's blocked areas (G40)
      enemy.ts                # basic enemy config: health, speed, size, defeat reward, escape damage (G25, G59)
      tower.ts                # Basic Tower config: id, name, cost, damage, range, attackSpeed, projectileSpeed, targetingMode, description (G36)
      waves.ts                # the ordered wave definitions: wave number, starting delay, enemy groups (type, count, spawn interval, delay, health/speed multipliers) (G54, G55)
      balance.ts              # starting currency and starting lives (G62, G63)
    entities/
      Enemy.ts                # G24–G28: sprite + health bar, path-movement update, defeated state (G52)
      Tower.ts                # G37: placeholder square, selection state, the range circle
      Projectile.ts           # G51: the homing projectile sprite, impact check, cleanup on an invalid target (Phaser entity)
    systems/
      WaveManager.ts          # G29–G31, G54–G58: the wave lifecycle, per-definition spawn timing (groups, intervals, delays), active-enemy collection, completion detection (no Phaser import: unit-testable)
      PlacementSystem.ts      # G40: validity (footprint vs bounds, path band, towers, blocked areas) (no Phaser import: unit-testable)
      TargetingSystem.ts      # G50: target selection per mode over enemy snapshots (no Phaser import: unit-testable)
      CombatSystem.ts         # G49, G52: per-tower cooldowns, fire decisions, damage and defeat application (no Phaser import: unit-testable)
    managers/
      GameStateManager.ts     # the single source of truth (G11–G15, G43–G48, G52) and the centralized economy: the balance, the bounty and spend methods, the lives, the GAME_OVER and VICTORY transitions, and reset (G58–G66)
    ui/
      HUD.ts                  # lives, currency, wave number with total and status, Start/Next Wave button, pause button (G16–G20, G32–G34, G67)
      TowerSelectionPanel.ts  # G38, G39, G48, G68: the panel (with the unaffordable card state and its tap response), the ghost preview, the Cancel button
    events/
      GameEvents.ts           # typed event names and payload types (A5, G13) — plus TOWER_TYPE_SELECTED, TOWER_PLACED, TOWER_SELECTED (G43), ENEMY_DAMAGED, ENEMY_DEFEATED (G52), and ENEMY_ESCAPED, WAVE_STARTED, WAVE_COMPLETED (G13, G58, G61)
    utils/
      path.ts                 # G23: pure path math — total length, position + facing at a distance
      constants.ts            # design size and palette tokens (A4)
      color.ts                # hex → numeric color for Phaser shapes (A4)
tests/
  unit/
    game-config.test.ts
    game-state.test.ts
    constants.test.ts
    color.test.ts
    path.test.ts              # G7, G22, G23: length and position math including segment boundaries and the exit, band outline vs the mockup; G25, G30 config values
    wave-manager.test.ts      # G29–G31, G54–G58: the definitions' values, per-group spawn timing (intervals, delays, start delay), no burst, no duplicate or premature start, completion only when resolved, the final wave → VICTORY, no start after a terminal state
    placement.test.ts         # G36: Basic Tower config values; G40: validity per rule — valid terrain, off-field, path overlap, tower overlap, footprint boundaries, blocked area
    targeting.test.ts         # G50: each mode's selection, the range filter, the dead/finished filter, the deterministic tie-break
    combat.test.ts            # G49, G51, G52: cooldown timing with explicit deltas, no fire without a target, damage exactly once, health clamped at zero, defeat exactly once, no escape on defeat
  e2e/
    smoke.spec.ts
    battlefield.spec.ts       # T3: scene loads, Start Wave tap starts the wave, enemies spawn and exit, wave completes
    placement.spec.ts         # T3: panel tap enters placement mode, valid tap places one tower, invalid tap places none, cancel exits
    combat.spec.ts            # T3: two towers placed, Start Wave, all enemies defeated (defeated seam 5, escaped 0), wave completes
    waves.spec.ts             # T3: start wave 1, enemies move, a defeat raises the currency seam (the bounty), an escape lowers the lives seam, the wave completes and wave 2 becomes available
  helpers/
    phaser-node-shim.ts       # browser-global stubs so `import 'phaser'` completes in Node (T1)
public/
  assets/
    sprites/                  # generated assets land here (empty in the MVP, kept by .gitkeep)
    ui/
docs/
  ART_BIBLE.md                # palette, pixel grid, outline and sprite conventions (V9)
playwright.config.ts          # e2e runner config (manual run, T3)
```

## How the parts fit

`main.ts` imports the config and the four scene classes, creates the `GameStateManager`, stores it in the Phaser registry, and starts the game with scene order Boot → Preload → MainMenu → Game.

Input flows one way: a pointer event hits a scene or the HUD, which calls an explicit `GameStateManager` method; the manager mutates state and emits its typed event; the HUD (and any later systems) subscribe to those events and update. Nothing reads another module's internals, and the HUD never mutates state directly (Q5).

The wave flows the same way: a Start/Next Wave press calls the manager's wave-start method (G33) — a no-op while a wave is active or the status is terminal (G58) — which otherwise marks the wave active, sets the to-spawn count from the current wave definition (`data/waves.ts`, G54, G55), and emits `WAVE_STARTED` (G13). The scene's `WaveManager` then ticks with the scene's delta each frame: it counts down the definition's starting delay, then spawns each group's `Enemy` at that group's spawn interval, with each group's delay between groups, applying the group's health and speed multipliers to the type's base configuration (G54) through a callback the scene provides (G29). The WaveManager is pure TypeScript — it owns no Phaser objects, only the enemy list, millisecond accumulators, and its callback — so its behavior is unit-testable in Node with explicit deltas (T1, T5). Each `Enemy` updates its own progress along the path data with the same delta (G27) and draws itself; map rendering (path band, marks, ground) stays in `GameScene`, separate from movement (A2). When an enemy exits, the manager counts it as escaped and takes the type's escape damage from the lives (G28, G61); when an enemy is defeated, the deferred step (below) counts it and pays the type's defeat reward to the currency (G52, G60). The WaveManager closes a wave only when every enemy of it is resolved (G31, G57): the manager then advances the wave number and emits `WAVE_COMPLETED` — or, when the completed wave was the last definition, flips the status to `VICTORY` (G58, G64). When the lives reach zero, the status flips to `GAME_OVER` (G63). Both terminal states stop the update loop (spawning, combat, enemies, projectiles) as a pause does (G15), and the scene shows the end-screen overlay (G65); the overlay's Menu button calls the manager's `reset()`, which restores the initial state (G12) and returns the player to the main menu (G66).

Placement flows the same way: a tap on the tower panel calls the manager's type-selection method, which first checks funds — the player's currency against the tower's cost read from the data configuration (G36) — and rejects while unaffordable (G45); otherwise it emits `TOWER_TYPE_SELECTED` and the panel starts the ghost. The scene's pointer logic converts screen coordinates to world coordinates through the camera (the fixed 960×540 design resolution, A8) and asks the `PlacementSystem` for the validity of the snapped position — the system owns the rules (G40) and returns one typed result; the scene renders the ghost state from it (A2). A tap on valid terrain calls the manager's place method, which deducts the cost and records the tower in the same operation (G44, G46), and emits `CURRENCY_CHANGED` and `TOWER_PLACED`; the scene then creates the `Tower` entity (G37). The panel re-renders the card's affordable/unaffordable state (G48) from `CURRENCY_CHANGED`. Cancellation and placed-tower selection follow the same manager-method → event → render path (G41, G42). `PlacementSystem` is pure TypeScript — no Phaser objects — so its rules are unit-testable in Node (T1); the `GameStateManager` stays pure TypeScript the same way (G44–G47 are unit-tested in Node, T1).

Combat flows the same way: the scene's update loop — gated on pause like the WaveManager and the enemies (G15) — ticks the `CombatSystem` once per frame with the scene's delta, handing it the scene's towers as views (id, position, configuration) and the WaveManager's active enemies. For each tower whose cooldown is ready, the system re-validates its kept target — alive and within range — and, if that fails, asks the `TargetingSystem` for a selection among the active enemies, reading each one's position, path progress, health, and alive state (G50). For each tower that fires, the tick returns one fire — the tower's id and position, the configuration's damage and projectile speed, and the target — and the system sets that tower's cooldown to `1000 / attackSpeed` (G49); the scene creates the `Projectile` for each fire (G51) and the muzzle flash (G53). Each `Projectile` homes toward its target with the same delta and, on impact, calls the impact callback the scene wired to the `CombatSystem`'s `resolveImpact`: the system applies the tower's damage to the enemy — clamped at zero — and emits `ENEMY_DAMAGED` through the manager; at zero health it marks the enemy defeated — idempotently, so a defeat lands exactly once — and adds it to its defeated list. Only after the enemy and projectile loops of the same tick does the scene's deferred step drain that list: for each defeated enemy it tells the WaveManager to drop it from the active collection (the WaveManager counts it as defeated through the manager, `ENEMY_DEFEATED`, G13, and the manager pays the type's defeat reward to the currency through its economy, `CURRENCY_CHANGED`, G59, G60), plays the defeat burst and the currency feedback (G53, G68), and destroys the entity — the single removal point, which keeps the wave-completion count (G31) correct. `TargetingSystem` and `CombatSystem` are pure TypeScript — no Phaser objects — so the targeting rules and the cooldown and damage behavior are unit-testable in Node with explicit deltas (T1, T5); the `Projectile`'s movement and all combat visuals are Phaser (A1) and join the coverage exclusion (T2).

Scenes own their own objects and subscriptions and remove both on shutdown (A5, A6). The page around the canvas is plain CSS (A7); everything the player sees inside the canvas is Phaser.

Two things live on the page level, not in a scene: the rotate prompt (G21) is a DOM overlay created by `main.ts`, because it must cover the menu as well, and `#app` carries the test-seam attributes the e2e tests wait on (T3) — `data-scene` (the active scene key), `data-game-status` (the manager's status), the wave state: `data-wave` (the wave number, G54–G58), `data-wave-active`, `data-active-enemies`, `data-enemies-to-spawn`, `data-escaped-enemies`, `data-defeated-enemies` (G52), the placement state: `data-placed-towers` (count), `data-placement-active` (boolean), and the economy state: `data-currency` (the player's currency, G44) and `data-lives` (the player's lives, G63) — all projected from the scene manager and the state events, not copies of state (Q5, G17).
