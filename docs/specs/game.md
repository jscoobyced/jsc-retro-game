# Spec: Game

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Scenes and flow

- **G1.** The game starts in `BootScene`, which initializes essential game configuration and transitions to `PreloadScene`. It shows nothing to the user.
- **G2.** `PreloadScene` prepares the asset-loading structure without requiring external artwork and transitions to `MainMenuScene` once the bundled pixel font is loaded (V5) — canvas text rasterizes on creation, so the font must be ready before the menu draws. It owns the loading pipeline for later changes.
- **G3.** `MainMenuScene` shows the title "JSC Tower Defense" and a "Play" button in the retro style. Play works with both mouse and touch and starts `GameScene`. There are no other menu items.
- **G4.** `GameScene` shows the battlefield: ground, the path with its entrance and exit (G7), one static placeholder tower (G8), and the HUD (G16). Enemies exist only while a wave is active (G29): they spawn at the entrance, move along the path, and are removed at the exit (G28).
- **G5.** Scene transitions are the only navigation. There are no other screens yet (no settings, game over, or victory screen).

## The battlefield

- **G6.** The background is the `ground` token covering the whole design resolution, with sparse terrain variation: 16px pixel clusters in one darker ground tone (the single shadow tone, V6). The clusters never touch the path and never reduce its visibility (G7).
- **G7.** The path is one continuous band, 48 design pixels wide (three 16px cells, V4), running from a visible entrance at the left edge to a visible exit at the right edge. It is made of straight segments with right-angle turns, drawn in the `path` token with a 2px `ink` outline (V6), clearly distinct from the ground at every supported viewport. The entrance and the exit are each marked so a player can tell where enemies come from and where they go (G22). The exact waypoints are data (G22), not scene code.
- **G8.** The placeholder tower is one simple shape (the `tower` token, 48×48, square silhouette) placed off the path. It is static; it does nothing.
- **G9.** The basic enemy is a moving placeholder sprite (the `enemy` token, circle silhouette, G26) that follows the path. The MVP's static placeholder enemy is removed. It uses a different silhouette from the tower, so the two are distinguishable without color (V3).
- **G10.** The battlefield runs no combat, no tower placement input, and no economy: enemies walk the path and leave at the exit (G28). Damage, placement, rewards and wave variety are later phases.

## Path

- **G22.** The path is defined as an ordered list of world-space waypoints (entrance, turns, exit) in a data module (`data/path.ts`). Enemy movement consumes this data; it is never hardcoded inside the Enemy class, and new maps mean new waypoint lists.
- **G23.** Path math is pure functions over the waypoint list: the total path length in design pixels, and the position (x, y) and facing direction at any distance along the path. Distance 0 is the entrance; the total length is the exit. There is no pathfinding: enemies always follow the defined order.

## Enemy

- **G24.** The Enemy entity has: its position, health and maximum health, movement speed, current path progress (distance traveled along the path), its current path segment, and an alive/finished state.
- **G25.** Enemy configuration — health 100, speed 80 design pixels per second, sprite size 32×32 — lives in a data module (`data/enemy.ts`), separate from the Enemy's behavior (A4).
- **G26.** The enemy renders as a 32×32 circle placeholder sprite: `enemy` fill, 2px `ink` outline (V6). Above it, 8 design pixels clear, is a 32×8 health bar: 2px `ink` outline, `ui-bg` track, `accent` fill proportional to health over maximum health. The bar updates whenever the enemy's health changes; nothing deals damage this phase, so it stays full.
- **G27.** Enemy movement uses Phaser's delta time: each update advances the enemy's path progress by speed × delta in milliseconds, so movement is frame-rate independent. The enemy's position and facing come from the path math (G23). At a waypoint the enemy turns onto the next segment — an instant direction change, consistent with the pixel style (V8).
- **G28.** When an enemy's progress reaches the total path length it has finished: it stops, is marked finished, is removed from the scene, and the game state counts it as an escaped enemy (G11, G13). Defeat (health reaching zero) is unreachable this phase because nothing deals damage.

## Spawning and the test wave

- **G29.** A spawner system keeps the collection of active enemies. While a wave is active it spawns exactly one enemy at the entrance per spawn interval (1000 ms, config in G30) until the to-spawn count reaches 0. Enemies never spawn in a burst, and the spawner does nothing while no wave is active or while the game is paused (G15).
- **G30.** The test wave is one type of enemy (the basic enemy, G25) and its size is 5 (config in `data/enemy.ts`). There is no wave variety, no scaling, and no second enemy type.
- **G31.** A wave completes when the to-spawn count is 0 and no active enemies remain. On completion the state marks the wave inactive, increments the wave number (G13), and the Start Wave button re-enables (G34).

