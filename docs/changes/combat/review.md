## Review of `combat` (branch, 4 commits vs `main`)

Reviewed: the `combat` branch as it stands in the working tree, against `main` at merge-base `8b6b711e` ("Purchase - Done") — 4 commits (b6272d8, 9005607, 33f74d1, 7eb2e15), 29 files (+2388/−110), nothing uncommitted, no untracked files. Plan: `docs/changes/combat/plan.md` (with `intent.md` and `ui-check.md` in the change folder).

Not read: none — every file in the diff was read in full, including the 326-line mockup HTML; `docs/mockups/combat/chosen-design-combat.png` is a binary screenshot (verified present, 15 KB).

Ran:

- `pnpm test` → 9 files, 89 tests, all passed; coverage 98.4% statements / 92.48% branches / 100% functions / 99.62% lines (80% floor).
- `pnpm check:fast` → passed (format, lint, types, secrets scan, unit tests).

### Important

None.

### Unconfirmed

1. **E2E (combat spec and full suite).** `pnpm test:e2e` is manual-only and outside the reviewer allowlist; I could not run it. `docs/STATUS.md` records the Test-stage run green (4 passed, 39.2 s, zero page/console errors), including the first-run failure (2 defeated / 3 escaped) that drove the damage 20 → 50 data fix. Run `pnpm test:e2e` with the browser bridge per the Harness note in `docs/STATUS.md` to confirm. (T3)
2. **Production build.** `pnpm build` is outside the reviewer allowlist. Recorded green at the Test stage (395 ms). Run `pnpm build` to confirm.
3. **Manual walkthrough and ui-check console claims.** The 20-check walkthrough "zero page/console errors" (Q2, Q3) and the mockup-2 match claims in `docs/changes/combat/ui-check.md` rest on a manual Playwright substitute run in the parent session; the screenshots are attached but I could not re-run the checks.

### Questions for the owner

None.

### Doc gaps

1. **Plan still describes the pre-Test data.** `docs/changes/combat/plan.md:17` (C1: "damage 20"), `:134` (e2e math: "needs 5 hits at a combined 2/s") and `:156` (Proof table: "damage 20") predate the Test-stage fix `BASIC_TOWER.damage` 20 → 50; the spec (G36) and the `placement.test.ts` assertion say 50, and the e2e conclusion holds under the final value (2 hits per 100-hp enemy). `docs/STATUS.md` records the plan's line as an intentional stage artifact ("left as history"), so this is stale wording, not a false spec claim.

### Nits

1. **Projectile's dead-target branch is unexercised.** The "target died or escaped in flight → destroy, no damage" guard (`src/game/entities/Projectile.ts:62-66`) never fires in any test: the e2e wave has zero escapes, so no projectile ever outlives its target. The system-level guard (`resolveImpact`'s `isAlive` check) is unit-tested; the entity-level one is proven by code reading only. (G51)
2. **Confusing e2e comment on the terrain cluster.** `tests/e2e/combat.spec.ts:16-20` cites "the terrain cluster at (480, 64), one footprint apart (80 > 48)" as a placement constraint, but `BLOCKED_AREAS` is empty (`src/game/data/path.ts:24`) — the cluster is decorative, and the 80 px is the distance between the two tower centers, not to the cluster.

### Checked

- Bugs: traced the update order (spawner → combat → enemies → projectiles → deferred defeat step), the double-impact and defeated/escaped-target paths (the enemy loop's `isAlive` guard and `slice()`, `getPosition` only reachable on a live body), cooldown not accumulating while idle, kept-target re-validation, and the shutdown cleanup; the removed `Enemy.isFinished` getter has no remaining references (repo-wide grep: none). Nothing found.
- Security: no user input, no secrets, no markup rendering anywhere in the change. Nothing found.
- Matches spec/plan: G36, G49–G53, G31, G28 and G11/G13 are implemented as specced; the only deviation is the plan's stale damage-20 text (Doc gaps); every build addition beyond the earlier spec text (muzzle flash, defeat burst, deferred removal step) is documented in `spec.md`, `visual-design.md` and `architecture.md`.
- Described by spec: the file tree, the combat-flow paragraph, the four new visual-design lines and the V8 amendment, the `testing.md` tables, the `spec.md` summary/terms/index, `STATUS.md` and `README.md` all match the code as written.
- STANDARDS.md: short why-comments, pure-TypeScript systems kept separate from the Phaser entities, no new dependencies, no dead code. Nothing found.
- Requirement ids → tests: G49, G52 → `combat.test.ts`; G50 → `targeting.test.ts` plus the kept-target tests; G51 → the `resolveImpact` guard tests and the e2e combat spec (a wave defeat requires impacts); G53 → the ui-check screenshots; G36 → the rewritten `BASIC_TOWER` assertion in `placement.test.ts` (damage 50, range 150, projectileSpeed 300, First); G31, G28, G11/G13 → the defeat tests in `game-state.test.ts` and `wave-spawner.test.ts`; T3 → the `data-defeated-enemies` seam in `tests/e2e/combat.spec.ts`. No touched id is left without a test.

## Resolution (Deploy)

- **Important:** none — nothing to fix.
- **Unconfirmed 1 (e2e):** verified at Deploy — `pnpm test:e2e` via the documented browser bridge (`docs/STATUS.md`, Harness): 4 passed (smoke, battlefield, placement, combat — the combat spec: two towers placed, currency seam 100 → 50 → 0, the defeated seam rising to 5 with the escaped seam at 0, the wave completing and Start Wave re-enabling), 39.7 s, zero page/console errors.
- **Unconfirmed 2 (production build):** verified at Deploy — `pnpm build` green (462 ms; the >500 kB chunk warning is pre-existing, same as the earlier Deploys).
- **Unconfirmed 3 (manual walkthrough and ui-check console claims):** the Test-stage manual Playwright substitute run stands (`docs/changes/combat/ui-check.md`); the Deploy verification re-ran the automated e2e suite, not the manual walkthrough.
- **Doc gap 1 (plan's stale damage-20 lines):** left as is — `docs/STATUS.md` records the plan's line as an intentional stage artifact ("left as history"); the spec (G36) and `placement.test.ts` describe the code as written (damage 50). Recorded as a Seen once entry in the improve run.
- **Nits 1–2:** left as is — the Projectile's entity-level dead-target guard is proven by code reading and the system-level guard is unit-tested; the e2e terrain-cluster comment is decorative (`BLOCKED_AREAS` is empty). Both recorded as Seen once entries in the improve run.
