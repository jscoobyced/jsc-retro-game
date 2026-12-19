# Status

## Where we are

The MVP foundation is on `main` (the `mvp` branch merged at Deploy): a Phaser 4 game with Boot → Preload → MainMenu → Game scenes, a static test battlefield (path, placeholder tower, placeholder enemy), a HUD with a working pause toggle, the rotate prompt, the typed `GameStateManager`, and the manual Playwright smoke test. No gameplay rules yet — towers, enemies and waves arrive in later changes. The Test stage's ui-check found one off-brand defect (canvas text fell back to a non-pixel font; root cause in `docs/changes/mvp/ui-check.md`) — fixed and re-verified. The Deploy stage's review found four Important findings, all fixed before the merge (`docs/changes/mvp/review.md`). On the `battlefield` branch (built, not yet merged) the static test battlefield is a live one: a meandering path from a visible entrance to a visible exit, a basic enemy that walks the path with a health bar, and a Start Wave interaction that spawns a five-enemy test wave and runs it to completion — the ground towers, combat and the economy build on next.

## How to run it

```
pnpm install      # once (also sets git core.hooksPath)
pnpm dev          # run on this computer (http://localhost:5173)
pnpm build        # production build into dist/
pnpm check        # everything, before calling work finished
pnpm check:fast   # without the slow tests, as you go
pnpm test         # the unit tests only
pnpm test:e2e     # the Playwright e2e tests (smoke + battlefield) — manual (browser bridged from /ms-playwright — see the Harness note below)
```

Requires Node 26 and gitleaks (https://github.com/gitleaks/gitleaks). Install pnpm with `npm install -g pnpm` (the only npm use).

## Done

- **Scaffold (no branch folder):** the kit vendored at `docs/ai-sdlc/`; `AGENTS.md` and the supporting docs; the Vite + TypeScript + Vitest + ESLint + Prettier + gitleaks harness with `pnpm check`; the pre-commit hook; CI; the OpenCode agents, skills and commands.
- **`mvp` (merged into `main`):** the Phaser 4 game shell (Boot → Preload → MainMenu → Game, 960×540 FIT-scaled, pixel-art rendering); the static test battlefield (G6–G10); the HUD with pause toggle (G16–G20); the rotate prompt (G21); the typed `GameStateManager` (G11–G15); the page-level test seam (`data-scene`, `data-game-status`); the unit tests (config, state, constants, colors — 100% on covered files); the manual Playwright smoke test; `docs/ART_BIBLE.md`; the README. Test stage: the ui-check (headless Chromium, `docs/changes/mvp/ui-check.md`) verified all screens and found the canvas-font fallback defect — `PreloadScene` now loads the bundled pixel font before the menu draws, and the canvas text uses the quoted family (V5); the smoke test asserts the font loads. Deploy stage: the review's four Important findings fixed — the smoke test now taps Play with the touchscreen in a `hasTouch` context (Q1's touch path proven); the pause pressed state is the accent fill with the ink glyph (G19, per the owner); the phaser-typescript and design-system skills corrected; the README and testing spec's stale "no browser" claims replaced; the kit's `2-design.md` placeholders restored. The merge also fixed `main`'s red CI (a prettier issue in `opencode.jsonc`).
- **`battlefield` (on the `battlefield` branch, not yet merged):** the live battlefield (G4–G10, G22–G34). A data-driven meander path — the centerline waypoints in `src/game/data/path.ts`, with movement (`src/game/utils/path.ts`) and the 48px band outline (`bandOutline`) both derived from the same data, so a new map's waypoints update movement and rendering together (G22, G23, G7); the basic enemy — a 32×32 `enemy`-token circle with a 2px `ink` outline and a 32×8 health bar, advancing by delta time (G24–G28); the `WaveSpawner` (no Phaser import, unit-tested with explicit deltas) that spawns a five-enemy test wave on Start Wave (G29–G31); and the four wave state fields plus `WAVE_STATE_CHANGED` in the `GameStateManager` (G11–G13). The HUD gained a Start Wave button with three states, disabled while a wave is active (G32–G34); the scene's update loop gates spawner and enemy updates on pause (G15). The `GROUND_SHADOW` palette token (ten tokens total) and its unit assertions. New unit tests (path math, wave state, spawner) and the manual Playwright battlefield e2e. Pause gating uses the scene's update loop rather than `scene.pause()` — a paused scene loses input in the installed Phaser 4.3.0. Test stage: `pnpm check` green (33 unit tests, 98.62% statements against the 80% floor); the e2e (smoke + battlefield) green via the browser bridge with zero page/console errors; the 30-check manual walkthrough (pause, rotate prompt, burst, long press, resize, refresh, back button, ugly-input probes) passed with zero page/console errors. The ui-check ran as a manual Playwright substitute (no browser-automation tool for the agent in this environment): every state — including all three Start Wave button states — matches the chosen mockup, and the one nit (320×180 `body` scrollHeight 184) is inert — `docs/changes/battlefield/ui-check.md`.

