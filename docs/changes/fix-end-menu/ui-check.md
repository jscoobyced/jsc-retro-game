# UI check: fix-end-menu

## UI check of http://localhost:5173 (agent)

The ui-check agent (session `ses_d2f87f995ffearzdc5h4nCQXbw`) ran against the live dev server and reported (verbatim):

> Checked: none. The ui-check cannot run here — no browser-automation tool is available in this session, so no page was opened, no screenshot taken, and nothing was verified. Per the Harness note in `docs/STATUS.md` (the environment has no browser-automation tool for the `ui-check` agent — "until then the UI check is manual"), the check must be done manually.
>
> Manual substitute for this change (branch `fix-end-menu`), per the change's own instructions:
>
> 1. Load http://localhost:5173 at 1440×900; verify the main menu renders (first-load state).
> 2. Tap Play (design 480,330 in the 960×540 space, scaled to the canvas bounding box), tap Start Wave (788,24), place **no** towers: wave 1's five enemies escape (~36 s).
> 3. Tap Start Wave again, wait ~23 s more for GAME_OVER; the game over overlay appears. Compare it against `docs/mockups/end-screens/chosen-design.html` and spec G65/G66 in `docs/specs/game.md` (palette tokens and pixel font in `docs/specs/visual-design.md`): title, stats, the Play/Menu buttons' look, position and any text overflow.
> 4. Tap the Menu button (480,341) and watch: the main menu must appear **and stay** — the same tap's release must not fire the menu's Play button (no game start). Wait a few seconds and re-screenshot to prove it stayed.
> 5. Screenshot each of the three states as `fix-end-menu-<state>-<width>.png` in `.screenshots/` and write this report to `docs/changes/fix-end-menu/ui-check.md`.
>
> Note for the manual run: the Harness's headless-shell touch flake (a dropped `touchEnd` under load leaves the input stack stuck) is exactly the class of bug this fix targets — if the Menu tap looks dead, clear the stack with a bare CDP `touchEnd` before concluding the app is broken.
>
> Screenshots: none.
>
> ### Broken
>
> None. (Unverified — check not run.)
>
> ### Off-brand
>
> None. (Unverified — check not run.)
>
> ### Nits
>
> None. (Unverified — check not run.)
>
> ### Looked right
>
> None — no page was opened or examined.

## Manual substitute (parent session, Playwright + headless Chromium)

The agent's checklist was executed as a Playwright script (`/tmp/opencode/ui-walk.mjs`) against the live `pnpm dev` server, in three runs:

