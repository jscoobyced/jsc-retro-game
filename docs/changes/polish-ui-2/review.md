# Review: polish-ui-2 (against main)

Reviewed: the branch `polish-ui-2` against base commit `ee07cd2` (`main`), 4 commits, 33 files, nothing uncommitted or untracked. Plan: `docs/changes/polish-ui-2/plan.md` (baseline `ee07cd2`); intent and ui-check read too.
Not read: None.
Ran: `pnpm check:fast` — ALL CHECKS PASSED (gitleaks: 70 commits, no leaks; prettier, eslint, tsc clean; vitest 13 files / 155 tests passed, coverage 97.87% statements / 92.26% branches / 100% functions / 99.71% lines against the 80% floor — includes the A11 dimension gate `tests/unit/assets.test.ts` reading every catalog PNG's IHDR against the declared sizes).

## Important

None.

## Unconfirmed

1. `pnpm test:e2e` (smoke, battlefield, placement, combat, waves, upgrades) — not on the reviewer allowlist; the Test-stage claim is 6/6 green via the browser bridge. Verify at Deploy.
2. `pnpm build` — not on the reviewer allowlist. Verify at Deploy.
3. Pixel-level claims in `docs/ART_BIBLE.md`'s round-2 record (lines 84–100) and the docs: zero off-palette pixels on the tower L2/L3, the AI black fringe made transparent, the three targeted snap fixes, alpha binarized to 0/255, 23 of 28 PixelLab generations spent, and the L2/L3 antenna geometry (2px ink mast, 6×4 accent tip). The reviewer toolset can't decode PNG pixels; the 15 files were read visually (silhouettes, outlines, highlights match the anchor set and the chosen mockup) and their dimensions are proven by the A11 gate test.
4. The ui-check evidence gaps it records for itself: the 25 ms defeat burst, the swarm-banner frame, and the victory screen — `docs/changes/polish-ui-2/ui-check.md`.

## Questions for the owner

None.

## Doc gaps

1. `docs/STATUS.md` line 16 ("How to run it") still tags `pnpm test:e2e` as "manual"; this same change updates the README, AGENTS.md, `docs/specs/testing.md` and the STATUS Harness section (line 49) to say the e2e runs inside full `pnpm check` (skipped by `check:fast` and CI). The one-line tag in the run list wasn't updated.

## Nits

1. The mockup-folder convention flipped between rounds: `docs/mockups/polish-battlefield/` (round 1) keeps the unchosen mockup-2 files and has no mockup-1, while `docs/mockups/polish-battlefield-2/` keeps the chosen mockup-1 and deleted the unchosen ones (STATUS: "the unchosen mockups deleted"). The spec's Chosen design section still describes "Lived-in" and "Rich" in words, but their files can't be viewed anymore.

## Checked

- Bugs: no source code changed (15 PNGs under `public/assets/`, docs, harness wiring); no gameplay keys, sizes, animation frames or speeds touched (`src/` untouched); unit suite, types, lint and format green in `pnpm check:fast`.
- Security: no new code, no new dependencies; gitleaks clean over the 70 commits on the branch.
- Matches spec and plan: all 15 swapped files sit under the existing catalog keys of `src/game/data/assets.ts` (catalog, animations, entities, scenes untouched — the A11 gate test passes against them); mockup 1 "Matched" is recorded in the spec's Chosen design section and the winner is byte-identical to `chosen-design.html`/`mockup-1.html` with the screenshot `chosen-design-polish-battlefield-2.png` present; the art-bible round-2 record exists; the e2e-in-`pnpm check` wiring is consistent across `scripts/check.sh`, `playwright.config.ts`, AGENTS.md, README, `docs/specs/testing.md`, `.opencode/agents/reviewer.md` and the STATUS Harness note (Playwright 1.66.0 expects chromium-1259, which `ls /ms-playwright` confirms is present).
- Described by the spec: the production-method lines for the touched requirements (G51, G53, G78, G82, G84, V11 in `docs/specs/visual-design.md`, spec.md line 124) point at `docs/mockups/polish-battlefield-2/`; every requirement the change touches has a test that could catch it being false — the A11 dimension gate for the 15 files, the existing e2e suites (all six present in `tests/e2e/`) for browser behavior; no listed test is missing.
- Follows STANDARDS.md: no code to check against the coding rules; prettier/eslint/tsc green in `pnpm check:fast`.

## Deploy: verification

- Important: none to fix — nothing changed in response to the review.
- Unconfirmed 1: verified — `pnpm test:e2e` 6/6 in 44.8 s via the browser bridge (Playwright 1.66.0, chromium-1259, builds in `/ms-playwright` match the Harness note); full `pnpm check` (now including the e2e) green — 155 unit tests, 97.87% statements / 92.26% branches / 100% functions / 99.71% lines.
- Unconfirmed 2: verified — `pnpm build` green (410 ms).
- Unconfirmed 3: verified by Deploy — a throwaway Node/zlib pixel decode (outside the tree, not committed) of all 21 catalog files: every non-transparent pixel is one of the 10 palette colors (zero off-palette), alpha only 0/255, dimensions matching the catalog. The record's spot checks all hold: tuft and pebble 1 color each (the single `ground-shadow` tone), the explosions 3 colors (`enemy` + `accent` + `ui-text`, no ink), the projectile 2 (`ui-text` + `ink`). The generation count (23 of 28) is a PixelLab-side record, not file-verifiable.
- Unconfirmed 4: the ui-check evidence gaps (the 25 ms defeat burst, the swarm-banner frame, the victory screen) stand as recorded in `ui-check.md`.
- Doc gap 1: fixed — `docs/STATUS.md`'s run-list tag updated to say the e2e runs inside full `pnpm check`, with the rest of this change's e2e-wiring docs.
- Nit 1: left as is — the owner's call on the mockup-retention convention.
