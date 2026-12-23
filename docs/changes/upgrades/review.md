## Review of `upgrades` against `main`

Reviewed: the working tree against its merge base with `main`, 4 commits, 40 files, no untracked files. The one uncommitted edit, `opencode.sh`, was left out as you asked. Plan: `docs/changes/upgrades/plan.md`.

Not read: the ends of some very long lines in the `docs/specs/testing.md` and `docs/specs/visual-design.md` diffs, which the tool cut off. `opencode.sh` was excluded.

Ran:

- `pnpm check:fast`: all checks passed, 143 tests in 11 files, coverage 97.85 / 92.26 / 100 / 99.71.
- A `node -e` sum of the Upgrade button layout with a 70px label: label centre 213, button centre 201, label right edge 248, the same as the button's right edge.

### Important

1. **A second run starts broken.** Phaser never calls a scene's `shutdown()` method by itself, and `GameScene` never subscribes it to the SHUTDOWN event. Finish a game, press Menu, then Play:
   - `endScreen` is still set, so taps on the battlefield are ignored and no second end screen appears.
   - The old towers and projectiles stay in the scene's collections.
   - The manager listeners are added a second time.

   This is already on `main`, and this change adds more state and listeners to it. No test plays a second run. A fix is to subscribe `shutdown` to the SHUTDOWN event in `create()`. `src/game/scenes/GameScene.ts:221`, `:254`, `:270`, `:444`. (G66) Pass: Bugs.

2. **The runner and brute always face right.** Nothing rotates or flips the sprites. On the leftward stretch of the path, the runner's arrow points backwards and the brute's "front" armor plate is at the rear. The spec asks for a "forward-pointing arrow", and the chosen mockup shows the plate on the left for a brute moving left. `src/game/entities/Enemy.ts:115-126`. (G78, G79) Pass: Matches spec and plan.
3. **The Upgrade label sits 12px right of centre.** In the normal state the label's right edge touches the button border. The extra `+12` applies when there is no padlock, but the button is only `labelW + 24` wide. The mockup centres the label. `src/game/ui/TowerSelectionPanel.ts:498-502`. (G74) Pass: Bugs.
4. **Tests the intent asks for are missing.**
   - "Invalid upgrade definitions are handled safely" (intent §9) has no test beyond the level clamp, and the plan's Proof table leaves it out.
   - Nothing asserts that the panel reflects the upgrade state, or that a currency change refreshes affordability.
   - The padlock and "Max" states have no unit or e2e test.

   `tests/unit/upgrade.test.ts`, `tests/e2e/upgrades.spec.ts`. (G73, G74, G75) Pass: Described by the spec.

5. **Two documents claim tests that don't exist.**
   - `docs/specs/testing.md:47` says the panel's "derivation" is unit-tested. Only the unaffordable refusal in game state is.
   - `plan.md:116` says unit tests cover the button's padlock state and the "Max" state. They don't.

   (G74) Pass: Described by the spec.

### Unconfirmed

1. **E2e and production build.** I can't run them. Run `pnpm build` and `pnpm test:e2e`, and record the results in `review.md`.
2. **The swarm on screen.** `ui-check.md` says it was never seen, and that check used a manual Playwright stand-in. Play to the swarm wave and look. (G78)

### Questions for the owner

1. The intent says the upgrade UI must not obstruct important gameplay areas. The panel (x 16–260, y 364–524) covers part of the bottom path, and a tower placed under it is hidden when selected. The chosen mockup shows the same position. Is that acceptable?
2. Brute armor is 50 and a level-1 tower does 50 damage, so level-1 towers do nothing to brutes. Is the forced upgrade by wave 3 intended, or is it the sudden spike the intent says to avoid?

### Doc gaps

1. `docs/spec.md:55`: "Blocked hit" cites G77 and G78, but the blocked-hit marker is G79.
2. `docs/REVIEW.md` still says the product is not defined yet.
3. The `waves` paragraph in `docs/STATUS.md` still says it is awaiting the owner's commit and merge.
4. `scripts/mockup-shot.mjs` is new and not in `docs/specs/architecture.md`, which lists no scripts at all.

### Nits

1. **Split table.** In `docs/specs/testing.md`, a blank line separates the upgrades e2e row from its table.
2. **Fixed sprite size.** `Enemy.drawBody` draws fixed dimensions and ignores the type's configured size.

### Checked

- Bugs: upgrade transaction, stats, armor, waves, banner, panel and scene lifecycle; see Important 1 and 3.
- Security: no new input, network or secret handling in the game code; nothing found.
- Matches spec and plan: intent, plan, spec and both mockups against the code; see Important 2 and Questions.
- Described by the spec: requirement ids against tests and spec text; see Important 4 and 5 and Doc gaps.
- Follows STANDARDS.md: lint, types, format and coverage pass; style skipped as asked.

## Second pass: the unread lines

I've now read both specs in full. This adds two false claims to Important finding 5, the false test claims. The other findings are unchanged.

**Important, added to finding 5**

- **`docs/specs/testing.md:9` says `upgrades.spec.ts` runs "on a mobile viewport (Q1)".** It doesn't. Neither `playwright.config.ts` nor any e2e spec sets a viewport, device or `isMobile`; the config only sets `hasTouch: true`. The test therefore runs at Playwright's default desktop size. The table row (and `plan.md:44`) repeats the claim. Either set a mobile viewport in the spec file or drop the words.
- **`docs/specs/testing.md:42` says each id under "Not tested" is "re-verified by the ui-check at the Test stage of this change".** `ui-check.md` doesn't support that:
  - The swarm part of G78 was never seen, as its nit 4 says.
  - It records no end screen or Menu button check (G5, G65, G66). The walkthrough stopped at wave 3.
  - Either check these or narrow the sentence.

**Unconfirmed, update:** `ui-check.md` says the full e2e suite, including upgrades, passed through the browser bridge. That is the builder's record; I didn't run it, and `pnpm build` is still unconfirmed.

The rest of what I checked in those lines matches the code and tests, including the blocked-hit, first-spawn, upgrade and roster unit claims and the banner position.

Nothing in the `testing.md` or `visual-design.md` diffs is still unread.

## Deploy: fixes and verification

- Important 1: `GameScene.create()` subscribes `shutdown` to the SHUTDOWN event, and `shutdown()` also removes the first-spawn listener. Checked in the browser over two runs with temporary data (1 life), restored after. No automated test.
- Important 2: the enemy body rotates to its direction of travel; seen on the leftward stretch.
- Important 3: the label offset is removed.
- Important 4: tests added in `upgrade.test.ts` and `upgrade-panel.test.ts`.
- Important 5: the upgrades e2e sets an 844x390 viewport; the "re-verified by the ui-check" and "derivation is unit-tested" claims are corrected or now true.
- Unconfirmed 1: `pnpm build` green; `pnpm test:e2e` 6/6 in 46.9 s via the browser bridge.
- Unconfirmed 2: the swarm was seen on screen.
- Questions 1 and 2: the owner answered "it's fine" to both; no change.
- Doc gaps 1–4 and nits 1–2: fixed.
