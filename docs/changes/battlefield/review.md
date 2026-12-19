# Review: battlefield

Reviewer agent, fresh session, against base branch `main` (merge base 662c70d). Deploy stage, after Test.

## Report

## Review of the `battlefield` branch

Reviewed: the `battlefield` branch against `main` at merge base `662c70d` — 6 commits (`193e97c`…`a38ec94`), 40 files; the working tree is clean against HEAD and there are no untracked files. Plan: `docs/changes/battlefield/plan.md`, with `intent.md` and `ui-check.md` in the same folder.

Not read: `docs/mockups/battlefield/chosen-design-battlefield.png` (binary screenshot; the visual match is the ui-check's job and is recorded in `docs/changes/battlefield/ui-check.md`).

Ran: `pnpm test` — 33 tests passed in 6 files; coverage 98.62% statements / 93.33% branches / 100% functions / 99.21% lines, above the 80% floor; the only uncovered lines are `WaveSpawner.ts:34,52` and `path.ts:57`. `pnpm check:fast` — ALL CHECKS PASSED (gitleaks clean over 18 commits, prettier, eslint, tsc, vitest); identical to `pnpm check` here, since no e2e is wired into the check yet. `node -e` path math over `PATH_POINTS`: `totalLength` = 2560; `pointAt(−50)` → entrance, `pointAt(9999)` → exit, `pointAt(820)` → the corner facing down the next segment; `bandOutline`'s 12-point polygon equals the one pinned in `path.test.ts`. `node -e` spawner simulation: spawns at t = 100, 1100, 2100, 3100, 4100 ms; a 5000 ms hiccup tick spawned exactly one more enemy (the cap held); no spawns after the last exit; a second `startWave` reset cleanly.

### Important

None.

### Unconfirmed

1. **The e2e run (T3, T4).** The plan claims the last phase ended with `pnpm test:e2e` green (`plan.md:68`). I read both e2e specs in full and their expectations match the code (the seam attributes projected in `main.ts:24–27`, the Start Wave tap at design coordinates (788,24), wave completion with escaped count 5), but the e2e is manual-only (T3) and needs a dev server and a browser, which this environment may not start. To confirm: the browser bridge from `docs/STATUS.md`'s Harness section, e.g. `PLAYWRIGHT_BROWSERS_PATH=/tmp/opencode/mspw pnpm test:e2e`.
2. **The production build (T4).** The plan claims `pnpm build` green (`plan.md:3,68`). I did not run it — it is not part of `check:fast` and is not among the commands this review may run. To confirm: `pnpm build`.

### Questions for the owner

1. The environment-harness files — `opencode.sh` rewritten as an env-setup script, the root `opencode.jsonc` and `docker-compose.yml` deleted, `opencode` added to `.gitignore`, the README e2e note updated to the browser bridge — are bundled in `e184d88` but are not in the plan's "Files that change". Was that environment migration intended as part of this change?
2. G15's pause gate (`GameScene.ts:67`) has no automated proof: the e2e specs contain no pause step, scenes are excluded from unit coverage (T2), and the only proof is the ui-check's "paused state with a wave already started". Is that enough, or should a later change add an automated one, such as a pause step in the e2e?

### Doc gaps

None.

### Nits

1. **HUD double-applies the Start Wave state.** `startWaveDown()` calls `manager.startWave()` (`HUD.ts:139`), which emits `WAVE_STATE_CHANGED` (`GameStateManager.ts:119`) and re-enters `applyStartWaveState` through the listener registered at `HUD.ts:99`, then `HUD.ts:140` calls it a second time. Idempotent and harmless; line 140 can go. (G33, G34)
2. **Three defensive guards are the only uncovered lines.** `WaveSpawner.ts:34` (a mid-wave tick with `enemiesToSpawn ≤ 0`), `WaveSpawner.ts:52` (an enemy not found in the list) and `path.ts:57` (a path with fewer than two waypoints) are never exercised; a one-line test each would close the gap.

### Checked

- Bugs: read all 40 changed files in full; hand-verified the path math (length, clamping, corner facing, band polygon), spawner timing, cap and completion hand-off, the Enemy's idempotent `destroy()` against the scene's shutdown (`Enemy.ts:80–86`), the iteration-safe `slice()` in the update loop (`GameScene.ts:70`), the pause gate (`GameScene.ts:67`), and listener unsubscribe on shutdown (`HUD.ts:163–168`, A5). Found nothing beyond the nits above.
- Security: no network access, no untrusted input, no secrets (gitleaks clean); the e2e seam only writes projected attributes onto `#app` (`main.ts:24–27`). Found nothing.
- Matches the spec and plan: all 8 test files in the testing.md table exist; every id the change touches (G6–G35, V2–V9, A4–A6, Q1–Q5, T1–T5) is backed by a unit test or by the spec's own allocation of interactive and visual ids to the e2e plus ui-check (T1); the spec's Chosen design waypoints match `data/path.ts` exactly; the plan's "Files that change" covers every product file (the harness files are the exception — see Questions). Found nothing else.
- Described by the spec: the updates to `spec.md`, `game.md`, `architecture.md`, `testing.md`, `visual-design.md` and `ART_BIBLE.md` (the `ground-shadow` token) are consistent with the code; the `.gitkeep` files the architecture file tree claims are present; `docs/mockups/battlefield/` holds only the chosen design. Found nothing.
- STANDARDS.md: comments are short and explain the why, no dead code, no unused imports, short single-purpose functions; prettier, eslint and tsc pass. Found nothing.

## Deploy verification

Stage 5, after the review fixes (none — no Important findings):

- `pnpm build`: green (21 modules, built in 510 ms; the chunk-size warning is the pre-existing Phaser bundle).
- `pnpm test:e2e` (browser bridged per `docs/STATUS.md`, Harness): 2 passed in 38.2 s — smoke (1.0 s), battlefield (37.3 s, the wave ran end to end, 5 escaped).
- Owner's answers to the questions: the environment-harness migration in `e184d88` is the owner's own work — keep it, and no file references the old root `opencode.jsonc` / `docker-compose.yml` locations, so nothing was re-pointed; the G15 pause-gate proof (the ui-check's paused state) is enough — no automated pause step.
