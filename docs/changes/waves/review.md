## Review of `waves`

Reviewed: branch `waves` against `main`, base commit 3d25569, 4 commits (Design, Plan, Implement, Test), 32 files; no files not yet committed, nothing untracked. Plan: docs/changes/waves/plan.md.

Not read: the three new mockup PNGs (`docs/mockups/{end-screens,feedback,hud}/chosen-design-*.png`) — binary; their `chosen-design.html` files were read in full.

Ran: `pnpm check:fast` — all green (prettier, eslint, tsc, gitleaks, unit tests). `pnpm test` — 114 passed in 9 files; coverage 97.9% statements / 92.61% branches / 100% functions / 99.68% lines (80% floor).

### Important

None.

### Unconfirmed

1. **E2E not run.** `tests/e2e/waves.spec.ts` is manual-only (`pnpm test:e2e`), outside the reviewer's shell allowlist, and the Playwright browser needs the bridge per the Harness note in docs/STATUS.md. Run it at Deploy. (G56–G58, G65–G68)
2. **Production build not run.** `pnpm build` is outside the reviewer's allowlist. Run it at Deploy.

### Questions for the owner

None.

### Doc gaps

None.

### Nits

None.

### Checked

- Bugs: read all changed source in full — WaveManager (one-spawn-per-tick, re-arm gated on `waveActive`), GameStateManager (completion exactly once and only in `completeWaveIfResolved`, no `WAVE_COMPLETED` on VICTORY, atomic `spend`, GAME_OVER before completion, `reset`), GameScene (update halt on pause/terminal, shutdown removes all five listeners, end screen built once, pointer guards), HUD and panel (self-unsubscribe on SHUTDOWN, label/affordability refresh on the right events). Found nothing.
- Security: no network, secrets, or personal data in the change; gitleaks green in `pnpm check:fast`. Found nothing.
- Matches the spec and plan: G54–G68 verified against the code; wave data matches G55 (growth, shortened intervals, multi-group from wave 3, multipliers); G59 values asserted in path.test.ts; end screen matches G65/G66 and the mockup (incl. "5/5" on victory); chips and banner match G68 and the mockup; plan phases 1–3 all reflected in the code. Found nothing.
- Tests: every unit-testable requirement the change touches has a test (G54–G64, plus the G66 fresh-state half); G65, G66's UI half, G32, G5, G67 and G68 are on testing.md's "Not tested" list with the right rationale; combat.test.ts and wave-manager.test.ts cover the new signatures. Found nothing.
- Docs: diffs of spec.md, game.md, architecture.md, testing.md, visual-design.md and STATUS.md all match the final code; the mockup HTMLs exist with their PNGs; STATUS.md's test numbers match the run. Found nothing.

## Resolution (Deploy)

- **Important:** none — nothing to fix.
- **Unconfirmed 1 (e2e):** verified at Deploy — `pnpm test:e2e` via the documented browser bridge (`docs/STATUS.md`, Harness): 5 passed (smoke, battlefield, placement, combat, waves — the waves spec: two-tower wave 1 in real time, the currency seam 100 → 50 → 60 on the first defeat, the lives seam 100 → 90 on the first escape, the wave completing with the number advanced to 2, and the button press starting wave 2 with its 8 to-spawn), 46.2 s, zero page/console errors.
- **Unconfirmed 2 (production build):** verified at Deploy — `pnpm build` green (555 ms; the >500 kB chunk warning is pre-existing, same as the earlier Deploys).
- **Spot check of the review's code claims:** re-read `WaveManager.ts` (one spawn per tick, re-arm gated on `waveActive`) and `GameStateManager.ts` (`completeWaveIfResolved` terminal-wins with VICTORY on the last wave and no `WAVE_COMPLETED` there, atomic `spend`, `reset`) — the review's descriptions hold.
