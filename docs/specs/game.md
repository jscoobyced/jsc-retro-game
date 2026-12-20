# Spec: Game

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Scenes and flow

- **G1.** The game starts in `BootScene`, which initializes essential game configuration and transitions to `PreloadScene`. It shows nothing to the user.
- **G2.** `PreloadScene` prepares the asset-loading structure without requiring external artwork and transitions to `MainMenuScene` once the bundled pixel font is loaded (V5) — canvas text rasterizes on creation, so the font must be ready before the menu draws. It owns the loading pipeline for later changes.
- **G3.** `MainMenuScene` shows the title "JSC Tower Defense" and a "Play" button in the retro style. Play works with both mouse and touch and starts `GameScene`. There are no other menu items.
- **G4.** `GameScene` shows the battlefield: ground, the path with its entrance and exit (G7), the tower selection panel (G38), and the HUD (G16). Enemies exist only while a wave is active (G29): they spawn at the entrance, move along the path, and are removed at the exit (G28). Placed towers (G37) persist on the battlefield while the scene is alive.
- **G5.** Scene transitions are the only navigation. There are no other screens yet (no settings, game over, or victory screen).

## The battlefield

- **G6.** The background is the `ground` token covering the whole design resolution, with sparse terrain variation: 16px pixel clusters in one darker ground tone (the single shadow tone, V6). The clusters never touch the path and never reduce its visibility (G7).
- **G7.** The path is one continuous band, 48 design pixels wide (three 16px cells, V4), running from a visible entrance at the left edge to a visible exit at the right edge. It is made of straight segments with right-angle turns, drawn in the `path` token with a 2px `ink` outline (V6), clearly distinct from the ground at every supported viewport. The entrance and the exit are each marked so a player can tell where enemies come from and where they go (G22). The exact waypoints are data (G22), not scene code.
- **G9.** The basic enemy is a moving placeholder sprite (the `enemy` token, circle silhouette, G26) that follows the path. The MVP's static placeholder enemy is removed. It uses a different silhouette from the tower, so the two are distinguishable without color (V3).
- **G10.** The battlefield runs no combat and no economy: enemies walk the path and leave at the exit (G28). Damage and rewards are later phases. Tower placement is described in G36–G43.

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

- **G29.** A spawner system keeps the collection of active enemies. While a wave is active it spawns exactly one enemy at the entrance per spawn interval (1000 ms, config in G30) until the to-spawn count reaches 0. Enemies never spawn in a burst, and the spawner does nothing while no wave is active or while the game is paused (G15). The live Enemy objects live here; the game state holds their counts (G11).
- **G30.** The test wave is one type of enemy (the basic enemy, G25) and its size is 5 (config in `data/enemy.ts`). There is no wave variety, no scaling, and no second enemy type.
- **G31.** A wave completes when the to-spawn count is 0 and no active enemies remain. On completion the state marks the wave inactive, increments the wave number (G13), and the Start Wave button re-enables (G34).

## Start Wave

- **G32.** The Start Wave button sits in the HUD bar, to the left of the pause button: primary button style (`accent` fill, 2px `ink` border, `ink` label "Start Wave"), hit area at least 44×44 design pixels, working with both touch and mouse (Q1).
- **G33.** Pressed while no wave is active, the button starts the wave: the state marks the wave active and sets the to-spawn count to the wave size (G30), and the spawner begins (G29). Pressed while a wave is active, it does nothing — no duplicate starts, no queueing.
- **G34.** The button has three states: normal (`accent` fill, `ink` label); pressed (darker fill, 2px down-shift); disabled while a wave is active (`ui-bg` fill, `ui-text` label, no pressed response). The disabled state is the visual indication that a wave is in progress.
- **G35.** Pointers that land on UI elements never reach the battlefield beneath them: scene pointer logic ignores any event that began on a UI element, including placement input (G39).

## Game state