- **Run A — mobile 812×375, `hasTouch` context, CDP touches:** first-load menu; touch tap on Play starts the game; no towers placed; Start Wave, wave 1's five basics escape (lives 100→50), Start Wave again, wave 2's runners escape to GAME_OVER; the game over overlay captured; **the regression itself — a hold-press on Menu, held across the scene switch, then released over the Play hit area — with the state re-read after the release**; a fresh touch tap on Play afterwards.
- **Run B — desktop 1280×720, touch + mouse + break probes:** double-tap Play; press-drag-release on Play; off-canvas and fractional-coordinate taps; foreign keys; refresh mid-wave; the back button; mouse click on Play (Q1's mouse path).
- **Run C — desktop 1280×720, mouse-only with the mocked clock** (`page.clock.install()`, game advanced by `fastForward`): mouse click on Play; towers placed and waves 1–3 driven (the clock probe — `data-active-enemies` rising — confirmed the mocked clock advances the game); a mouse click on the end screen's Menu; console/page error collection throughout.

Screenshots (in git-ignored `.screenshots/`): `fix-end-menu-menu-812.png`, `fix-end-menu-game-812.png`, `fix-end-menu-end-gameover-812.png`, `fix-end-menu-menu-after-release-812.png`, `fix-end-menu-fresh-game-812.png`, `fix-end-menu-menu-1280.png`.

### Looked right (screens and states)

- **Main menu (812×375 and 1280×720):** "JSC Tower Defense" title in the bundled pixel font, gold Play button with ink label, centered, no overflow — unchanged by this fix, as required (no visual or layout change).
- **Game over overlay (`fix-end-menu-end-gameover-812.png`):** dimmed frozen battlefield behind; centered 280×222 `ui-bg` panel with 2px ink border; red "Game Over" title; the three summary rows (Wave 2/8, Defeated 0, Escaped 12) with hairline dividers; gold Menu button centered at the panel's bottom. The HUD behind reads Lives 0, Currency 100, Wave 2/8 — consistent with the seams the script read at game over, and the Escaped 12 against lives 0 matches the per-type escape damage in `data/enemy.ts` (wave 1's five basics at 10, wave 2's seven runners at 8: 106 ≥ 100, clamped at 0).
- **After the hold-release on Menu (`fix-end-menu-menu-after-release-812.png`):** the main menu, and it **stayed** — the release of the same tap that pressed Menu, landing on the Play hit area, did not fire Play.
- **Fresh game (`fix-end-menu-fresh-game-812.png`):** the battlefield at wave 1 ready, lives 100, currency 100, no residue of the finished run.

### Part by part, against the chosen mockup (`docs/mockups/end-screens/chosen-design.html`)

| Mockup element | Mockup                                                            | Screenshot                                                             | Result |
| -------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------- | ------ |
| Dim            | `PAGE_BG` at 0.78 over the frozen battlefield                     | battlefield and HUD visible but dark, panel fully readable             | match  |
| Panel          | 280×222, `ui-bg` fill, 2px `ink` border, centered                 | same geometry, centered over the 812-wide canvas                       | match  |
| Title          | 16px pixel font, "Game Over" in `ENEMY` (red)                     | red, centered, no clipping                                             | match  |
| Summary rows   | label left / value right, 8px padding, 2px dividers               | Wave 2/8, Defeated 0, Escaped 12 — values match the seams at game over | match  |
| Menu button    | 120×40, `ACCENT` (gold) fill, ink label, centered at panel bottom | gold, ink label, centered, no overflow                                 | match  |

The Victory variant (the title in `ACCENT`) was not reached in the browser — see Unreached.

### Outside-input probes (run B)

| Probe                                      | Expected                                                                                                  | Result                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Double-tap Play                            | exactly one game, no double start                                                                         | PASS                               |
| Press-drag-release on Play                 | no start until a deliberate press-release tap                                                             | PASS                               |
| Off-canvas and fractional-coordinate taps  | inert, no errors                                                                                          | PASS                               |
| Foreign keys (a, s, d, space)              | inert                                                                                                     | PASS                               |
| Refresh mid-wave                           | fresh main menu, no crash or residue                                                                      | PASS                               |
| Back button                                | headless phantom `about:blank` (known artifact, documented since `battlefield`); forward restores the app | PASS (artifact, not an app defect) |
| Mouse click on Play                        | starts the game (Q1's mouse path)                                                                         | PASS                               |
| Console / page errors in any run (A, B, C) | none                                                                                                      | PASS — zero in all three runs      |

### Spec ids this change touches → the test that proves each

| Id  | What it says                                                                                                                        | Test proving it                                                                                                                                                                                                                                                                                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G3  | Play (mouse and touch) starts `GameScene`                                                                                           | e2e `smoke` (touch tap) + `end-screen` (a fresh Play tap → `PLAYING`); runs A (CDP touch) and C (mouse) in the browser                                                                                                                                                                                                                                                                               |
| G5  | The end screens are overlays in `GameScene`; Menu returns to `MainMenuScene` with a fresh game                                      | e2e `end-screen` (after Menu: `data-scene` = `MainMenuScene`, state initial); run A in the browser                                                                                                                                                                                                                                                                                                   |
| G12 | Initial values (100 lives, 100 currency, wave 1, `MENU`)                                                                            | unit `tests/unit/game-state.test.ts` (initial state) + e2e `end-screen` (asserts wave 1 / 100 / 100 after Menu)                                                                                                                                                                                                                                                                                      |
| G14 | Status transitions (`MENU` → `PLAYING` from a fresh tap)                                                                            | unit `game-state.test.ts` (status machine) + e2e `end-screen` (fresh Play → `PLAYING`)                                                                                                                                                                                                                                                                                                               |
| G63 | Lives: escape damage, never negative, zero → `GAME_OVER`                                                                            | unit `game-state.test.ts:454,468` + e2e `end-screen` (lives seam 100 → 0, `GAME_OVER`)                                                                                                                                                                                                                                                                                                               |
| G64 | Last wave complete → `VICTORY`, terminal like `GAME_OVER`                                                                           | unit `game-state.test.ts:497`; the `GAME_OVER` terminal path also proven in the browser (e2e `end-screen`, run A) — the VICTORY screen itself: see Unreached                                                                                                                                                                                                                                         |
| G65 | The end-screen overlay's look (panel, title, rows, Menu button)                                                                     | no automated test (visuals) — the screenshots in this report                                                                                                                                                                                                                                                                                                                                         |
| G66 | Menu resets via `reset()` to the initial state, announces the restored state, and the menu **stays** — the release cannot fire Play | unit `game-state.test.ts:552` (`describe('reset (G66)')` — the restored payloads and the announced events) + e2e `tests/e2e/end-screen.spec.ts` (holds Menu across the switch, releases, asserts the scene stays `MainMenuScene` at wave 1 / 100 lives / 100 currency, then a fresh Play tap → `PLAYING`; zero console/page errors asserted at spec lines 160–161) + the hold-release probe in run A |
| Q1  | Every interactive element answers touch and mouse                                                                                   | e2e `smoke` (touch) + `end-screen` (fresh tap) + run A (touch path) + run C (mouse-only path, including the Menu click)                                                                                                                                                                                                                                                                              |
| Q2  | No console errors on any screen, including the end-screen → menu transition                                                         | e2e `end-screen` (asserts zero page/console errors across the transition) + the three-run walkthrough: zero console/page errors in every run                                                                                                                                                                                                                                                         |
| T3  | The `data-*` seams on `#app`                                                                                                        | the e2e specs read them (`end-screen`: `data-scene`, `data-game-status`, `data-wave`, `data-lives`, `data-currency`); the unit seam coverage listed in `docs/specs/testing.md`                                                                                                                                                                                                                       |

Ids with no test: **G65 only** (visuals — screenshot evidence, as for every other visual spec). Every spec-listed test exists: all 13 unit files and all 7 e2e specs named in `docs/specs/testing.md` ran green in `pnpm check`; none is listed without an implementation.

### Success criteria, walked

1. **`pnpm check` passes** — GREEN, full mode: secrets scan (77 commits, no leaks), prettier, eslint, `tsc --noEmit`, unit tests 155/155 (13 files, 841 ms, 97.89% statements against the 80% floor), e2e 7/7 in 1.0 m including `end-screen.spec.ts` — "ALL CHECKS PASSED".
2. **After a terminal end screen, a Menu tap lands on the main menu and stays (wave 1, 100 lives, 100 currency)** — run A: the Menu button was pressed and held across the scene switch, the release landing on the Play hit area, and the state re-read afterwards: scene `MainMenuScene`, status `MENU`, wave 1, 100 lives, 100 currency — `fix-end-menu-menu-after-release-812.png`. Also proven by the e2e `end-screen` spec. The VICTORY variant was not exercised in the browser (same handler — see Unreached).
3. **A deliberate, fresh tap on Play starts a new game** — run A: fresh touch tap → `GameScene`, status `PLAYING`, wave 1 (`fix-end-menu-fresh-game-812.png`); runs B and C: fresh mouse clicks → the same.
4. **The regression is covered by a new e2e spec** — `tests/e2e/end-screen.spec.ts` exists, runs inside `pnpm check` via `pnpm test:e2e`, and passes on the fixed code (7/7 e2e green). The "fails on the unfixed code" half was not re-proven at Test (it would require reverting the fix).
5. **Used end to end in a real browser, no console errors** — the three runs above: every action tried (touch and mouse on both buttons, the hold-release regression, break probes, refresh, back), each screen looked at (screenshots), zero console or page errors in every run.

### Unreached

- **The VICTORY end screen in the browser:** run C's scripted tower economy lost at wave 3 (a level-1 tower's 50 damage is fully blocked by the brute's armor 50 — the balance documented at `upgrades` — and the upgrade purchases could not outpace the waves). The VICTORY overlay and its Menu button are the same `showEndScreen` code path as the verified GAME_OVER screen (`GameScene.ts`), the VICTORY transition itself is unit-tested (`game-state.test.ts:497`), and the release gate this change fixes lives in `MainMenuScene`, below both overlays.
