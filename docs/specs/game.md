# Spec: Game

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Scenes and flow

- **G1.** The game starts in `BootScene`, which initializes essential game configuration and transitions to `PreloadScene`. It shows nothing to the user.
- **G2.** `PreloadScene` prepares the asset-loading structure without requiring external artwork and transitions to `MainMenuScene` once the bundled pixel font is loaded (V5) — canvas text rasterizes on creation, so the font must be ready before the menu draws. It owns the loading pipeline for later changes.
- **G3.** `MainMenuScene` shows the title "JSC Tower Defense" and a "Play" button in the retro style. Play works with both mouse and touch and starts `GameScene`. There are no other menu items.
- **G4.** `GameScene` shows the test battlefield: background, enemy path, one placeholder tower, one placeholder enemy, and the HUD.
- **G5.** Scene transitions are the only navigation. There are no other screens yet (no settings, game over, or victory screen).

## The test battlefield

- **G6.** The background is a single color field (the `ground` token) covering the whole design resolution.
- **G7.** The path is a visible route (the `path` token) running from the left edge to the right edge, made of straight segments with right-angle turns, clearly distinct from the background.
- **G8.** The placeholder tower is one simple shape (the `tower` token) placed off the path. It is static.
- **G9.** The placeholder enemy is one simple shape (the `enemy` token) placed on the path. It is static and uses a different silhouette from the tower, so the two are distinguishable without color.
- **G10.** No gameplay rules run in the MVP: no movement, combat, spawning, placement input, or wave progression. The battlefield is a static test environment.

## Game state

- **G11.** One typed in-memory state is the single source of truth, owned by `GameStateManager`. Fields: `playerHealth` (number), `currency` (number), `wave` (number, 1-based), `status` (`MENU | PLAYING | PAUSED | GAME_OVER`), `paused` (boolean). No other module mutates this state.
- **G12.** Initial values: `playerHealth` 100, `currency` 100, `wave` 1, `status` `MENU`, `paused` false.
- **G13.** Every change to the state goes through an explicit `GameStateManager` method, and each change emits its typed event from `GameEvents.ts` (`HEALTH_CHANGED`, `CURRENCY_CHANGED`, `WAVE_CHANGED`, `STATUS_CHANGED`).
- **G14.** `status` becomes `PLAYING` when the game starts from the main menu. Pausing is allowed only from `PLAYING` (→ `PAUSED`, `paused` true); resuming only from `PAUSED` (→ `PLAYING`, `paused` false). `GAME_OVER` is defined but unreachable in the MVP.
- **G15.** While `status` is `PAUSED`, no gameplay time advances: no gameplay updates or timers run. (Trivially true in the MVP; binding for later changes.)

## HUD

- **G16.** The HUD is visible at all times in `GameScene` and shows, left to right: player health, currency, wave number. The pause button sits in the top-right corner.
- **G17.** HUD values come from game state via its events (G13); the HUD keeps no copy (Q5).
- **G18.** The HUD is a fixed bar at the top of the screen (screen-relative, not world-relative) and does not cover the center of the battlefield.
- **G19.** The pause button toggles pause/resume (G14), has a hit area of at least 44×44 design pixels, and shows a distinct pressed state: `accent` fill with the `ink` glyph (V2).
- **G20.** HUD labels and values use the pixel font at a size readable on a phone (V5); all values render as integers.

## Orientation

- **G21.** The game supports landscape viewports only. When the viewport is portrait (height > width), a full-screen rotate prompt shows the message "Please rotate your device". The viewport and canvas are never rotated with CSS. The game and its state are preserved behind the prompt, and the prompt hides automatically when the viewport becomes landscape.

## Screens

### Main menu

Centered column on the page background: the title "JSC Tower Defense" (pixel font), then the Play button (primary style) below it. Pressing Play starts the game (G3). No other controls.

### Test battlefield (GameScene)

Top: the HUD bar (health, currency, wave, pause at right). Below: the battlefield — ground background, the path running left to right, the placeholder tower beside the path, the placeholder enemy on it. Everything is static (G10). No empty, loading, or error states exist.

### Rotate prompt

Full-screen dark overlay (the `ui-bg` token) with the centered message "Please rotate your device" (G21). It appears over whatever scene is active when the viewport is portrait.