- **G11.** One typed in-memory state is the single source of truth, owned by `GameStateManager`. Fields: `playerHealth` (number), `currency` (number), `wave` (number, 1-based), `status` (`MENU | PLAYING | PAUSED | GAME_OVER`), `paused` (boolean), `activeEnemies` (number), `waveActive` (boolean), `enemiesToSpawn` (number), `escapedEnemies` (number), and the placement fields (G43). No other module mutates this state.
- **G12.** Initial values: `playerHealth` 100, `currency` 100, `wave` 1, `status` `MENU`, `paused` false, `activeEnemies` 0, `waveActive` false, `enemiesToSpawn` 0, `escapedEnemies` 0, no placed towers, no selected tower type, no selected tower, placement mode inactive.
- **G13.** Every change to the state goes through an explicit `GameStateManager` method, and each change emits its typed event from `GameEvents.ts` (`HEALTH_CHANGED`, `CURRENCY_CHANGED`, `WAVE_CHANGED`, `STATUS_CHANGED`, `WAVE_STATE_CHANGED`, and the placement events, G43). `WAVE_STATE_CHANGED` carries the four wave fields from G11 together.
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

## Tower placement

- **G36.** Tower configuration is data-driven in `data/tower.ts`, separate from the Tower entity (A4). Each type has a unique id, display name, purchase cost, base damage, attack range, attack speed, and a short description. This phase defines exactly one type, the Basic Tower: cost 50, damage 10, attack range 120 design pixels, attack speed 1 attack per second. Damage, attack range, and attack speed are display data only this phase — nothing computes combat from them. The cost is enforced by the tower purchase (G44) and is always read from this configuration, never hardcoded elsewhere. The configuration is shaped so that adding a tower type is a data change, not a placement-system change.
- **G37.** A placed Tower entity has: its unique id, its tower type, its world position, its configuration reference, its level (initialized to 1), its visual representation, and its selection state. Gameplay data stays separate from rendering; the entity is created and destroyed cleanly; placement rules live in the PlacementSystem (G40), never in the entity; it has no combat behavior. It renders as the `tower` placeholder (48×48 square, 2px `ink` outline, V4), distinguishable from the terrain.
- **G38.** The tower selection panel shows every available tower type (this phase: the Basic Tower only), each with its icon, name, purchase cost, short description, and availability state — the unaffordable state (G48) while the player's currency is below the tower's cost (G36). Selecting a type checks funds first (G45): while unaffordable the selection is rejected; otherwise it enters placement mode for the type (G39). Placing a tower on valid terrain is a purchase (G44, G46).
- **G39.** In placement mode a ghost preview — the tower's visual at 50% opacity — follows the pointer or touch, snapped to the 16px pixel grid (V4), and shows the validation result for the position under it (G40): the valid ghost has a 2px `accent` outline and a `ui-text` check symbol at its center; the invalid ghost has a 2px dashed `enemy` outline and an `enemy` cross symbol at its center — the state is never carried by color alone (V3). The ghost is never a placed tower and never blocks input to the battlefield. Placement mode can be active at any time while `status` is `PLAYING` (G14), including while a wave is active. It ends by a successful placement (G41), by Escape on a keyboard, by the visible Cancel button, or by re-selecting the type in the panel; every exit leaves no tower. A pointer that began on UI never places a tower (G35).
- **G40.** A PlacementSystem decides whether a position is valid; validation is independent of the UI rendering (A2) and exposes one typed result that both the preview and the placement interaction consume. A position is invalid if: it is outside the playable battlefield; the tower's footprint overlaps the enemy path — measured against the static path definition (the G22 waypoints and the 48px band), never against the enemies' current positions; the footprint overlaps an existing placed tower (G37); or the footprint falls inside a map area explicitly marked blocked (the current map marks none). The tower's footprint — its full size, not just its center point — is checked.
- **G41.** A tap or click on valid terrain creates exactly one tower at that position (G37), ends placement mode, and hides the ghost. A tap or click on invalid terrain creates nothing, keeps placement mode active, and shows the invalid-placement feedback (G39). Cancellation exits placement mode without creating a tower (G39). Pointer and touch behave identically.
- **G42.** Tapping a placed tower selects it: the tower is highlighted (2px `accent` square outline, 4px clear) and the tower selection panel (G38) switches from the tower card to an information display showing the tower's name, level, damage, attack range, and attack speed from its configuration (G36). It is informational only — no upgrade or sell action. While a tower is selected, its attack range is drawn as a circle around it in world coordinates, visible only while that tower is selected and redrawn only when the selection changes. Tapping empty terrain dismisses the selection; tapping another tower switches it.
- **G43.** The game state (G11) additionally tracks: the placed towers (each with id, type, world position, level), the currently selected tower type, the currently selected placed tower, and whether placement mode is active. Each change goes through a `GameStateManager` method and emits its typed event (G13): `TOWER_TYPE_SELECTED` (the selected type, or none), `TOWER_PLACED` (the placed tower), `TOWER_SELECTED` (the selected tower, or none). As with the enemies (G29), the live Tower objects live in the scene; the state holds their data and the selection fields.

