## Review of `purchase` against `main`

Reviewed: the `purchase` branch as it stands in the working tree (checked out; nothing uncommitted, no untracked files) against `main` (merge-base `c36fdcf`), 5 commits (`72d0c33` intent, `fbd19e8` design, `13283cc` plan, `9461931` implementation, `22804ac` test done), 17 files (820 insertions, 99 deletions). Plan: `docs/changes/purchase/plan.md`, read in full.

The change implements tower purchase (G44–G48): a funds guard in `selectTowerType` (G45), atomic deduction in `placeTower` with `CURRENCY_CHANGED` emitted before `TOWER_PLACED` (G44, G46), the unaffordable card state — contents dimmed to 50% plus a padlock glyph drawn 1:1 with the chosen mockup (G48) — and the `data-currency` seam (T3). Code, spec, plan, tests and docs are consistent with each other; `pnpm check:fast` and `pnpm test` are green (64/64, 97.9% statements / 90.21% branches). **Verdict: ready to merge after the owner settles one Important finding — the G46 "re-validates funds at the moment of purchase" requirement has no test that would fail if it were false.** E2e and production-build results stay Unconfirmed from this shell. Style and naming nits are omitted per the review request.

Not read: None. All 17 changed files were read in full, including the mockup PNG (rendered as an image) and every diff line in `docs/spec.md`.

Ran:

- `pnpm check:fast` → `ALL CHECKS PASSED`: prettier, eslint, `tsc --noEmit`, gitleaks, vitest — 7 test files, 64 tests passed; coverage 97.9% statements / 90.21% branches / 100% functions against the 80% floor; uncovered lines in `GameStateManager.ts`: **184, 215**.
- `pnpm test` → `Test Files 7 passed (7), Tests 64 passed (64)` in 643 ms.
- Read-only git: branch/log/`diff --stat`, per-file diffs for all 17 files, and greps across `src/` and `tests/` for `currency`, `placeTower`, `selectTowerType`, `CURRENCY_CHANGED`, `data-currency`.

### Important

1. **G46's "re-validates funds at the moment of purchase" has no test that would fail if it were false.** The re-validation added to `placeTower` (`src/game/managers/GameStateManager.ts:184`) is unreachable through the public API: currency is mutated only at `GameStateManager.ts:192` (inside `placeTower`, which sets `placementActive = false` at line 195 before any event), and placement mode enters only through `selectTowerType`, which gates on `currency ≥ cost` (line 165). So while `placementActive` is true, `currency < cost` can never hold, and the G47 test (`tests/unit/game-state.test.ts:332–352`) that claims to prove "a purchase that would take currency below zero is refused" actually exits at the `!placementActive` guard (line 182): its `selectTowerType('basic')` at line 342 is the G45 rejection, and `placeTower` at line 344 never reaches line 184. The v8 coverage run confirms it: line 184 is uncovered. Deleting line 184 would leave every test green. The observable refusal (no third tower, currency stays 0) is tested (game-state.test.ts:332, :375); what is untested is exactly the re-validation requirement itself, in G46, in T1 of testing.md ("the funds guard on selection **and at purchase**") and in architecture.md ("re-validates funds at the moment of purchase"). G44–G48 were added by this change, and REVIEW.md makes "adds or changes a requirement that no test would catch being false" Important. The plan records the branch (`plan.md:20`) and deliberately rejected a currency setter (state is `Readonly`), but documenting the gap doesn't satisfy the criterion. Fix: reword G46/T1/architecture.md to the guarantees the tests actually prove (rejection at selection; currency never below zero), or keep the guard as the G46 contract and record it as an accepted, documented gap — the owner's call (see Questions). (G46, G47, T1) Pass: Matches the spec and plan.

### Unconfirmed

1. **Extended placement e2e (currency seam 100 → 50 → 0, second purchase, rejected tap at 0).** The reviewer's shell can't run a browser; `pnpm test:e2e` is manual-only. The Test-stage claim is green (3 passed, zero page/console errors — `docs/STATUS.md`, `docs/changes/purchase/ui-check.md`), and I verified the spec's assertions against the seams the code projects (`tests/e2e/placement.spec.ts:57–115`), but I didn't execute it. Run: `pnpm test:e2e` via the browser bridge in `docs/STATUS.md`. (T3, G38–G48)
2. **Production build.** `pnpm build` isn't in the reviewer's allowlist; it's a Deploy-stage gate per AGENTS.md. Run it at Deploy.
3. **In-game padlock rendering vs the mockup (G48).** Verified 1:1 in code against `docs/mockups/purchase/chosen-design.html` (32×30 box, body 24×16, keyhole 6×6, shackle 12×6, mapping `(cx+px−16, cy+py−15)`) and against the rendered `chosen-design-purchase.png`; the in-game rendering (font metrics, Phaser strokes) is screenshot evidence in `ui-check.md` only, and I can't re-run the browser here.

