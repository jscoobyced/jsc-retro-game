# Spec: Testing

Part of the [spec](../spec.md), which has the summary, the terms, the quality rules and the index of every area file.

## Rules

- **T1.** Unit tests (Vitest, Node environment, no DOM) cover the testable logic: the game config imports and its key values (A8), the initial game state values (G12), and state transitions with their events (G13, G14). Per the repo standard, every requirement id gets a test that would fail if it were false; ids that are visual or interactive (layout, input, rendering) are proven by the smoke test plus a manual check instead.
- **T2.** The coverage floor is 80% (lines, functions, branches, statements) over `src/**`. Phaser scene and UI files are excluded from the floor with a documented `shortcut:` comment in the coverage config, following the existing `src/main.ts` pattern. The floor itself is never lowered, and no DOM test environment is added.
- **T3.** The Playwright smoke test (`tests/e2e/smoke.spec.ts`) verifies: the app loads with no page errors; the Phaser canvas is visible; the main menu shows the title "JSC Tower Defense" and the Play button; pressing Play reaches the game (the HUD is visible). It runs with `pnpm test:e2e` against a locally started app, and it is **not** part of `pnpm check` — wiring it into the check or CI is a later change, after it runs reliably in this environment.
- **T4.** Before work is called finished, `pnpm check` (prettier, eslint, tsc, gitleaks, unit tests with coverage) passes and `pnpm build` succeeds. A test is never reported as passed unless it actually ran.
- **T5.** Tests are deterministic: no real-time waits, no uncontrolled randomness, no dependence on animation timing.

## What exists after the mvp change

| Test                             | Proves                                                                |
| -------------------------------- | --------------------------------------------------------------------- |
| `tests/unit/game-config.test.ts` | T1: the config imports; design resolution and pixel-art settings (A8) |
| `tests/unit/game-state.test.ts`  | T1: initial values (G12); transitions and events (G13, G14)           |
| `tests/e2e/smoke.spec.ts`        | T3: load, canvas, menu, Play → game                                   |

The e2e test needs a browser, which this environment does not have yet; until then it is run where a browser exists and its status is reported as a limitation, per the intent.
