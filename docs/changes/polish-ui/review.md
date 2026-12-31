# Review of polish-ui

Reviewed: branch `polish-ui` against `main` (merge-base `0edc013`), 8 commits, 57 files, working tree clean (nothing uncommitted). Plan: `docs/changes/polish-ui/plan.md`.

Not read: None.

Ran:

- `pnpm test` — 13 files, 155 tests, all passed; coverage 97.87% (floor 80%).
- `pnpm check:fast` — all checks passed (secrets scan, prettier, eslint, tsc, unit tests).
- `node -e` one-liner — minimum clearance of the 15 terrain sprite rects (9 tufts + 6 pebbles, 16×16) against the five path band rects: 2 px (pebble at 150,98 vs the top band); no overlap.
- Read-only: `/ms-playwright` listing and `playwright-core@1.66.0/browsers.json` — chromium-1259 present, matching the installed `@playwright/test` 1.66.0.

## Important

1. **The ui-check's "14 of 14" terrain claim is false; one tuft was never pixel-checked.** The mockup (`docs/mockups/polish-battlefield/chosen-design.html:235-268`) has 9 tuft groups and 6 pebbles — 15 terrain features; the plan says "9 tufts, 6 pebbles" (`docs/changes/polish-ui/plan.md:13`) and the code places 15 sprites (`src/game/scenes/GameScene.ts:69-87`). But `docs/changes/polish-ui/ui-check.md:29` and `:39` claim "14 of 14 tufts and pebbles pixel-identical", and the check behind it, `.screenshots/terrain-check.mjs:11-26`, samples only 8 tufts + 6 pebbles — it omits the tuft at (706,300) (mockup center blade, line 253). The doc reports the sample count as the total, and that tuft was never pixel-verified. Fix: correct the count in ui-check.md and re-run the check with the missing point. (G6, V11) Pass: Matches spec/plan.

## Unconfirmed

1. **E2E suite and production build.** The six e2e specs (smoke, battlefield, placement, combat, waves, upgrades) and `pnpm build` are outside the reviewer's allowlist, so the plan's Proof rows 5–6 and T3/T4 claims are unverified here. Run `pnpm test:e2e` (browser bridged per `docs/STATUS.md`) and `pnpm build` at Deploy. (G2, G3, G31, regression)
2. **All visual evidence rests on one manual Playwright run.** The waves 1–4 playthrough, the 60-sample recoil set, the pixel comparisons and the economy figures in ui-check.md were produced by the parent session's manual run; I can drive no browser. The one quantitative claim I could re-derive (terrain count) had the discrepancy above. (V10, G68, G82–G84)

## Questions for the owner

1. `pnpm-workspace.yaml` carries non-standard top-level keys (`permissions.phaser.skills` with a 31-entry list, `skills.dirs: [.opencode/skills]`), and `.opencode/skills/.gitignore` ignores the 31 phaser skill directories. pnpm tolerates the keys (install and check:fast pass), but they are not pnpm configuration. Is this an intended harness arrangement?

## Doc gaps

1. **testing.md understates the catalog test.** T1 and the "What exists" table describe `tests/unit/assets.test.ts` as "unique keys, every animation's frame keys exist in the catalog, frame sizes matching V4 (A11, V4)", but the test also asserts the plan's fixed sizes (projectile 16×16, spark 4×4, terrain 16×16, explosion 32×32, `tests/unit/assets.test.ts:30-52,83-88`) and each file's real PNG IHDR dimensions (`:90-95`). (T1, A11)
2. **ui-check.md cites a mislabeled shot as terrain evidence.** `terrain-check.mjs:46` compares against `.screenshots/polish-ui/30-battlefield-idle-2towers.png`, but ui-check.md:31 declares that capture a mislabeled duplicate of 02 (empty field) replaced by 60. The empty-field content is valid for a terrain comparison, but the evidence filename misleads.

## Nits

1. **Recoil screenshot range off by one.** ui-check.md:31 lists `51-recoil-01..60.png`; the files on disk are `51-recoil-00` through `51-recoil-59` — the same 60 files, zero-based.
2. **Duplicate mockup files.** `docs/mockups/polish-battlefield/mockup-2.html` and `chosen-design.html` are content-identical (same 594 lines, title and coordinates; both PNGs 20643 bytes). If that is the "copy the chosen candidate to chosen-design" convention, it is fine; otherwise one copy is redundant.

## Checked

- **Bugs:** all 12 changed source files read in full — enemy flip and walk-stop (`Enemy.ts`), one-shot attack with restore (`Tower.ts`), per-level sprites, homing projectile and spark (`Projectile.ts`), terrain, defeat burst and escape chip (`GameScene.ts`), card icon and ghost (`TowerSelectionPanel.ts`), catalog (`assets.ts`), preload (`PreloadScene.ts`), path data. No code defect found.
- **Security:** no new network, secret or input surface; gitleaks clean in check:fast. Nothing found.
- **Matches spec/plan:** A11, G53, G6, G38, G39, G78–G84, V10, V11 verified against code, mockup and plan; all terrain positions match the mockup's coordinates exactly; V11 clearance computed at 2 px minimum; all plan "Things the build adds" items present in the spec. One false doc claim — see Important.
- **Described by spec:** the spec.md index lists all four area files present in `docs/specs/`; G82–G84 are in testing.md's "Not tested" list with an honest unit-test caveat; the A12 spark fallback is recorded in ART_BIBLE.md:78; the browser-build note (testing.md:37, STATUS.md:48) matches the installed Playwright 1.66.0 / chromium 1259. No gap beyond the two listed.
- **Follows STANDARDS.md:** prettier, eslint (complexity ≤ 15) and tsc clean in check:fast; the catalog is pure TypeScript with no Phaser import; the `node-fs.d.ts` stub is minimal. Nothing found.

## Deploy: fixes and verification

- Important 1: the missing tuft at (706,300) is added to `terrain-check.mjs` — all 15 features (9 tufts + 6 pebbles) are now sampled — and the check is re-pointed at the correctly labeled capture `60-idle-2towers.png` (this also resolves Doc gap 2). Re-run via the browser bridge: 15 of 15 pixel-identical, the single `ground-shadow` tone `#3f6649` at every feature point, ground `[79,122,88]` in both images. The "14 of 14" counts in `ui-check.md` are corrected. `pnpm check` re-run green (155 tests, 97.87%).
- Unconfirmed 1: verified — `pnpm build` green (455 ms); `pnpm test:e2e` 6/6 in 48.0 s via the browser bridge (Playwright 1.66.0, chromium-1259, builds in `/ms-playwright` match the Harness note).
- Unconfirmed 2: the one quantitative claim I could re-derive (terrain count) now re-derives clean — 15 of 15.
- Question 1: awaiting the owner's answer (the non-pnpm keys in `pnpm-workspace.yaml` and the ignored phaser skill dirs).
- Doc gap 1: `testing.md` corrected — T1 and the "What exists" table now state the catalog test's real scope (unique keys one per file, the registered animation set, frame keys, the declared V4 and plan-fixed frame sizes, and each file's real PNG IHDR dimensions).
- Doc gap 2: fixed by re-pointing `terrain-check.mjs` at `60-idle-2towers.png` (see Important 1).
- Nits 1: the recoil range in `ui-check.md` is corrected to `51-recoil-00..59.png` (zero-based, 60 files).
- Nits 2: the duplicate `mockup-2.html` / `chosen-design.html` pair left as is — consistent with the "copy the chosen candidate" convention; awaiting the owner's word.