## Start Wave

- **G32.** The Start Wave button sits in the HUD bar, to the left of the pause button: primary button style (`accent` fill, 2px `ink` border, `ink` label "Start Wave"), hit area at least 44×44 design pixels, working with both touch and mouse (Q1).
- **G33.** Pressed while no wave is active, the button starts the wave: the state marks the wave active and sets the to-spawn count to the wave size (G30), and the spawner begins (G29). Pressed while a wave is active, it does nothing — no duplicate starts, no queueing.
- **G34.** The button has three states: normal (`accent` fill, `ink` label); pressed (darker fill, 2px down-shift); disabled while a wave is active (`ui-bg` fill, `ui-text` label, no pressed response). The disabled state is the visual indication that a wave is in progress.
- **G35.** Pointers that land on UI elements never reach the battlefield beneath them. This phase has no battlefield input, but the rule binds the tower-placement phase: scene pointer logic must ignore any event that began on a UI element.

## Game state

- **G11.** One typed in-memory state is the single source of truth, owned by `GameStateManager`. Fields: `playerHealth` (number), `currency` (number), `wave` (number, 1-based), `status` (`MENU | PLAYING | PAUSED | GAME_OVER`), `paused` (boolean), `activeEnemies` (number), `waveActive` (boolean), `enemiesToSpawn` (number), `escapedEnemies` (number). No other module mutates this state. The live Enemy objects themselves live in the spawner (G29); the state holds their counts.
- **G12.** Initial values: `playerHealth` 100, `currency` 100, `wave` 1, `status` `MENU`, `paused` false, `activeEnemies` 0, `waveActive` false, `enemiesToSpawn` 0, `escapedEnemies` 0.
- **G13.** Every change to the state goes through an explicit `GameStateManager` method, and each change emits its typed event from `GameEvents.ts` (`HEALTH_CHANGED`, `CURRENCY_CHANGED`, `WAVE_CHANGED`, `STATUS_CHANGED`, `WAVE_STATE_CHANGED`). `WAVE_STATE_CHANGED` carries the four wave fields from G11 together.
- **G14.** `status` becomes `PLAYING` when the game starts from the main menu. Pausing is allowed only from `PLAYING` (→ `PAUSED`, `paused` true); resuming only from `PAUSED` (→ `PLAYING`, `paused` false). `GAME_OVER` is defined but unreachable in the MVP.
- **G15.** While `status` is `PAUSED`, no gameplay time advances: spawner timing, enemy movement, and scene timers all stop (G27, G29).

## HUD

- **G16.** The HUD is visible at all times in `GameScene` and shows, left to right: player health, currency, wave number. The Start Wave button (G32) and the pause button sit on the right, Start Wave to the left of pause.
- **G17.** HUD values come from game state via its events (G13); the HUD keeps no copy (Q5).
- **G18.** The HUD is a fixed bar at the top of the screen (screen-relative, not world-relative) and does not cover the center of the battlefield.
- **G19.** The pause button toggles pause/resume (G14), has a hit area of at least 44×44 design pixels, and shows a distinct pressed state: `accent` fill with the `ink` glyph (V2).
- **G20.** HUD labels and values use the pixel font at a size readable on a phone (V5); all values render as integers.

## Orientation

- **G21.** The game supports landscape viewports only. When the viewport is portrait (height > width), a full-screen rotate prompt shows the message "Please rotate your device". The viewport and canvas are never rotated with CSS. The game and its state are preserved behind the prompt, and the prompt hides automatically when the viewport becomes landscape.

## Screens

### Main menu

Centered column on the page background: the title "JSC Tower Defense" (pixel font), then the Play button (primary style) below it. Pressing Play starts the game (G3). No other controls.

### Battlefield (GameScene)

Top: the HUD bar (health, currency, wave; Start Wave and pause at the right, G16). Below: the battlefield — ground, the path running from the marked entrance at the left edge to the marked exit at the right edge (G7), the placeholder tower beside the path (G8). While a wave is active, basic enemies with health bars (G26) move along the path (G27); between waves the battlefield is empty of enemies. No tower can be placed or damaged, and nothing else happens. No empty, loading, or error states exist.

### Rotate prompt

Full-screen dark overlay (the `ui-bg` token) with the centered message "Please rotate your device" (G21). It appears over whatever scene is active when the viewport is portrait.
