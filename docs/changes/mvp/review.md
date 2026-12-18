# Review: mvp

Reviewer agent, fresh session, against base branch `main` (merge base 2720235). Deploy stage, after Test.

## Report

Reviewed: the `mvp` branch against `main` at merge-base `2720235`, 7 commits, 49 files, plus one untracked file `docs/changes/battlefield/intent.md` (the owner's next-phase work, excluded per instructions). Plan: `docs/changes/mvp/plan.md`, with `intent.md` and `ui-check.md` in the same folder.

Not read: None. Every file in the diff was read in full or as a complete diff, including the two deleted scaffold files (`src/config.ts`, `tests/config.test.ts`) and both `.gitkeep` files.

Ran: `pnpm check:fast` at branch tip — ALL CHECKS PASSED (gitleaks clean, prettier, eslint, tsc, 14/14 tests, 100% coverage on the 5 covered files); `pnpm test` — 14 passed, 5 files fully covered; `node -e` contrast math — ink on ui-bg 1.06:1, ui-text on ui-bg 10.71:1, ink on accent 7.71:1 (both V3 pairs pass 4.5:1); read the installed Phaser 4.3.0 source to confirm `render.pixelArt` exists and implies `roundPixels` (`src/core/Config.js:404-416`) and that `ScenePlugin.start` queues `stop(this.key)` + `start(key)` (`src/scene/ScenePlugin.js:213-221`), so `scene.start('X')` does stop the calling scene.

### Important

1. **Q1's touch path is proven by nothing.** Q1 (reworded by this change) requires every interactive element to respond to both touch and mouse. The smoke test clicks Play with `page.mouse` only (`tests/e2e/smoke.spec.ts:38-41`), the Playwright context has no `hasTouch`, no other test touches touch, and the ui-check record has no touch step. A broken touch path (a pointer handler that only fires for mouse, a `touch-action` CSS issue) would ship uncaught. Fix is small: add `hasTouch: true` to `playwright.config.ts` and tap Play via `page.touchscreen.tap`. (Q1, G3) Pass: matches spec and plan.
2. **The phaser-typescript skill tells agents to avoid Phaser 4 examples.** `.opencode/skills/phaser-typescript/SKILL.md:52` now reads "Avoid copying outdated Phaser 2 or Phaser 4 examples that do not match the installed version." The installed version is Phaser 4, and the rest of the skill and the intent's own Decisions say the project uses Phaser 4. A one-word sed slip that inverts correct guidance in a doc every game build loads, including the next change. Fix: "Phaser 3". Pass: matches spec and plan (docs claim).
3. **Stale "no browser" claims in the README and the testing spec.** `README.md:31-33` says "This container has no browser, so the e2e cannot run here… treat its absence here as a known limitation", and `docs/specs/testing.md:23` says the e2e "needs a browser, which this environment does not have yet". Both are contradicted by `docs/STATUS.md:34` in the same branch ("A headless Chromium is available in this container… `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`") and by the Test-stage evidence (the smoke test and the ui-check were run in this environment). A false claim in the owner-facing README and in a spec area file; it would steer the owner away from an available verification step. Fix: bring both lines in line with STATUS.md. (T3) Pass: matches spec and plan.
4. **The design-system skill claims HUD colors and a coin icon that don't exist.** `.opencode/skills/design-system/SKILL.md:11` says the three HUD values "use `enemy`, `accent`, `ui-text` in that order", and line 23 says "Currency is always an integer shown next to a coin icon." The code renders all three values in `ui-text` (`src/game/ui/HUD.ts:70`), which is what spec V2 assigns to "labels and values"; no icon exists. The skill's own header defers to the spec where they depart on purpose, and no departure is recorded. Fix: correct the skill — unless color-coded HUD values are intended, in which case V2/G16 and the code change instead (see Questions). Pass: matches spec and plan (docs claim).

### Unconfirmed

1. **E2E smoke test result.** I cannot start a browser in this session (my runs are limited to `pnpm check:fast`, `pnpm test`, and read-only `node -e` one-liners), so I rely on the Test-stage record: context, `docs/STATUS.md:34`, and `docs/changes/mvp/ui-check.md`. To confirm: `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright pnpm test:e2e`. (T3)
2. **Rotate prompt auto-hide and Q1 mouse behavior in a real browser** are verified only by the Test-stage ui-check record, not by me. (G21, Q1)

### Questions for the owner

1. **What fill should the pause button's pressed state use?** The current pressed fill is `ink` on the `ui-bg` bar: 1.06:1, effectively invisible — the ui-check itself logged "a player would not notice the press" (G19 asks for a "distinct" pressed state). V2's component table defines "pressed: darker fill" only for the primary button. Options: use `accent`, or add a new darker UI token (a spec change).
2. **Is the design-system skill's HUD color-coding and coin icon intended future design, or an error?** If intended, it is a spec change (V2, G16) plus a code change; if not, the skill needs correcting (see Important 4).

### Doc gaps

1. `docs/ai-sdlc/prompts/2-design.md` (first-change section): the template now hardcodes `docs/changes/mvp/intent.md` where the kit uses `<branch>`, and `{{PROJECT}}` became "this project". The vendored template is now branch-specific, and the edit appears in no plan or intent. Restore the placeholders.

### Nits

1. **Pause pressed state barely visible (G19).** `src/game/ui/HUD.ts:91-93` — pressed fill `ink` on `ui-bg` is 1.06:1; distinct in code, not on screen. Decision needed (Questions 1).
2. **Scene-order test asserts class names, not scene keys.** `tests/unit/game-config.test.ts:28-37` maps `scene.name`; the runtime keys are set in the constructors. If a key ever diverges from the class name, the test still passes while `data-scene` and `scene.start()` use the key. (STANDARDS: brittle tests)
3. **Font load failure is silent.** `src/game/scenes/PreloadScene.ts:16-21` catches the `document.fonts.load` failure and boots with the fallback face; the Q2 comment justifies it, but a broken font bundle would ship silently. A `console.warn` would make it visible (STANDARDS: report where someone will see it).
4. **Play coordinates are hand-synced.** `tests/e2e/smoke.spec.ts:9` duplicates `MainMenuScene.BUTTON_Y` with a "Must match" comment; drift fails the test (safe direction) but can diverge unnoticed in review.

### Checked

- **Bugs:** traced the scene flow (menu stops on `scene.start('GameScene')` per installed Phaser source; the `data-scene` seam reads the last active scene and is consistent across transitions), all `GameStateManager` transitions and rejections (G14, including the double-`start` path), HUD subscribe/unsubscribe on shutdown (no listener leaks; `refresh` is a stable property reference so `off()` works), the path polygon (48px bands, two 90° turns, left→right; tower at x 456–504 y 236–284 is off the path, enemy at x 144–176 y 308–340 is on it; nothing overlaps the 48px HUD bar), the rotate prompt (initial sync plus `change` listener, DOM overlay per G21), and the registry being set before the first scene frame. No functional bug found.
- **Security:** client-only game; no network code, no URLs in `src/`, the font is bundled from `@fontsource` (no CDN); gitleaks clean (ran). Nothing to flag.
- **Matches spec and plan:** every requirement id mapped to a test or recorded check — G11–G14 with unhappy paths (game-state.test.ts), G12, A4/A8/V2 (constants/color tests), A8/V4/scene order (game-config.test.ts), A5 (off() test), G10 (state test plus no updates or timers in the scenes), T2 (coverage exclusions and floor, verified 100%), T3 (smoke spec exists), T4 (check:fast reran green), T5 (no timers or randomness); G6–G10, G16–G18, G20, G21 and V1–V8 by the ui-check record. Gaps: Q1's touch half (Important 1) and G19's "distinct" (Nits 1). Plan's "Files that change" matches the actual diff except the kit/skill edits, which the intent's Decisions cover.
- **Described by the spec:** every code part has a spec home (scenes G1–G5, battlefield G6–G10, state G11–G15, HUD G16–G20, rotate prompt G21, test seam and rotate prompt ownership in architecture.md, tests in testing.md); all four area files exist and are indexed in `docs/spec.md`; `docs/ART_BIBLE.md` (V9) exists and does not contradict the spec. No undescribed code found.
- **STANDARDS.md:** strict TS, no `any` (two documented casts: the registry `get` and the emitter's `as never`), small single-purpose functions, no commented-out code, one rule per place. The only friction is the swallowed font error (Nits 3).

## Resolution (Deploy stage)

### Important — all fixed, `pnpm check` green, e2e re-run green

1. **Q1 touch path (Q1, G3)** — fixed. `hasTouch: true` in `playwright.config.ts`; the smoke test now taps Play via `page.touchscreen.tap`. Re-ran `PLAYWRIGHT_BROWSERS_PATH=/ms-playwright pnpm test:e2e` — passes. Also verified in the browser: touch tap on Play → `PLAYING`; touch taps on the pause button toggle `PLAYING` → `PAUSED` → `PLAYING`; zero page errors. Q1's mouse half is covered by the Test-stage ui-check record and re-verified in this stage (mouse click on pause toggles the state).
2. **phaser-typescript skill "Phaser 4" slip** — fixed. Line 52 now reads "Phaser 2 or Phaser 3 examples".
3. **Stale "no browser" claims (T3)** — fixed. `README.md` and `docs/specs/testing.md` now record the container's headless Chromium and how to run the e2e, in line with `docs/STATUS.md`.
4. **design-system skill HUD colors + coin icon** — owner decided: an error. The skill now says all three HUD values are `ui-text` on the `ui-bg` bar (V2) and drops the coin icon; it also documents the pause button (see below).

### Owner decisions (Questions)

- **G19 pause pressed state** — owner chose **accent fill**. `HUD.setPressed` now uses the `accent` fill with the `ink` glyph: `ui-text` on `accent` measures 1.48:1 (below the 4.5:1 text rule), so the glyph switches to `ink` on accent, the same convention as the primary button (ink on accent is 7.71:1). Spec updated: G19 and the V2 component table (new "Pause button (HUD)" row); the design-system skill's Surfaces section matches. Verified in the browser: `.screenshots/pause-pressed-accent-desktop-1440.png` (accent fill + ink glyph, clearly distinct from the bar).
- **Skill HUD color-coding / coin icon** — owner decided: an error, fixed (see Important 4).

### Unconfirmed — now confirmed

1. **E2E smoke test** — run in this stage: passes (the touch-tap version).
2. **Rotate prompt + Q1 mouse in a real browser** — the rotate prompt was verified in the Test-stage ui-check (shows in portrait, auto-hides in landscape, no CSS rotation); Q1's mouse path was re-verified in this stage as above.

### Doc gaps — fixed

- `docs/ai-sdlc/prompts/2-design.md`: restored the `docs/changes/<branch>/intent.md` and `{{PROJECT}}` placeholders.

### Nits — not fixed, recorded for later

1. **Pause pressed visibility** — resolved by the owner's accent-fill decision above.
2. **Scene-order test asserts class names, not keys** — left as is; the keys are set in the same constructors the test reads the classes from, and any drift fails the smoke test via the `data-scene` seam (safe direction).
3. **Font load failure is silent** — left as is; the Q2 comment justifies booting on the fallback. A `console.warn` is a candidate for a later change.
4. **Play coordinates hand-synced in the smoke test** — left as is; drift fails the test (safe direction).

### Skipped

- Independent second-model review (deploy step 4): only one model is configured in this environment; the tests and the ui-check were both run, which is the other condition for skipping it. Recorded here and in `docs/STATUS.md`.