## Tower purchase

- **G44.** Placing a tower on valid terrain is a purchase: the tower's cost (read from its data configuration, G36 — never hardcoded in the scene, the panel, or any other call site) is deducted from the player's currency exactly once, and the deduction and the tower's creation happen in one `GameStateManager` operation. No sequence of actions creates a tower without deducting its cost, or deducts a cost without creating a tower. The deduction is announced with `CURRENCY_CHANGED` (G13), and the HUD's currency readout updates immediately (G16, G17).
- **G45.** Selecting a tower type checks funds before placement mode starts: the player's currency is compared to the tower's cost (G36), and if it is below, the selection is rejected — no placement mode, no ghost, no state change, no event. If it is at or above, placement mode starts exactly as before (G39). The check lives in the state manager's type-selection method, which is the single enforcement point: the card tap and every other caller go through it.
- **G46.** A tap on valid terrain while placement mode is active (G39) completes the purchase: the state manager re-validates funds at the moment of purchase, then deducts the cost and records the tower in the same operation (G44). Placement mode ends and the ghost hides (G39, G41). A tap on invalid terrain creates nothing, deducts nothing, and keeps placement mode active (G41).
- **G47.** Cancellation — Escape, the Cancel button, or re-selecting the type (G39) — never deducts currency, and neither does a rejected selection (G45). The currency never goes below zero: a purchase that would take it below zero is refused — no tower, no deduction. With the starting currency of 100 (G12) and the Basic Tower's cost of 50 (G36), the player can place exactly two towers before the card becomes unaffordable (G48).
- **G48.** While the player's currency is below the tower's cost (G36), the tower card (G38) shows its unaffordable state: the card's contents (icon, name, cost, description) are dimmed to 50% opacity and a padlock glyph is drawn at the card's center — a 24×16 body in `ui-text` with a 2px `ink` outline and a 6×6 `ink` keyhole, with a shackle above the body in 2px `ui-text` carrying a 2px `ink` outline on each side (per the chosen design in `docs/mockups/purchase/`). The shackle is `ui-text`, never plain `ink`: `ink` on the `ui-bg` card does not read. The state is carried by the lock glyph and the dimming together, never by color or dimming alone (V3), and works with touch and mouse (Q1). While unaffordable, tapping the card does nothing (G45). The card's state is derived from the currency-vs-cost comparison and re-evaluated on every `CURRENCY_CHANGED` (G13); no UI keeps a copy (Q5). In this change the currency never increases, so once unaffordable the card stays unaffordable until a later change adds income.

## Screens

### Main menu

Centered column on the page background: the title "JSC Tower Defense" (pixel font), then the Play button (primary style) below it. Pressing Play starts the game (G3). No other controls.

### Battlefield (GameScene)

Top: the HUD bar (health, currency, wave; Start Wave and pause at the right, G16). The tower selection panel (G38) is a horizontal dock at the bottom-left of the field, per the chosen design in `docs/mockups/placement/`. Below: the battlefield — ground, the path running from the marked entrance at the left edge to the marked exit at the right edge (G7). While a wave is active, basic enemies with health bars (G26) move along the path (G27); between waves the battlefield is empty of enemies. In placement mode, the ghost preview (G39) follows the pointer over the field; when a placed tower is selected, its range circle (G42) and the information panel show. The HUD bar and the dock render above the battlefield: towers, range circles and enemies pass beneath them, so the circle of a selected tower near an edge is clipped by the bar or the dock rather than drawn over them. No tower can be damaged, and nothing else happens. No empty, loading, or error states exist.

### Rotate prompt

Full-screen dark overlay (the `ui-bg` token) with the centered message "Please rotate your device" (G21). It appears over whatever scene is active when the viewport is portrait.