## Review notes

- **`mvp` (Deploy):** four Important findings, all fixed in `Deploy: review fixes` — unproven touch path (Q1), the phaser-typescript skill telling agents to avoid the installed version, stale "no browser" claims in the README and testing spec, and the design-system skill claiming HUD colors and a coin icon that don't exist (owner: an error). Owner decisions: the pause pressed state is the accent fill with the ink glyph (ui-text on accent is 1.48:1, so the glyph follows the primary button's ink-on-accent convention); the skill's HUD color-coding/coin icon corrected, not the code. Nits 2–4 (scene-order test asserts class names, silent font-load fallback, hand-synced Play coordinates) left as is — each fails in the safe direction; recorded in `docs/changes/mvp/review.md`. No independent second-model review: only one model is configured here, and the tests and the ui-check were both run. The e2e smoke test was re-run green at Deploy (touch tap).

## Harness

- `pnpm check`: gitleaks, prettier check, eslint (typescript-eslint recommended, complexity ≤ 15), `tsc --noEmit`, vitest with an 80% coverage floor over `src/` (the DOM entry `src/main.ts` and the Phaser scene/UI layer are excluded — see the shortcut note in `vite.config.ts`).
- `pnpm check:fast`: identical today.
- `pnpm test:e2e`: the Playwright e2e tests (smoke + battlefield), **manual only** (not in `pnpm check` or CI, per the mvp intent). It starts `pnpm dev` itself. A headless Chromium is available in this container at `/ms-playwright`, but it holds build 1260 while the installed Playwright 1.66.0 expects build 1259 (its `browsers.json`), so `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright` fails directly. Bridge the browser into a writable dir under the expected build name — `mkdir -p /tmp/opencode/mspw && ln -s /ms-playwright/chromium_headless_shell-1260 /tmp/opencode/mspw/chromium_headless_shell-1259` — and run as `PLAYWRIGHT_BROWSERS_PATH=/tmp/opencode/mspw pnpm test:e2e`.
- Headless-shell touch flake: under load a dropped `touchEnd` leaves the page's input stack stuck ("touch in progress"), so every later touch is ignored until a bare CDP `touchEnd` clears it. The e2e tests are unaffected (one settled tap per state), but a future multi-tap e2e or manual probe should give tap-heavy sections a fresh page/context, retry a settled tap, or clear the stack with `Input.dispatchTouchEvent` type `touchEnd`.
- Pre-commit hook: format, lint, types, secrets scan (no tests).
- CI (GitHub Actions): secrets scan first, then `pnpm check:fast`, Node 26, pnpm.
- Pushing to `origin` from this container: there is no SSH key, so push once over HTTPS with gh's token — `git -c credential.helper='!f() { echo "username=git"; echo "password=$(gh auth token)"; }; f' push https://github.com/jscoobyced/jsc-retro-game.git <branch>` — and leave the remote's SSH URL as is.
- What is missing, on purpose: end-to-end tests in `pnpm check` or CI (the e2e tests are manual-only, per the mvp intent); a browser-automation tool for the `ui-check` agent (not configured in this environment — until then the UI check is manual); a second model for the reviewers (only one model is configured, so the reviewer runs on the builder's model).
- Improve run at the Deploy of `mvp`: AGENTS.md gained two rules (stop a dev server's whole process tree and verify a port with a real request, because `ss` reports busy ports as free in this container; `git add` only the change's paths, never `-A`, so the owner's untracked work stays out of the branch); REVIEW.md now counts the project's skill files and the vendored kit as docs the review must check; `docs/IMPROVE.md` gained this container's session-data layout and two "Seen once" entries.

## Ideas for later

-