### Questions for the owner

1. For the G46 finding: reword G46, T1 and the architecture.md line to the tested guarantees (rejection at selection; below-zero impossible), or keep "re-validates funds at the moment of purchase" as a defensive contract and accept the one documented uncovered branch? If the wording stays, should the Deploy `review.md` record it as an accepted gap?

### Doc gaps

None. Every affected spec file was updated in this change (game.md: G36/G38, the new Tower purchase section, the battlefield depth line; architecture.md: seam list + purchase flow; testing.md: T1/T3 + the e2e table row; visual-design.md: the unaffordable-card row; spec.md: summary, terms, "Not yet", the padlock mockup record), and the STATUS.md test counts (64 tests, 97.9% / 90.21%) match my run.

### Nits

1. **Padlock overlaps the cost line.** On the unaffordable card the padlock body covers part of the "Cost 50" text (visible in `chosen-design-purchase.png`; already noted as nit 1 in `docs/changes/purchase/ui-check.md`). By design — the chosen mockup has the same geometry — but the cost line is the one line a padlock ideally shouldn't hide. (`TowerSelectionPanel.ts:137`)
2. **`costOf` costs an unknown type 0.** `GameStateManager.ts:215` (`?? 0`, the other uncovered line): `selectTowerType('anything')` would pass the funds check and `placeTower` would place it for free (the scene draws no `Tower`, its config lookup failing silently). Unreachable today — the panel passes only `basic` and no UI passes any other type — but the first change that feeds a type from user input should validate membership in `TOWER_TYPES` rather than cost it 0.

### Checked

- **Bugs:** traced every call site (`TowerSelectionPanel` card/Cancel, `GameScene` Escape and pointer-down) through `selectTowerType`/`placeTower`/`selectTower`; the single deduction site (`GameStateManager.ts:192`) and single `placeTower` caller (`GameScene.ts:165`); event order `CURRENCY_CHANGED` → `TOWER_PLACED` → `TOWER_TYPE_SELECTED(null)`; the affordability re-derivation on both `CURRENCY_CHANGED` and `TOWER_SELECTED` (padlock never over the information display); the boundary `currency == cost` allowed (G45 "at or above" — the 50 → 0 purchase is tested); the `main.ts` seams (projected on load and on event); the padlock geometry 1:1 against the mockup; the e2e tap coordinates (snap to (512,464) and (672,464), clear of the bands, the first tower and `BLOCKED_AREAS`). Nothing found.
- **Security:** no secrets, no network, no external input beyond in-page pointer/keyboard; the gitleaks scan passed inside `pnpm check:fast`. Nothing.
- **Matches the spec and plan:** all 17 files reconcile with the plan's Files that change plus the design-stage artifacts; G44–G48 implemented as specified with nothing extra; the plan's "Tests that state something this change alters" list is complete (a grep of all of `tests/` finds no test still stating the old behavior); the "Decided against, and why" alternatives match the final code (no panel-side check, no `buyTower`, no new event, no `GameScene.ts` change). One finding (the G46 re-validation, above).
- **Described by the spec:** every part of the change has a spec line — G44–G48 (new section), the G36/G38/G13 updates, the `data-currency` seam (architecture.md, testing.md T3), the padlock row (visual-design.md), the depth fix (game.md battlefield paragraph), and the spec.md summary/terms/mockup record. No area file left out of date, no missing index entry. Nothing found.
- **Follows STANDARDS.md:** short single-purpose methods, why-only comments (mockup mapping, depth, event-order contract), no commented-out code, no new dependencies, guards return a documented no-op or null rather than swallowing errors, the cost always read from the data configuration. Nothing found.

## Resolution (Deploy)

- **Important finding 1 (G46 re-validation untestable):** settled by owner decision — reword the spec to the guarantees the tests actually prove. `docs/specs/game.md` G46, `docs/specs/testing.md` (T1 and the table row), and `docs/specs/architecture.md` (purchase flow) drop the "re-validates funds at the moment of purchase" / "and at purchase" claims; the tested guarantees (rejection at selection, deduction exactly once and atomic, currency never below zero, no deduction on cancel/rejection) are unchanged. The guard in `placeTower` (`GameStateManager.ts:184`) stays in the code as a defensive branch; the spec no longer claims it as a tested requirement. No code or test changed.
- **Unconfirmed 1 (extended placement e2e):** verified at Deploy — `pnpm test:e2e` via the documented browser bridge (`docs/STATUS.md`, Harness): 3 passed (smoke, battlefield, placement — the extended placement spec: currency seam 100 → 50 → 0 across two purchases, invalid tap, Cancel, second purchase, unaffordable rejected tap), 39.0 s, zero page/console errors.
- **Unconfirmed 2 (production build):** verified at Deploy — `pnpm build` green (428 ms; the >500 kB chunk warning is pre-existing, same as the earlier Deploys).
