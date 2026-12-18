# Spec: Testing

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Rules

- **T1.** Unit tests (Vitest, Node environment, no DOM) cover the testable logic: the game config imports and its key values (A8), the design constants (A4, A8), the palette tokens (A4, V2) and their numeric conversion, the initial game state values (G12), and state transitions with their events (G13, G14). Per the repo standard, every requirement id gets a test that would fail if it were false; ids that are visual or interactive (layout, input, rendering) are proven by the smoke test plus a manual check instead.
- **T2.** The coverage floor is 80% (lines, functions, branches, statements) over `src/**`. Phaser scene and UI files are excluded from the floor with a documented `shortcut:` comment in the coverage config, following the existing `src/main.ts` pattern. The floor itself is never lowered, and no DOM test environment is added.
- **T3.** The Playwright smoke test (`tests/e2e/smoke.spec.ts`) verifies: the app loads with no page errors; the Phaser canvas is visible; the main menu is reached with the pixel font loaded (V5); tapping Play with a touch input reaches the game (the HUD is visible; Q1's mouse path was verified in the ui-check). Playwright cannot read what the canvas draws, so it waits on the `data-scene` / `data-game-status` seam that `main.ts` projects onto `#app` (see Architecture), and taps the Play button's design coordinates scaled from the canvas bounding box, in a touch-enabled context (Q1). It runs with `pnpm test:e2e` against a locally started app, and it is **not** part of `pnpm check` — wiring it into the check or CI is a later change, after it runs reliably in this environment.
- **T4.** Before work is called finished, `pnpm check` (prettier, eslint, tsc, gitleaks, unit tests with coverage) passes and `pnpm build` succeeds. A test is never reported as passed unless it actually ran.
- **T5.** Tests are deterministic: no real-time waits, no uncontrolled randomness, no dependence on animation timing.

## What exists after the mvp change

| Test                             | Proves                                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `tests/unit/game-config.test.ts` | T1: the config imports; design resolution and pixel-art settings (A8, V4, G1–G5 scene order)                                      |
| `tests/unit/game-state.test.ts`  | T1: initial values (G12); transitions and events (G13, G14)                                                                       |
| `tests/unit/constants.test.ts`   | T1: design size 960×540 (A8); the nine palette tokens mirror the V2 table (A4, V2)                                                |
| `tests/unit/color.test.ts`       | T1: the palette tokens convert to the numeric colors Phaser 4 shapes take (A4)                                                    |
| `tests/e2e/smoke.spec.ts`        | T3: load, canvas, menu with the pixel font loaded (V5), touch-tap Play → game (Q1) — via the `data-scene`/`data-game-status` seam |

The e2e test needs a browser; this container has a headless Chromium, so it runs here as `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright pnpm test:e2e` (the browser in `/ms-playwright` must match the installed Playwright version).
