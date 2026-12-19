# Spec: Testing

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Rules

- **T1.** Unit tests (Vitest, Node environment, no DOM) cover the testable logic: the game config imports and its key values (A8), the design constants (A4, A8), the palette tokens (A4, V2) and their numeric conversion, the initial game state values (G12), state transitions with their events (G13, G14), the path math (G23: total length, position and facing at distances including segment boundaries, 0, and the exit), the enemy and wave config values (G25, G30), and the spawner behavior (G29–G31: one spawn per interval, no burst, no duplicate start, wave completion). Per the repo standard, every requirement id gets a test that would fail if it were false; ids that are visual or interactive (layout, input, rendering, enemy movement on the canvas) are proven by the e2e tests and the ui-check instead.
- **T2.** The coverage floor is 80% (lines, functions, branches, statements) over `src/**`. Phaser scene and UI files are excluded from the floor with a documented `shortcut:` comment in the coverage config, following the existing `src/main.ts` pattern. `Enemy.ts` is a Phaser rendering entity and joins that exclusion list. The floor itself is never lowered, and no DOM test environment is added.
- **T3.** The Playwright tests run with `pnpm test:e2e` against a locally started app and are **not** part of `pnpm check` — wiring them into the check or CI is a later change, after they run reliably in this environment. `tests/e2e/smoke.spec.ts` verifies: the app loads with no page errors; the Phaser canvas is visible; the main menu is reached with the pixel font loaded (V5); tapping Play with a touch input reaches the game (the HUD is visible; Q1's mouse path was verified in the ui-check). `tests/e2e/battlefield.spec.ts` verifies: the game scene loads; the Start Wave button is visible and clickable; clicking it starts a wave (the state seam flips to wave active); enemies spawn (the active-enemy count rises, then falls as they exit); and the wave eventually completes (wave active false, escaped count equals the wave size, G31). Playwright cannot read what the canvas draws, so both tests wait on the seam attributes that `main.ts` projects onto `#app` (see Architecture) and tap the buttons' design coordinates scaled from the canvas bounding box, in a touch-enabled context (Q1). Enemy movement between spawns (G27) is verified by the ui-check screenshots, not by Playwright.
- **T4.** Before work is called finished, `pnpm check` (prettier, eslint, tsc, gitleaks, unit tests with coverage) passes and `pnpm build` succeeds. A test is never reported as passed unless it actually ran.
- **T5.** Tests are deterministic: no real-time waits, no uncontrolled randomness, no dependence on animation timing. The spawner's tests drive it with explicit delta values, not wall-clock timers.

## What exists after the battlefield change

| Test                              | Proves                                                                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tests/unit/game-config.test.ts`  | T1: the config imports; design resolution and pixel-art settings (A8, V4, G1–G5 scene order)                                                                 |
| `tests/unit/game-state.test.ts`   | T1: initial values (G12); transitions and events (G13, G14) — including the wave-state fields and `WAVE_STATE_CHANGED`                                       |
| `tests/unit/constants.test.ts`    | T1: design size 960×540 (A8); the ten palette tokens mirror the V2 table (A4, V2)                                                                            |
| `tests/unit/color.test.ts`        | T1: the palette tokens convert to the numeric colors Phaser 4 shapes take (A4)                                                                               |
| `tests/unit/path.test.ts`         | T1: total path length (G23); position and facing at 0, mid-segment, every waypoint, and the exit; the enemy and wave config values (G22, G23, G25, G28, G30) |
| `tests/unit/wave-spawner.test.ts` | T1: one enemy per spawn interval, no burst (G29); a second Start Wave during a wave is ignored (G33); completion when all enemies have exited (G31)          |
| `tests/e2e/smoke.spec.ts`         | T3: load, canvas, menu with the pixel font loaded (V5), touch-tap Play → game (Q1) — via the seam attributes                                                 |
| `tests/e2e/battlefield.spec.ts`   | T3: game scene loads, Start Wave visible, click starts the wave, enemies spawn and exit, wave completes (G29, G31, G33)                                      |

The e2e tests need a browser; this container has a headless Chromium, so they run here as `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright pnpm test:e2e` (the browser in `/ms-playwright` must match the installed Playwright version).
